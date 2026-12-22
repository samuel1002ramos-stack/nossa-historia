# Nossa História

Plataforma familiar privada para guardar a história da família.
*Uma história. Muitas gerações. Infinitas lembranças.*

## Estado atual (Etapa 1)

Recriação em React + Vite do site "Nosso Natal", com o mesmo visual.
Os dados ainda ficam no navegador (localStorage). O Supabase entra na Etapa 3.

## Estrutura

```
original/      cópia intacta do HTML antigo (não mexer)
src/pages/     telas do site
src/components/ peças reutilizáveis
src/styles/    base.css (visual) e natal.css (tema de Natal)
src/lib/       funções de apoio
.github/       publicação automática no GitHub Pages
PASSO-A-PASSO.md  guia para o dono do projeto
```

## Comandos

```
npm install     instala as dependências (uma vez)
npm run dev     abre o site para testar no computador
npm run build   gera a versão final na pasta dist/
```

## Regras do projeto

- Nunca colocar senhas ou chaves privadas (service_role) no código.
- Não implementar tudo de uma vez: uma etapa por vez, sempre com uma versão funcionando.
- Manter backup: GitHub + cópia local + pendrive.
