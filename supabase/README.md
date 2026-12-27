# O "cérebro" do app: banco de dados, regras de acesso e funções

Desde 24/12/2026 os dados da família ficam no Supabase: perfis, convites, fotos, mensagens,
eventos e os arquivos de foto. Até agora tudo isso existia só dentro do site do Supabase.
Se alguém mexesse lá sem avisar, o site podia quebrar e ninguém tinha uma cópia.

Esta pasta é a cópia fiel do que está lá, feita em 26/12/2026 lendo o projeto
(somente leitura: nada foi alterado lá). Daqui em diante, toda mudança no banco começa por aqui,
numa solicitação de mudança (pull request), como o resto do site.

## O que tem aqui

| Arquivo | O que é |
|---|---|
| `migrations/20261222000000_baseline.sql` | A estrutura inteira do banco: as 5 tabelas, as regras de quem pode ver e mexer em cada uma, as 2 funções de apoio (`eh_admin` e `eh_membro`), o balde de fotos e as regras dele. Só a estrutura: nenhum dado da família. |
| `functions/entrar/index.ts` | A função que troca o código do link pessoal por uma sessão. |
| `functions/convites/index.ts` | A função do administrador: criar pessoa, gerar novo link, bloquear e desbloquear. |
| `config.toml` | Configuração mínima para a ferramenta de linha de comando do Supabase, se um dia for usada. |

## Como sabemos que a cópia é fiel

O arquivo `baseline.sql` foi aplicado num banco de dados vazio, da mesma versão do projeto
(Postgres 17), e o resultado foi comparado com a produção, item por item:

- 28 colunas nas 5 tabelas, com os mesmos tipos e valores padrão
- 19 restrições (chaves, vínculos e limites de tamanho)
- 8 índices
- segurança por linha ligada nas 5 tabelas
- as 2 funções de apoio, com o mesmo texto
- 16 regras de acesso (13 das tabelas e 3 dos arquivos de foto)
- o balde `fotos`, privativo, com o limite de 5 MB e os mesmos tipos de imagem

Tudo igual.

## O que NÃO está aqui (de propósito)

- **Senhas e chaves.** As funções recebem as chaves do próprio Supabase na hora de rodar
  (`SUPABASE_URL` e as chaves do projeto). Este repositório é público: nenhum segredo vai aqui.
- **Os dados da família** (nomes, fotos, mensagens). Eles ficam só no Supabase.

## Como mexer no banco daqui em diante

1. Escreva a mudança como um **novo** arquivo em `migrations/`: a data no nome e depois `_nome.sql`.
   Não edite o `baseline`: ele é a fotografia do começo.
2. Abra uma solicitação de mudança (pull request) com esse arquivo e com o código do site que usa a mudança.
3. Depois de aprovado, aplique no Supabase: em "SQL Editor", cole o conteúdo do arquivo e rode.
   (Ou use a linha de comando: `supabase db push`.)
4. Confira no site com um aparelho de verdade.

## Configuração de login (para lembrar)

O cadastro livre está desligado: só entra quem recebe um link pessoal do administrador.
A sessão é renovada sozinha e não tem prazo de inatividade configurado, o que é bom para quem
não digita bem: a pessoa continua entrada até sair ou ser bloqueada.

## Observações da leitura (26/12/2026)

- Na primeira entrada pelo link, o app abre dentro do navegador, não dentro do app instalado
  no iPhone. O botão "Colar meu link" resolve isso.
- O "Site URL" do painel de login ainda aponta para `http://localhost:3000`. Não atrapalha hoje,
  porque o app não usa e-mail de confirmação, mas vale trocar pelo endereço do site.
