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
    'solid-fill',
    'Solid Sky',
    'easy',
    64,
    false,
    $lua$function main(x, y, t)
  return SKY_BLUE
end$lua$,
    '[0]'::jsonb,
    0
  ),
  (
    'half-split',
    'Half Split',
    'easy',
    64,
    false,
    $lua$function main(x, y, t)
  return x < 32 and RED or YELLOW
end$lua$,
    '[0]'::jsonb,
    1
  ),
  (
    'four-quadrants',
    'Four Quadrants',
    'easy',
    64,
    false,
    $lua$function main(x, y, t)
  if y < 32 then
    return x < 32 and RED or YELLOW
  end
  return x < 32 and BLUE or GREEN
end$lua$,
    '[0]'::jsonb,
    2
  ),
  (
    'vertical-stripes',
    'Vertical Stripes',
    'easy',
    64,
    false,
    $lua$function main(x, y, t)
  return (x // 8) % 2 == 0 and WHITE or BLUE
end$lua$,
    '[0]'::jsonb,
    3
  ),
  (
    'color-bands',
    'Color Bands',
    'easy',
    64,
    false,
    $lua$function main(x, y, t)
  return DARK_BLUE + (y // 16)
end$lua$,
    '[0]'::jsonb,
    4
  ),
  (
    'picture-frame',
    'Picture Frame',
    'easy',
    64,
    false,
    $lua$function main(x, y, t)
  if x < 8 or x >= 56 or y < 8 or y >= 56 then
    return ORANGE
  end
  return BLACK
end$lua$,
    '[0]'::jsonb,
    5
  ),
  (
    'centered-square',
    'Centered Square',
    'easy',
    64,
    false,
    $lua$function main(x, y, t)
  if x >= 16 and x < 48 and y >= 16 and y < 48 then
    return LIME
  end
  return DARK_TEAL
end$lua$,
    '[0]'::jsonb,
    6
  ),
  (
    'center-cross',
    'Center Cross',
    'easy',
    64,
    false,
    $lua$function main(x, y, t)
  if (x >= 24 and x < 40) or (y >= 24 and y < 40) then
    return WHITE
  end
  return RED
end$lua$,
    '[0]'::jsonb,
    7
  ),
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
    8
  ),
  (
    'diagonal-split',
    'Diagonal Split',
    'easy',
    64,
    false,
    $lua$function main(x, y, t)
  return x < y and CYAN or PURPLE
end$lua$,
    '[0]'::jsonb,
    9
  ),
  (
    'simple-circle',
    'Simple Circle',
    'easy',
    64,
    false,
    $lua$function main(x, y, t)
  return dist(x, y, 31.5, 31.5) < 16 and RED or WHITE
end$lua$,
    '[0]'::jsonb,
    10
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
    11
  ),
  (
    'bullseye',
    'Bullseye',
    'medium',
    64,
    false,
    $lua$function main(x, y, t)
  local d = dist(x, y, 31.5, 31.5)
  if d < 8 then return RED end
  if d < 16 then return WHITE end
  if d < 24 then return RED end
  if d < 32 then return WHITE end
  return BLACK
end$lua$,
    '[0]'::jsonb,
    12
  ),
  (
    'crystal-diamond',
    'Crystal Diamond',
    'medium',
    64,
    false,
    $lua$function main(x, y, t)
  local m = abs(x - 31.5) + abs(y - 31.5)
  if m <= 8 then return CYAN end
  if m <= 16 then return SKY_BLUE end
  if m <= 24 then return BLUE end
  return BLACK
end$lua$,
    '[0]'::jsonb,
    13
  ),
  (
    'tiled-squares',
    'Tiled Squares',
    'medium',
    64,
    false,
    $lua$function main(x, y, t)
  local lx = x % 16
  local ly = y % 16
  if lx >= 4 and lx < 12 and ly >= 4 and ly < 12 then
    return ((x // 16) + (y // 16)) % 2 == 0 and YELLOW or CYAN
  end
  return BLACK
end$lua$,
    '[0]'::jsonb,
    14
  ),
  (
    'pixel-house',
    'Pixel House',
    'medium',
    64,
    false,
    $lua$function main(x, y, t)
  if y >= 48 then return GREEN end
  if y >= 16 and y < 32 and abs(x - 31.5) < y - 15 then
    return RED
  end
  if x >= 16 and x < 48 and y >= 32 then
    if x >= 28 and x < 36 and y >= 36 then return ORANGE end
    if y >= 36 and y < 40 and ((x >= 20 and x < 24) or (x >= 40 and x < 44)) then
      return BLUE
    end
    return WHITE
  end
  return SKY_BLUE
end$lua$,
    '[0]'::jsonb,
    15
  ),
  (
    'brick-wall',
    'Brick Wall',
    'medium',
    64,
    false,
    $lua$function main(x, y, t)
  local row = y // 8
  local bx = (x + (row % 2) * 8) % 16
  local by = y % 8
  if bx == 0 or by == 0 then
    return LIGHT_GRAY
  end
  return RED
end$lua$,
    '[0]'::jsonb,
    16
  ),
  (
    'crescent-moon',
    'Crescent Moon',
    'medium',
    64,
    false,
    $lua$function main(x, y, t)
  local outer = dist(x, y, 31.5, 31.5) < 24
  local inner = dist(x, y, 39.5, 31.5) < 24
  if outer and not inner then
    return YELLOW
  end
  return DARK_BLUE
end$lua$,
    '[0]'::jsonb,
    17
  ),
  (
    'dithered-gradient',
    'Dithered Gradient',
    'medium',
    64,
    false,
    $lua$local RAMP = {PURPLE, RED, ORANGE, YELLOW, WHITE}

function main(x, y, t)
  local band = y // 8
  local idx = band // 2 + 1
  if band % 2 == 1 and (x + y) % 2 == 1 then
    idx = idx + 1
  end
  return RAMP[idx]
end$lua$,
    '[0]'::jsonb,
    18
  ),
  (
    'sunburst',
    'Sunburst',
    'medium',
    64,
    false,
    $lua$function main(x, y, t)
  local a = atan(y - 31.5, x - 31.5)
  return floor(a / (PI / 6)) % 2 == 0 and YELLOW or ORANGE
end$lua$,
    '[0]'::jsonb,
    19
  ),
  (
    'traffic-light',
    'Traffic Light',
    'medium',
    64,
    true,
    $lua$function main(x, y, t)
  if abs(x - 31.5) >= 12 or abs(y - 31.5) >= 28 then
    return SKY_BLUE
  end
  local state = floor(t) % 3
  if dist(x, y, 31.5, 15.5) < 6 then
    return state == 0 and RED or BLACK
  end
  if dist(x, y, 31.5, 31.5) < 6 then
    return state == 1 and YELLOW or BLACK
  end
  if dist(x, y, 31.5, 47.5) < 6 then
    return state == 2 and GREEN or BLACK
  end
  return DARK_GRAY
end$lua$,
    '[0, 1.0, 2.0, 3.5]'::jsonb,
    20
  ),
  (
    'barber-pole',
    'Barber Pole',
    'medium',
    64,
    true,
    $lua$local STRIPE = {RED, WHITE, BLUE, WHITE}

function main(x, y, t)
  local idx = floor((x + y + t * 16) / 8) % 4 + 1
  return STRIPE[idx]
end$lua$,
    '[0, 0.25, 0.5, 1.0, 1.5]'::jsonb,
    21
  ),
  (
    'scanner-beam',
    'Scanner Beam',
    'medium',
    64,
    true,
    $lua$local TRAIL = {WHITE, LIME, GREEN, DARK_TEAL}

function main(x, y, t)
  local d = (t * 32 - x) % 64
  local idx = floor(d / 4) + 1
  return TRAIL[idx] or BLACK
end$lua$,
    '[0, 0.25, 0.5, 1.0, 1.5]'::jsonb,
    22
  ),
  (
    'water-ripples',
    'Water Ripples',
    'medium',
    64,
    true,
    $lua$local RAMP = {BLACK, DARK_BLUE, BLUE, SKY_BLUE, CYAN, SKY_BLUE, BLUE, DARK_BLUE}

function main(x, y, t)
  local d = dist(x, y, 31.5, 31.5)
  local idx = floor(d / 4 - t * 4) % #RAMP + 1
  return RAMP[idx]
end$lua$,
    '[0, 0.25, 0.5, 1.0, 1.5]'::jsonb,
    23
  ),
  (
    'polka-dots',
    'Polka Dots',
    'hard',
    64,
    false,
    $lua$function main(x, y, t)
  local row = y // 16
  local lx = (x + (row % 2) * 8) % 16
  local ly = y % 16
  if dist(lx, ly, 7.5, 7.5) < 6 then
    return row % 2 == 0 and YELLOW or CYAN
  end
  return PURPLE
end$lua$,
    '[0]'::jsonb,
    24
  ),
  (
    'square-tunnel',
    'Square Tunnel',
    'hard',
    64,
    false,
    $lua$function main(x, y, t)
  local ax = abs(x - 31.5)
  local ay = abs(y - 31.5)
  local d = max(ax, ay)
  if d < 8 or ax == ay then
    return BLACK
  end
  local band = floor(d / 4) % 2
  if ay > ax then
    return band == 0 and BLUE or SKY_BLUE
  end
  return band == 0 and DARK_GRAY or GRAY
end$lua$,
    '[0]'::jsonb,
    25
  ),
  (
    'polar-checker',
    'Polar Checkerboard',
    'hard',
    64,
    false,
    $lua$function main(x, y, t)
  local dx = x - 31.5
  local dy = y - 31.5
  local r = length(dx, dy)
  if r >= 32 then
    return BLACK
  end
  local ring = floor(r / 8)
  local sector = floor(atan(dy, dx) / (PI / 6))
  return (ring + sector) % 2 == 0 and WHITE or RED
end$lua$,
    '[0]'::jsonb,
    26
  ),
  (
    'isometric-cube',
    'Isometric Cube',
    'hard',
    64,
    false,
    $lua$function main(x, y, t)
  local dx = x - 31.5
  local dy = y - 31.5
  local ax = abs(dx)
  local ay = abs(dy)
  if ax < 24 and ay + ax / 2 < 24 then
    if dy < -ax / 2 then return LIME end
    if dx < 0 then return GREEN end
    return DARK_TEAL
  end
  return BLACK
end$lua$,
    '[0]'::jsonb,
    27
  ),
  (
    'bouncing-ball',
    'Bouncing Ball',
    'hard',
    64,
    true,
    $lua$local function tri(v, span)
  return span - abs(v % (span * 2) - span)
end

function main(x, y, t)
  local cx = 7.5 + tri(t * 48, 48)
  local cy = 7.5 + tri(t * 24, 48)
  local d = dist(x, y, cx, cy)
  if d < 4 then return YELLOW end
  if d < 8 then return RED end
  return BLACK
end$lua$,
    '[0, 0.5, 1.0, 1.5, 2.0, 2.25]'::jsonb,
    28
  ),
  (
    'orbiting-planet',
    'Orbiting Planet',
    'hard',
    64,
    true,
    $lua$function main(x, y, t)
  local a = t * PI
  local px = 31.5 + cos(a) * 16
  local py = 31.5 + sin(a) * 16
  if dist(x, y, px, py) < 4 then
    return SKY_BLUE
  end
  local d = dist(x, y, 31.5, 31.5)
  if d < 8 then
    return YELLOW
  end
  if abs(d - 16) < 0.5 then
    return DARK_GRAY
  end
  return BLACK
end$lua$,
    '[0, 0.25, 0.5, 1.0, 1.5]'::jsonb,
    29
  ),
  (
    'radar-sweep',
    'Radar Sweep',
    'hard',
    64,
    true,
    $lua$function main(x, y, t)
  local dx = x - 31.5
  local dy = y - 31.5
  local d = length(dx, dy)
  if d >= 32 then
    return BLACK
  end
  if d < 1 then
    return LIME
  end
  local diff = (t * PI - atan(dy, dx)) % (2 * PI)
  if diff < PI / 6 then return LIME end
  if diff < PI / 3 then return GREEN end
  if diff < PI / 2 then return DARK_TEAL end
  if floor(d) % 8 == 0 then return DARK_GRAY end
  return BLACK
end$lua$,
    '[0, 0.5, 1.0, 1.5]'::jsonb,
    30
  ),
  (
    'plasma-vortex',
    'Plasma Vortex',
    'hard',
    64,
    true,
    $lua$local RAMP = {BLACK, PURPLE, RED, ORANGE, YELLOW, CYAN, SKY_BLUE, BLUE}

function main(x, y, t)
  local dx = x - 31.5
  local dy = y - 31.5
  local d = length(dx, dy)
  local a = atan(dy, dx)
  local v = (a / PI) * 8 + d / 4 - t * 4
  return RAMP[floor(v) % #RAMP + 1]
end$lua$,
    '[0, 0.25, 0.5, 1.0, 1.5]'::jsonb,
    31
  )
on conflict (slug) do update set
  title = excluded.title,
  difficulty = excluded.difficulty,
  grid_size = excluded.grid_size,
  is_animated = excluded.is_animated,
  reference_lua = excluded.reference_lua,
  test_timestamps = excluded.test_timestamps,
  order_index = excluded.order_index;
