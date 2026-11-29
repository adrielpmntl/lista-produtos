export interface ExtractedPrice {
  amount: number;
  currency: string;
}

export interface ExtractResult {
  imageUrl: string | null;
  price: ExtractedPrice | null;
}
