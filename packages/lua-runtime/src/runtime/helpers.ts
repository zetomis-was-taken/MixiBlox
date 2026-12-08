export const LUA_SHADER_HELPERS_SCRIPT = `
    local _floor = math.floor
    local _sqrt = math.sqrt
    local _sin = math.sin

    function clamp(v, lo, hi)
        if v < lo then return lo end
        if v > hi then return hi end
        return v
    end

    function mix(a, b, k)
        return a + (b - a) * k
    end

    function step(edge, x)
        if x < edge then return 0 end
        return 1
    end

    function smoothstep(e0, e1, x)
        local t = clamp((x - e0) / (e1 - e0), 0, 1)
        return t * t * (3 - 2 * t)
    end

    function fract(x)
        return x - _floor(x)
    end

    function sign(x)
        if x < 0 then return -1 end
        if x > 0 then return 1 end
        return 0
    end

    function length(x, y)
        return _sqrt(x * x + y * y)
    end

    function dist(x1, y1, x2, y2)
        local dx = x2 - x1
        local dy = y2 - y1
        return _sqrt(dx * dx + dy * dy)
    end

    function dot(x1, y1, x2, y2)
        return x1 * x2 + y1 * y2
    end

    function hash(x, y)
        local n = _sin(x * 12.9898 + y * 78.233) * 43758.5453
        return n - _floor(n)
    end
`;
