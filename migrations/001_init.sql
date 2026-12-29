create table if not exists sessions (
  id text primary key,
  invite_code text unique not null,
  pack_id text not null,
  startup_name text,
  player_a_name text not null,
  player_b_name text,
  player_a_token_hash text not null,
  player_b_token_hash text,
  hide_details boolean not null default false,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists answers (
  session_id text not null references sessions(id),
  player text not null check (player in ('a', 'b')),
  scenario_id text not null,
  choice text not null,
  prediction text not null,
  created_at timestamptz not null default now(),
  primary key (session_id, player, scenario_id)
);

create table if not exists rate_limits (
  bucket text primary key,
  hits integer not null,
  reset_at timestamptz not null
);

create index if not exists sessions_invite_code_idx on sessions (invite_code);
create index if not exists answers_session_id_idx on answers (session_id);
