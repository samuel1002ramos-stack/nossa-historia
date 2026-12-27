# Nossa História

Plataforma familiar privada para guardar a história da família.
*Uma história. Muitas gerações. Infinitas lembranças.*

## Estado atual

Recriação em React + Vite do site "Nosso Natal", com o mesmo visual.
Desde 24/12/2026 os dados da família ficam no Supabase (perfis, convites, fotos, mensagens e eventos).
A estrutura do banco, as regras de acesso e as funções estão guardadas na pasta `supabase/` (veja `supabase/README.md`).

## Estrutura

```
original/      cópia intacta do HTML antigo (não mexer)
src/pages/     telas do site
src/components/ peças reutilizáveis
src/styles/    base.css (visual) e natal.css (tema de Natal)
src/lib/       funções de apoio
supabase/     banco de dados, regras de acesso e funções de borda
.github/       publicação automática no GitHub Pages
PASSO-A-PASSO.md  guia para o dono do projeto
```

## Comandos

```
npm install     instala as dependências (uma vez)
npm run dev     abre o site para testar no computador
npm run build   gera a versão final na pasta dist/
npm test        roda os testes automáticos
```

## Regras do projeto

- Nunca colocar senhas ou chaves privadas (service_role) no código.
- Não implementar tudo de uma vez: uma etapa por vez, sempre com uma versão funcionando.
- Manter backup: GitHub + cópia local + pendrive.
