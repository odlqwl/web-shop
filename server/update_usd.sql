-- Выполните в Supabase -> SQL Editor, если база уже создана: переводит цены в доллары
update products set price = case name
  when 'Горные лыжи Redster G9' then 549
  when 'Беговые лыжи Speedmax Classic' then 329
  when 'Горнолыжные ботинки S/Max 120' then 289
  when 'Лыжные палки Spirit' then 69
  when 'Сноуборд Custom Camber' then 479
  when 'Крепления Force' then 159
  when 'Фигурные коньки Ultima' then 129
  when 'Хоккейные коньки Vapor X' then 249
  when 'Горнолыжный шлем Vantage' then 149
  when 'Маска Flight Deck' then 125
  when 'Мембранная куртка Whirlibird' then 179
  when 'Термобельё Thermo Base' then 49
  else price end;

-- Старые тестовые заказы остались в рублях. При желании удалите их:
-- delete from orders;
