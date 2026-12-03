import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { requestImage } from '../lib/api';
import { extractFromUrl, isAbortError, type PriceIssue } from '../lib/extraction';
import { isSupportedUpload, optimizeImage } from '../lib/image';
import { describeDataError } from '../lib/dataErrors';
import { currencyName, formatForeignPrice } from '../lib/price';
import { isHttpUrl, normalizeProductUrl } from '../lib/url';
import type { ImageValue, Priority, Product, ProductInput } from '../types/product';
import { useDebouncedValue } from './useDebouncedValue';

const EXTRACT_DEBOUNCE_MS = 600;

type ExtractionStatus = 'idle' | 'loading' | 'done';

interface FormErrors {
  url?: string;
  name?: string;
  price?: string;
}

interface UseProductFormOptions {
  product: Product | null;
  products: Product[];
  onSubmit: (input: ProductInput) => Promise<void>;
}

function describePriceIssue(issue: PriceIssue): string {
  switch (issue.kind) {
    case 'missing':
      return 'Não encontramos o preço nesta página. Insira manualmente.';
    case 'unreachable':
      return 'Não conseguimos ler esta página. Insira o preço manualmente.';
    case 'foreign':
      return `O preço desta página está em ${currencyName(issue.currency)} (${formatForeignPrice(
        issue.amount,
        issue.currency,
      )}). Insira o valor em reais.`;
  }
}

export function useProductForm({ product, products, onSubmit }: UseProductFormOptions) {
  const [url, setUrl] = useState(product?.url ?? '');
  const [name, setName] = useState(product?.name ?? '');
  const [price, setPriceState] = useState<number | null>(product?.price ?? null);
  const [imageAuto, setImageAuto] = useState<ImageValue>(product?.imageAutoPath ?? null);
  const [imageUpload, setImageUpload] = useState<ImageValue>(product?.imageUploadPath ?? null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [priority, setPriority] = useState<Priority | null>(product?.priority ?? null);
  const [status, setStatus] = useState<ExtractionStatus>('idle');
  const [priceIssue, setPriceIssue] = useState<PriceIssue | null>(null);
  const [imageMissing, setImageMissing] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [imageBusy, setImageBusy] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const completedUrlRef = useRef(product ? normalizeProductUrl(product.url) : '');
  const pendingUrlRef = useRef<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const priceTouchedRef = useRef(false);

  const debouncedUrl = useDebouncedValue(url, EXTRACT_DEBOUNCE_MS);

  useEffect(() => {
    if (!isHttpUrl(debouncedUrl)) return;
    const normalized = normalizeProductUrl(debouncedUrl);
    if (normalized === pendingUrlRef.current || normalized === completedUrlRef.current) return;

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    pendingUrlRef.current = normalized;
    priceTouchedRef.current = false;
    setStatus('loading');
    setPriceIssue(null);
    setImageMissing(false);

    extractFromUrl(debouncedUrl.trim(), controller.signal)
      .then((outcome) => {
        if (controller.signal.aborted) return;
        pendingUrlRef.current = null;
        completedUrlRef.current = normalized;
        setImageAuto(outcome.image);
        setImageMissing(outcome.image === null);
        if (!priceTouchedRef.current) setPriceState(outcome.price);
        setPriceIssue(outcome.priceIssue);
        setStatus('done');
      })
      .catch((error: unknown) => {
        if (isAbortError(error)) return;
        pendingUrlRef.current = null;
        setStatus('done');
      });
  }, [debouncedUrl]);

  useEffect(() => () => controllerRef.current?.abort(), []);

  const changeUrl = useCallback((value: string) => {
    setUrl(value);
    setErrors((current) => ({ ...current, url: undefined }));
    const normalized = normalizeProductUrl(value);
    if (pendingUrlRef.current !== null && normalized !== pendingUrlRef.current) {
      controllerRef.current?.abort();
      pendingUrlRef.current = null;
      setStatus('idle');
    }
    if (!isHttpUrl(value)) {
      setPriceIssue(null);
      setImageMissing(false);
    }
  }, []);

  const changeName = useCallback((value: string) => {
    setName(value);
    setErrors((current) => ({ ...current, name: undefined }));
  }, []);

  const changePrice = useCallback((value: number | null) => {
    priceTouchedRef.current = true;
    setPriceState(value);
    setErrors((current) => ({ ...current, price: undefined }));
  }, []);

  const uploadFile = useCallback(async (file: Blob) => {
    if (!isSupportedUpload(file)) {
      setImageError('Formato não suportado. Use JPG, PNG ou WebP.');
      return;
    }
    setImageBusy(true);
    setImageError(null);
    try {
      setImageUpload(await optimizeImage(file));
    } catch {
      setImageError('Não conseguimos ler esta imagem.');
    } finally {
      setImageBusy(false);
    }
  }, []);

  const uploadFromLink = useCallback(async (link: string) => {
    if (!isHttpUrl(link)) {
      setImageError('Esse link de imagem não parece válido.');
      return false;
    }
    setImageBusy(true);
    setImageError(null);
    try {
      const raw = await requestImage(link.trim(), null);
      setImageUpload(await optimizeImage(raw));
      return true;
    } catch {
      setImageError('Não conseguimos carregar esta imagem.');
      return false;
    } finally {
      setImageBusy(false);
    }
  }, []);

  const removeUpload = useCallback(() => {
    setImageUpload(null);
    setImageError(null);
  }, []);

  const duplicate = useMemo(() => {
    if (!isHttpUrl(url)) return null;
    const normalized = normalizeProductUrl(url);
    return (
      products.find((item) => item.id !== product?.id && normalizeProductUrl(item.url) === normalized) ?? null
    );
  }, [url, products, product]);

  const submit = useCallback(async () => {
    const nextErrors: FormErrors = {};
    if (url.trim() && !isHttpUrl(url)) nextErrors.url = 'Esse link não parece válido.';
    if (!name.trim()) nextErrors.name = 'Informe o nome do produto.';
    if (price === null) nextErrors.price = 'Informe o preço em reais.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || price === null) return false;

    setSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit({ url: url.trim(), name: name.trim(), price, imageAuto, imageUpload, priority });
      return true;
    } catch (error) {
      setSubmitError(describeDataError(error, 'save'));
      return false;
    } finally {
      setSubmitting(false);
    }
  }, [url, name, price, imageAuto, imageUpload, priority, onSubmit]);

  const priceWarning = price === null && priceIssue ? describePriceIssue(priceIssue) : null;
  const imageWarning =
    imageError ??
    (status === 'done' && imageMissing && !imageAuto && !imageUpload
      ? 'Não encontramos uma foto nesta página. Envie uma imagem, se quiser.'
      : null);

  return {
    url,
    name,
    price,
    imageAuto,
    imageUpload,
    priority,
    image: imageUpload ?? imageAuto,
    isExtracting: status === 'loading',
    imageBusy,
    submitting,
    submitError,
    errors,
    priceMessage: errors.price ?? priceWarning,
    imageMessage: imageWarning,
    duplicate,
    changeUrl,
    changeName,
    changePrice,
    changePriority: setPriority,
    uploadFile,
    uploadFromLink,
    removeUpload,
    submit,
  };
}
