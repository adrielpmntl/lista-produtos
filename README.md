# Vitrine

Lista de desejos pessoal: salve produtos que você gostou na internet e veja tudo numa galeria.

## Requisitos

- Node.js 20 ou mais recente

## Instalação

```bash
npm install
```

A instalação também baixa o Chromium usado pelo Playwright (cerca de 150 MB). Ele serve para ler lojas que só mostram o preço depois de carregar via JavaScript.

## Como rodar

```bash
npm run dev
```

Abra o endereço que aparecer no terminal (normalmente http://localhost:5173).

## Como funciona

- Os produtos ficam salvos no próprio navegador (IndexedDB). Use **Exportar backup** no rodapé para guardar uma cópia e **Importar backup** para restaurar ou levar a lista para outro navegador.
- Ao colar o link de um produto, o app busca a foto e o preço automaticamente. A busca roda dentro do servidor de desenvolvimento do Vite, então só funciona com `npm run dev` (ou `npm run build` seguido de `npm run preview`).
- Quando a loja não informa a foto ou o preço, o app avisa e você preenche manualmente.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o app em modo de desenvolvimento |
| `npm run build` | Verifica os tipos e gera a versão final em `dist/` |
| `npm run preview` | Serve a versão final, com a busca automática funcionando |
| `npm run typecheck` | Verifica os tipos do TypeScript |
