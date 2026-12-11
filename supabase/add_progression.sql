-- Progressão narrativa por jogador (client/src/lib/progression/migration.ts):
--   { "version": 1, "legacySectors": ["<world-id>", ...],
--     "assessments": { "<assessment-id>": { "passedAt": <epoch ms> } } }
-- legacySectors guarda os setores que o save já tinha abertos quando eles
-- abriam por XP, para nenhum setor voltar a fechar. Sem esta coluna, a versão
-- web guarda a progressão só no cache do navegador.
alter table public.profiles
  add column if not exists progression jsonb not null
  default '{"version":1,"legacySectors":[],"assessments":{}}'::jsonb;

alter table public.profiles
  drop constraint if exists profiles_progression_is_object;

alter table public.profiles
  add constraint profiles_progression_is_object
  check (jsonb_typeof(progression) = 'object');
