-- Nossa História · linha de base do banco de dados
-- gerada em 26/12/2026 lendo os catálogos do projeto de produção (somente leitura).
-- Recria TUDO que o app usa: tabelas, regras de acesso (RLS), funções auxiliares,
-- o balde de fotos e as regras dele. Nenhum dado da família vai aqui — só a estrutura.
-- Pode ser aplicada num banco vazio do Supabase (esquemas auth e storage já existem lá).

-- ---------- tabelas ----------
create table public.perfis (
  id uuid not null,
  nome text not null,
  papel text not null default 'familiar'::text,
  ativo boolean not null default true,
  criado_em timestamp with time zone not null default now(),
  constraint perfis_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint perfis_nome_check CHECK (((char_length(TRIM(BOTH FROM nome)) >= 1) AND (char_length(TRIM(BOTH FROM nome)) <= 60))),
  constraint perfis_papel_check CHECK ((papel = ANY (ARRAY['admin'::text, 'familiar'::text]))),
  constraint perfis_pkey PRIMARY KEY (id)
);
create table public.convites (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null,
  token_hash text not null,
  revogado boolean not null default false,
  criado_em timestamp with time zone not null default now(),
  ultimo_acesso timestamp with time zone,
  constraint convites_pkey PRIMARY KEY (id),
  constraint convites_token_hash_key UNIQUE (token_hash),
  constraint convites_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);
create table public.fotos (
  id uuid not null default gen_random_uuid(),
  autor_id uuid not null default auth.uid(),
  arquivo text not null,
  quem text,
  ano integer,
  mes integer,
  criado_em timestamp with time zone not null default now(),
  constraint fotos_ano_check CHECK (((ano >= 1800) AND (ano <= 2100))),
  constraint fotos_autor_id_fkey FOREIGN KEY (autor_id) REFERENCES perfis(id),
  constraint fotos_mes_check CHECK (((mes >= 1) AND (mes <= 12))),
  constraint fotos_pkey PRIMARY KEY (id),
  constraint fotos_quem_check CHECK ((char_length(quem) <= 80))
);
create table public.mensagens (
  id uuid not null default gen_random_uuid(),
  autor_id uuid not null default auth.uid(),
  texto text not null,
  criado_em timestamp with time zone not null default now(),
  constraint mensagens_autor_id_fkey FOREIGN KEY (autor_id) REFERENCES perfis(id),
  constraint mensagens_pkey PRIMARY KEY (id),
  constraint mensagens_texto_check CHECK (((char_length(TRIM(BOTH FROM texto)) >= 1) AND (char_length(TRIM(BOTH FROM texto)) <= 400)))
);
create table public.eventos (
  id uuid not null default gen_random_uuid(),
  ordem integer not null default 0,
  quando text not null,
  titulo text not null,
  texto text not null,
  criado_em timestamp with time zone not null default now(),
  constraint eventos_pkey PRIMARY KEY (id),
  constraint eventos_quando_check CHECK ((char_length(quando) <= 30)),
  constraint eventos_texto_check CHECK ((char_length(texto) <= 500)),
  constraint eventos_titulo_check CHECK ((char_length(titulo) <= 60))
);

-- ---------- índices (os de chave primária e única já nascem com a tabela) ----------
CREATE INDEX fotos_criado_em_idx ON public.fotos USING btree (criado_em DESC);
CREATE INDEX mensagens_criado_em_idx ON public.mensagens USING btree (criado_em DESC);

-- ---------- segurança por linha: ninguém lê nada sem a regra deixar ----------
alter table public.perfis enable row level security;
alter table public.convites enable row level security;
alter table public.fotos enable row level security;
alter table public.mensagens enable row level security;
alter table public.eventos enable row level security;

-- ---------- funções auxiliares usadas pelas regras ----------
CREATE OR REPLACE FUNCTION public.eh_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists (
    select 1 from public.perfis
    where id = (select auth.uid()) and ativo and papel = 'admin'
  );
$function$;
CREATE OR REPLACE FUNCTION public.eh_membro()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists (
    select 1 from public.perfis
    where id = (select auth.uid()) and ativo
  );
$function$;

-- ---------- regras de acesso das tabelas (para quem está logado) ----------
create policy "admin ve convites"
  on public.convites
  as permissive
  for select
  to authenticated
  using (eh_admin());

create policy "admin gerencia eventos"
  on public.eventos
  as permissive
  for all
  to authenticated
  using (eh_admin())
  with check (eh_admin());

create policy "ver eventos"
  on public.eventos
  as permissive
  for select
  to authenticated
  using (eh_membro());

create policy "apagar foto"
  on public.fotos
  as permissive
  for delete
  to authenticated
  using (((eh_membro() AND (autor_id = ( SELECT auth.uid() AS uid))) OR eh_admin()));

create policy "enviar foto"
  on public.fotos
  as permissive
  for insert
  to authenticated
  with check ((eh_membro() AND (autor_id = ( SELECT auth.uid() AS uid))));

create policy "ver fotos"
  on public.fotos
  as permissive
  for select
  to authenticated
  using (eh_membro());

create policy "editar foto"
  on public.fotos
  as permissive
  for update
  to authenticated
  using (((eh_membro() AND (autor_id = ( SELECT auth.uid() AS uid))) OR eh_admin()))
  with check (((eh_membro() AND (autor_id = ( SELECT auth.uid() AS uid))) OR eh_admin()));

create policy "apagar mensagem"
  on public.mensagens
  as permissive
  for delete
  to authenticated
  using (((eh_membro() AND (autor_id = ( SELECT auth.uid() AS uid))) OR eh_admin()));

create policy "enviar mensagem"
  on public.mensagens
  as permissive
  for insert
  to authenticated
  with check ((eh_membro() AND (autor_id = ( SELECT auth.uid() AS uid))));

create policy "ver mensagens"
  on public.mensagens
  as permissive
  for select
  to authenticated
  using (eh_membro());

create policy "editar mensagem"
  on public.mensagens
  as permissive
  for update
  to authenticated
  using (((eh_membro() AND (autor_id = ( SELECT auth.uid() AS uid))) OR eh_admin()))
  with check (((eh_membro() AND (autor_id = ( SELECT auth.uid() AS uid))) OR eh_admin()));

create policy "admin gerencia perfis"
  on public.perfis
  as permissive
  for all
  to authenticated
  using (eh_admin())
  with check (eh_admin());

create policy "ver perfis"
  on public.perfis
  as permissive
  for select
  to authenticated
  using (((id = ( SELECT auth.uid() AS uid)) OR eh_membro()));


-- ---------- arquivos: balde de fotos (privado) e regras ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']::text[])
on conflict (id) do nothing;
create policy "apagar proprias fotos"
  on storage.objects
  as permissive
  for delete
  to authenticated
  using (((bucket_id = 'fotos'::text) AND ((eh_membro() AND ((storage.foldername(name))[1] = (( SELECT auth.uid() AS uid))::text)) OR eh_admin())));

create policy "membros enviam na propria pasta"
  on storage.objects
  as permissive
  for insert
  to authenticated
  with check (((bucket_id = 'fotos'::text) AND eh_membro() AND ((storage.foldername(name))[1] = (( SELECT auth.uid() AS uid))::text)));

create policy "membros veem fotos"
  on storage.objects
  as permissive
  for select
  to authenticated
  using (((bucket_id = 'fotos'::text) AND eh_membro()));
