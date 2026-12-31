export const LUA_SHADER_HELPERS_SCRIPT = `
    local _floor = math.floor
    local _sqrt = math.sqrt
    local _sin = math.sin

    function round(x)
        return _floor(x + 0.5)
    end

    local function _clamp(v, lo, hi)
        if v < lo then return lo end
        if v > hi then return hi end
        return v
    end
    clamp = _clamp

    function mix(a, b, k)
        return a + (b - a) * k
    end

    local function _step(edge, x)
        if x < edge then return 0 end
        return 1
    end
    step = _step

    function smoothstep(e0, e1, x)
        if e0 == e1 then return _step(e0, x) end
        local t = _clamp((x - e0) / (e1 - e0), 0, 1)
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

export const LUA_PRINT_WRAPPER_SCRIPT = `
    local _tostring = tostring
    local _select = select
    local _canPrint = __can_print
    local _emitPrint = __emit_print
    __can_print = nil
    __emit_print = nil

    function print(...)
        if not _canPrint() then return end
        local n = _select("#", ...)
        local out = ""
        for i = 1, n do
            if i > 1 then out = out .. "\\t" end
            out = out .. _tostring((_select(i, ...)))
        end
        _emitPrint(out)
    end
`;

export const LUA_SANDBOX_RUNNER_SCRIPT = `
    local userEnv = _ENV

    local sethook = debug.sethook
    local lua_load = load
    local _pcall = pcall
    local _error = error
    local _type = type
    local _tostring = tostring
    local _floor = math.floor
    local _concat = table.concat
    local LIMIT_SENTINEL = {}
    local COLOR_CHARS = {
        [0] = "0", [1] = "1", [2] = "2", [3] = "3",
        [4] = "4", [5] = "5", [6] = "6", [7] = "7",
        [8] = "8", [9] = "9", [10] = ":", [11] = ";",
        [12] = "<", [13] = "=", [14] = ">", [15] = "?",
    }

    debug = nil
    load = nil
    pcall = nil
    xpcall = nil
    table = nil

    local function normalize(v)
        local tv = _type(v)
        if tv == "number" then
            if v ~= v then return 0 end
            local n = _floor(v)
            if n < 0 then return 0 end
            if n > 15 then return 15 end
            return n
        end
        if tv == "boolean" then
            return v and 1 or 0
        end
        return 0
    end

    local function format_error(runErr)
        local isLimit = runErr == LIMIT_SENTINEL
        return {
            ok = false,
            code = isLimit and "INSTRUCTION_LIMIT" or "RUNTIME_ERROR",
            message = isLimit and "Instruction limit exceeded" or _tostring(runErr),
        }
    end

    local function run_init(code, limit)
        local fn, err = lua_load(code, "shader", "t", userEnv)
        if not fn then
            local msg = _tostring(err)
            local isOom = msg == "not enough memory"
            return {
                ok = false,
                code = isOom and "RUNTIME_ERROR" or "SYNTAX_ERROR",
                message = msg,
            }
        end

        sethook(function() _error(LIMIT_SENTINEL, 0) end, "", limit)
        local ok, runErr = _pcall(fn)
        sethook()

        if not ok then
            return format_error(runErr)
        end

        if _type(userEnv.main) ~= "function" then
            return {
                ok = false,
                code = "MISSING_MAIN",
                message = "Missing global function main(x, y, t)",
            }
        end

        return { ok = true }
    end

    local function run_frame(t, limit, w, h)
        local mainFn = userEnv.main
        if _type(mainFn) ~= "function" then
            return {
                ok = false,
                code = "MISSING_MAIN",
                message = "Missing global function main(x, y, t)",
            }
        end

        local res = {}

        sethook(function() _error(LIMIT_SENTINEL, 0) end, "", limit)
        local ok, runErr = _pcall(function()
            local idx = 1
            for y = 0, h - 1 do
                for x = 0, w - 1 do
                    res[idx] = COLOR_CHARS[normalize(mainFn(x, y, t))]
                    idx = idx + 1
                end
            end
        end)
        sethook()

        if not ok then
            return format_error(runErr)
        end

        return {
            ok = true,
            pixels = _concat(res),
        }
    end

    return {
        run_init = run_init,
        run_frame = run_frame
    }
`;
