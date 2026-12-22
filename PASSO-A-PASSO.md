# Nossa História — Passo a passo

Faça uma parte de cada vez. Quando terminar uma, me avise no chat que a gente segue para a próxima.

---

## PARTE 0 — Instalar 3 programas (uma vez só)

1. **VS Code** (editor de código): https://code.visualstudio.com
2. **Node.js**, versão "LTS" (roda o projeto): https://nodejs.org
3. **Git** (guarda o histórico do código): https://git-scm.com/downloads

Depois de instalar, **feche e abra o VS Code**.

Para conferir, abra o terminal do VS Code (menu **Terminal → Novo Terminal**) e digite, um por vez:

```
node -v
git --version
```

Se aparecerem números de versão, está tudo certo.

---

## PARTE 1 — Abrir e ver o projeto funcionando no seu computador

1. Descompacte o arquivo `nossa-historia.zip` (por exemplo, em Documentos).
2. No VS Code: **Arquivo → Abrir Pasta** e escolha a pasta `nossa-historia`.
3. Abra o terminal (**Terminal → Novo Terminal**) e digite:

```
npm install
npm run dev
```

4. Vai aparecer um endereço parecido com `http://localhost:5173/`. Clique nele (Ctrl + clique).
5. O site deve abrir com o mesmo visual do "Nosso Natal". Teste as 4 abas, o envio de foto e a mensagem.
6. Para parar: clique no terminal e aperte `Ctrl + C`.

> A pasta `original/` guarda o seu HTML de antes. **Não mexa nela.** É a sua cópia de segurança.

---

## PARTE 2 — Colocar no GitHub

**O que é:** o GitHub guarda o código na internet, com todo o histórico de mudanças. Se algo der errado, dá para voltar atrás.

1. Entre em https://github.com (você já tem conta).
2. Clique em **+ → New repository**.
3. Nome: `nossa-historia`.
4. Marque **Public**. (Para o GitHub Pages gratuito funcionar, o repositório precisa ser público. Não tem problema: as fotos e dados da família ficarão em outro lugar, protegidos por login. O código não tem nada secreto.)
5. **Não** marque "Add a README" nem outras opções. Clique **Create repository**.
6. No terminal do VS Code, digite (uma linha por vez). Troque `SEU-USUARIO` pelo seu usuário do GitHub:

```
git config --global user.name "Seu Nome"
git config --global user.email "seu-email@exemplo.com"
git init
git add .
git commit -m "Primeira versão: projeto React do Nossa História"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/nossa-historia.git
git push -u origin main
```

7. Na primeira vez, o GitHub vai pedir para você entrar na conta. Siga a janela que abrir.
8. Atualize a página do repositório no GitHub. Os arquivos devem aparecer lá.

---

## PARTE 3 — Publicar com o GitHub Pages

**O que é:** o GitHub Pages transforma o seu repositório em um site com endereço na internet, de graça. Já deixei pronto o arquivo `.github/workflows/deploy.yml`, que faz a publicação automática sempre que você enviar mudanças.

1. No repositório, vá em **Settings** (Configurações) → **Pages** (menu da esquerda).
2. Em **Source** (Origem), escolha **GitHub Actions**.
3. Clique na aba **Actions** do repositório. Deve haver um processo "Publicar no GitHub Pages" rodando (bolinha amarela). Espere ficar verde (1 a 3 minutos).
   - Se não começou sozinho: clique no nome dele → **Run workflow**.
4. O endereço do site será:

```
https://SEU-USUARIO.github.io/nossa-historia/
```

5. Abra no celular também e teste.

**Daqui para frente**, toda vez que você mudar algo, o ciclo é:

```
git add .
git commit -m "Descreva o que mudou"
git push
```

E o site se atualiza sozinho em poucos minutos.

---

## PARTE 3B — Transformar o site em "aplicativo" no celular

Depois que o site estiver publicado (Parte 3), cada pessoa da família pode instalá-lo no celular. Ele ganha um ícone na tela inicial e abre em tela cheia, como um aplicativo.

- **Android (Chrome):** abra o link, toque em **Instalar o aplicativo** (cartão no Início) ou nos 3 pontinhos ⋮ → **Instalar aplicativo**.
- **iPhone (Safari):** abra o link no **Safari**, toque em **Compartilhar** → **Adicionar à Tela de Início**.
- Se o link foi aberto pelo WhatsApp, toque nos 3 pontinhos e escolha **Abrir no navegador** antes.

Só funciona com o site publicado (endereço `https://...`). No seu computador, em `localhost`, o ícone e a instalação não aparecem.

---

## PARTE 4 — Conhecer o VS Code (rápido)

- **Barra da esquerda (Explorer):** mostra os arquivos.
- `src/pages/` tem as telas: Início, Galeria, Memórias e Jornada.
- `src/components/` tem as peças reutilizáveis: cabeçalho e menu.
- `src/styles/base.css` é o visual. `natal.css` é o que liga e desliga o tema de Natal.
- Com `npm run dev` rodando, **salvar um arquivo (Ctrl + S) atualiza o site na hora**. Experimente trocar um texto em `Jornada.jsx`.

---

## PARTE 5 — Supabase (faremos juntos, depois)

Quando você terminar as partes 1 a 3, a gente:
1. Cria sua conta e o projeto no Supabase.
2. Cria as tabelas (mensagens, fotos, pessoas, eventos).
3. Liga o login dos familiares.
4. Liga as regras de segurança (RLS) **antes** de colocar qualquer foto.
5. Troca o `useLocalStorage` pelo banco online, para todos verem as mesmas coisas.

Não crie nada no Supabase ainda. Eu guio você.

---

## Se algo der errado

Copie a mensagem de erro do terminal e cole no chat. Não precisa entender, eu ajudo.
