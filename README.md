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
4. Abra **Authentication → Sign In / Providers**. Se o site for só seu, desative **Allow new users to sign up**. Para outras pessoas criarem conta, siga a seção [Abrir o cadastro para outras pessoas](#4-abrir-o-cadastro-para-outras-pessoas).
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

## 4. Abrir o cadastro para outras pessoas

Cada pessoa tem a própria vitrine: o banco só deixa cada conta ver e alterar os próprios produtos e fotos.

### 4.1 E-mail pelo Gmail

O e-mail que vem pronto no Supabase só entrega para os membros do seu projeto. Para outras pessoas receberem a confirmação de cadastro e o "Esqueci minha senha", configure o envio pelo seu Gmail:

1. Na sua Conta Google, ative a **Verificação em duas etapas** (em **Segurança**).
2. Abra https://myaccount.google.com/apppasswords, crie uma senha de app com o nome `Vitrine` e copie a senha de 16 letras que aparece.
3. No Supabase, abra **Authentication → Emails → SMTP Settings** (em alguns painéis, **Project Settings → Authentication**), ative **Enable custom SMTP** e preencha:
   - **Sender email:** o seu endereço do Gmail
   - **Sender name:** `Vitrine`
   - **Host:** `smtp.gmail.com`
   - **Port:** `587`
   - **Username:** o seu endereço do Gmail
   - **Password:** a senha de app do passo 2
4. Em **Authentication → Rate Limits**, confira o limite de e-mails por hora. Com SMTP próprio ele pode ser aumentado. O Gmail permite cerca de 500 envios por dia.

### 4.2 Textos dos e-mails em português

Em **Authentication → Emails → Templates**:

| Modelo | Assunto | Conteúdo |
| --- | --- | --- |
| **Confirm signup** | `Confirme seu cadastro na Vitrine` | todo o arquivo `supabase/templates/confirmacao-cadastro.html` |
| **Reset password** | `Crie uma senha nova na Vitrine` | todo o arquivo `supabase/templates/nova-senha.html` |

### 4.3 Ligar o cadastro

1. Em **Authentication → Sign In / Providers**, ative **Allow new users to sign up**.
2. No provedor **Email**, deixe **Confirm email** ligado.
3. No **SQL Editor**, rode de novo todo o `supabase/schema.sql`. Ele cria a função que deixa cada pessoa excluir a própria conta.

Pronto: a tela de login passa a mostrar **Criar conta**. Quem se cadastra recebe um e-mail de confirmação e, depois de clicar no link, já entra na própria vitrine. No rodapé, **Excluir conta** apaga a conta, os produtos e as fotos da pessoa.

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
