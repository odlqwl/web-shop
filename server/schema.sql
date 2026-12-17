-- APEX: выполните этот скрипт целиком в Supabase -> SQL Editor
create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password text not null,
  name text default '',
  phone text default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  avatar text default '',
  cart jsonb not null default '[]'::jsonb,
  created_at timestamptz default now()
);

create table if not exists products (
  id bigint generated always as identity primary key,
  name text not null,
  brand text not null,
  price numeric(10,2) not null check (price >= 0),
  category text not null,
  sport text default '',
  image text default '',
  description text default '',
  stock int not null default 0,
  rating numeric(2,1) default 4.5,
  created_at timestamptz default now()
);

create table if not exists orders (
  id bigint generated always as identity primary key,
  user_id uuid references users(id) on delete set null,
  items jsonb not null,
  total numeric(12,2) not null,
  name text, phone text, city text, street text, house text, apartment text,
  payment text check (payment in ('card', 'cash')),
  status text not null default 'new',
  created_at timestamptz default now()
);

-- Доступ к данным только через backend (service_role обходит RLS)
alter table users enable row level security;
alter table products enable row level security;
alter table orders enable row level security;

-- Тестовые товары (запускайте один раз)
insert into products (name, brand, price, category, sport, image, description, stock, rating) values
('Горные лыжи Redster G9', 'Atomic', 549, 'Лыжи', 'Горные лыжи', '/img/ski.svg', 'Спортивные карвинговые лыжи для уверенной езды на твёрдой трассе. Лёгкое ядро, отзывчивый прогиб и отличное удержание кантов на льду.', 8, 4.8),
('Беговые лыжи Speedmax Classic', 'Fischer', 329, 'Лыжи', 'Беговые лыжи', '/img/ski.svg', 'Гоночные лыжи для классического хода. Быстрое скольжение и стабильный отталкивающий участок в любую погоду.', 12, 4.7),
('Горнолыжные ботинки S/Max 120', 'Salomon', 289, 'Лыжи', 'Горные лыжи', '/img/skates.svg', 'Тёплые ботинки с термоформируемым лайнером. Жёсткость 120, посадка подстраивается под форму стопы.', 10, 4.6),
('Лыжные палки Spirit', 'Leki', 69, 'Аксессуары', 'Беговые лыжи', '/img/poles.svg', 'Лёгкие карбоновые палки с эргономичной рукояткой и надёжной системой фиксации темляка.', 25, 4.5),
('Сноуборд Custom Camber', 'Burton', 479, 'Сноуборды', 'Сноубординг', '/img/snowboard.svg', 'Универсальный твин-тип борд с классическим прогибом. Хорош и в парке, и на целине.', 6, 4.9),
('Крепления Force', 'Union', 159, 'Сноуборды', 'Сноубординг', '/img/snowboard.svg', 'Лёгкие крепления средней жёсткости с быстрой регулировкой без инструментов.', 14, 4.6),
('Фигурные коньки Ultima', 'Jackson', 129, 'Коньки', 'Фигурное катание', '/img/skates.svg', 'Коньки для тренировок и выступлений: усиленная голень, стальное лезвие и мягкий мысок.', 9, 4.7),
('Хоккейные коньки Vapor X', 'Bauer', 249, 'Коньки', 'Хоккей', '/img/skates.svg', 'Анатомичные коньки с карбоновой защитой голени и быстрой отдачей на старте.', 7, 4.8),
('Горнолыжный шлем Vantage', 'Smith', 149, 'Защита', 'Горные лыжи', '/img/helmet.svg', 'Лёгкий шлем с регулируемой вентиляцией и надёжной амортизацией при ударах.', 18, 4.7),
('Маска Flight Deck', 'Oakley', 125, 'Защита', 'Сноубординг', '/img/goggles.svg', 'Широкая маска с антизапотевающим покрытием и линзой, которая подстраивается под свет.', 16, 4.6),
('Мембранная куртка Whirlibird', 'Columbia', 179, 'Одежда', 'Горные лыжи', '/img/jacket.svg', 'Тёплая куртка 3 в 1 со съёмным утеплителем, влагозащитой и снегозащитной юбкой.', 20, 4.5),
('Термобельё Thermo Base', 'Norveg', 49, 'Одежда', 'Зимний туризм', '/img/jacket.svg', 'Комплект из мериноса: держит тепло на склоне и в походе, быстро отводит влагу.', 30, 4.4);
