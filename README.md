# Vitrine

Lista de desejos pessoal: salve produtos que você gostou na internet e veja tudo numa galeria, no computador e no celular.

Os produtos, as fotos e o login ficam no [Supabase](https://supabase.com). O site e a busca automática de foto e preço ficam na [Vercel](https://vercel.com). Os dois têm plano grátis.

## Antes de atualizar a partir da versão local (sem login)

A versão anterior guardava tudo no navegador. Antes de fazer o `git pull` desta versão:

1. Abra a Vitrine atual e clique em **Exportar backup** no rodapé. Guarde o arquivo `.json`.
2. Se você instalou a inicialização automática no Windows, dê dois cliques em `scripts\windows\remover-inicializacao.cmd`. A pasta `scripts` deixa de existir nesta versão.

Depois de configurar tudo abaixo, entre no site novo e use **Importar backup** com esse arquivo.

## 1. Supabase

1. Crie uma conta em https://supabase.com e um projeto novo. Anote a senha do banco que ele pede, mas ela não é usada pelo site.
2. No menu do projeto, abra **SQL Editor**, cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**. Isso cria a tabela de produtos, o espaço privado das fotos e as regras que fazem cada conta ver só os próprios dados.
3. Abra **Authentication → Users → Add user → Create new user**. Informe seu e-mail e uma senha e marque **Auto Confirm User**.
4. Abra **Authentication → Sign In / Providers** e desative **Allow new users to sign up**, para ninguém mais criar conta no seu site.
5. Abra **Project Settings → API Keys** (ou **Data API**) e copie:
   - a **Project URL** (algo como `https://abcd1234.supabase.co`)
   - a **Publishable key** (começa com `sb_publishable_`; em projetos antigos, use a **anon key**)

## 2. Vercel

1. Crie uma conta em https://vercel.com entrando com o GitHub.
2. Clique em **Add New → Project** e importe o repositório `lista-produtos`. A Vercel detecta o Vite sozinha.
3. Em **Environment Variables**, adicione:
   - `VITE_SUPABASE_URL` com a Project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY` com a Publishable key
4. Clique em **Deploy**. No fim, a Vercel mostra o endereço do site, como `https://lista-produtos-xyz.vercel.app`.

A Vercel publica automaticamente o branch principal (`main`). Se o código estiver em outro branch, junte-o ao `main` ou escolha o branch em **Settings → Git → Production Branch**. A cada `git push` nesse branch, o site é atualizado sozinho.

## 3. Ligar o Supabase ao endereço do site

No Supabase, abra **Authentication → URL Configuration**:

- **Site URL:** o endereço da Vercel, como `https://lista-produtos-xyz.vercel.app`
- **Redirect URLs:** adicione o endereço da Vercel e `http://localhost:5173`

Sem isso, o link do e-mail de "Esqueci minha senha" não volta para o site.

## Usando

Abra o endereço da Vercel no computador e no celular e entre com o e-mail e a senha que você criou. O login fica salvo em cada aparelho.

No plano grátis do Supabase, um projeto sem nenhum acesso por uma semana é pausado. Se o site parar de carregar os produtos, entre no painel do Supabase e clique em **Restore project**.

## Rodando no computador para desenvolver

1. Crie o arquivo `.env.local` na raiz do projeto, copiando o `.env.example` e preenchendo com a Project URL e a Publishable key.
2. Rode:

```bash
npm install
```

```bash
npm run dev
```

3. Abra http://localhost:5173. Os dados são os mesmos do site publicado.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o app em modo de desenvolvimento |
| `npm run build` | Verifica os tipos e gera a versão final em `dist/` |
| `npm run preview` | Serve a versão final localmente |
| `npm run typecheck` | Verifica os tipos do TypeScript |
