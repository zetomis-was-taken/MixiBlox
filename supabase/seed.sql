insert into public.challenges (
  slug,
  title,
  difficulty,
  grid_size,
  is_animated,
  reference_lua,
  test_timestamps,
  order_index
)
values
  (
    'checkerboard',
    'Checkerboard',
    'easy',
    64,
    false,
    $lua$function main(x, y, t)
  return ((x // 8) + (y // 8)) % 2 == 0 and WHITE or BLACK
end$lua$,
    '[0]'::jsonb,
    0
  ),
  (
    'sunset-circle',
    'Sunset Circle',
    'easy',
    64,
    false,
    $lua$function main(x, y, t)
  local d = dist(x, y, 31.5, 31.5)
  if d < 18 then
    return y < 32 and YELLOW or ORANGE
  end
  if y < 24 then return DARK_BLUE end
  if y < 44 then return PURPLE end
  return RED
end$lua$,
    '[0]'::jsonb,
    1
  ),
  (
    'water-ripples',
    'Water Ripples',
    'medium',
    64,
    true,
    $lua$local RAMP = {BLACK, DARK_BLUE, BLUE, SKY_BLUE, CYAN}

function main(x, y, t)
  local d = dist(x, y, 31.5, 31.5)
  local wave = sin(d * 0.35 - t * 4) * 0.5 + 0.5
  local idx = clamp(floor(wave * #RAMP) + 1, 1, #RAMP)
  return RAMP[idx]
end$lua$,
    '[0, 0.5, 1.0, 1.5, 2.0]'::jsonb,
    2
  ),
  (
    'plasma-vortex',
    'Plasma Vortex',
    'hard',
    64,
    true,
    $lua$local RAMP = {BLACK, PURPLE, RED, ORANGE, YELLOW, CYAN, SKY_BLUE, BLUE}

function main(x, y, t)
  local nx = (x - 31.5) / 32
  local ny = (y - 31.5) / 32
  local r = length(nx, ny)
  local a = atan(ny, nx)
  local v = sin(r * 10 - t * 3) + cos(a * 3 + r * 6 + t * 2) + sin((nx + ny) * 6 + t)
  local k = v / 6 + 0.5
  local idx = clamp(floor(k * #RAMP) + 1, 1, #RAMP)
  return RAMP[idx]
end$lua$,
    '[0, 0.4, 0.9, 1.5, 2.2]'::jsonb,
    3
  )
on conflict (slug) do update set
  title = excluded.title,
  difficulty = excluded.difficulty,
  grid_size = excluded.grid_size,
  is_animated = excluded.is_animated,
  reference_lua = excluded.reference_lua,
  test_timestamps = excluded.test_timestamps,
  order_index = excluded.order_index;
