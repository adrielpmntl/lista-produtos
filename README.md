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

Abra http://localhost:5173.

## Deixar rodando no Windows sem a IDE

Na pasta `scripts\windows`, dê dois cliques em:

| Arquivo | O que faz |
| --- | --- |
| `instalar-inicializacao.cmd` | Inicia a Vitrine agora, em segundo plano, e faz ela iniciar sozinha sempre que você entrar no Windows |
| `reiniciar-vitrine.cmd` | Reinicia a Vitrine. Use depois de um `git pull` para carregar a versão nova |
| `parar-vitrine.cmd` | Para a Vitrine até a próxima vez que você entrar no Windows |
| `remover-inicializacao.cmd` | Para a Vitrine e desfaz a inicialização automática |

A Vitrine continua no mesmo endereço, http://localhost:5173, então seus produtos aparecem normalmente. Enquanto ela estiver rodando em segundo plano, o `npm run dev` avisa que a porta 5173 está em uso: rode `parar-vitrine.cmd` antes de usar o modo de desenvolvimento. Se algo não funcionar, o registro fica em `logs\vitrine.log`.

## Como funciona

- Os produtos ficam salvos no próprio navegador (IndexedDB). Use **Exportar backup** no rodapé para guardar uma cópia e **Importar backup** para restaurar ou levar a lista para outro navegador.
- Ao colar o link de um produto, o app busca a foto e o preço automaticamente. A busca roda dentro do servidor do Vite, então funciona com `npm run dev` e `npm start`.
- Quando a loja não informa a foto ou o preço, o app avisa e você preenche manualmente.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o app em modo de desenvolvimento |
| `npm start` | Gera a versão final e a serve em http://localhost:5173 (é o que os scripts do Windows usam) |
| `npm run build` | Verifica os tipos e gera a versão final em `dist/` |
| `npm run preview` | Serve a versão final, com a busca automática funcionando |
| `npm run typecheck` | Verifica os tipos do TypeScript |
