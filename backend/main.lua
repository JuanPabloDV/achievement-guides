local millennium = require("millennium")
local http = require("http")

local function app_id(value)
    local id = tonumber(value)
    if not id or id < 1 or id >= 2147483648 or id % 1 ~= 0 then error("Invalid Steam app ID") end
    return string.format("%.0f", id)
end

-- Steam language codes; Steam guides use the same codes as language tags.
local languages = {}
for code in ("english brazilian portuguese spanish latam french german italian japanese koreana polish russian "
    .. "schinese tchinese turkish ukrainian czech danish dutch finnish greek hungarian norwegian romanian "
    .. "swedish thai vietnamese bulgarian arabic indonesian"):gmatch("%S+") do
    languages[code] = true
end

local function guides_url(appid, language)
    local url = "https://steamcommunity.com/app/" .. app_id(appid)
        .. "/guides/?browsefilter=toprated&requiredtags%5B%5D=Achievements"
    if language ~= nil and language ~= "" then
        if not languages[language] then error("Invalid guide language") end
        url = url .. "&requiredtags%5B%5D=" .. language
    end
    return url
end

---@ffi
---@param appid number
---@param language string
---@return number
function countSteamGuides(appid, language)
    local response, reason = http.request(guides_url(appid, language), {
        timeout = 10,
        follow_redirects = true,
        verify_ssl = true,
        user_agent = "AchievementGuides",
    })
    if not response then error("steamcommunity.com: " .. tostring(reason)) end
    if response.status ~= 200 then return 0 end
    local seen, count = {}, 0
    for id in response.body:gmatch("sharedfiles/filedetails/%?id=(%d+)") do
        if not seen[id] then
            seen[id] = true
            count = count + 1
        end
    end
    return count
end

local RELEASE_URL = "https://api.github.com/repos/JuanPabloDV/achievement-guides/releases/latest"
local DAY = 24 * 60 * 60

-- Latest release on GitHub ("1.2.3"), or "" when unknown. Asks at most once a
-- day, failures included; the answer is kept in the plugin config.
---@ffi
---@return string
function latestRelease()
    local known = millennium.config.get("latestVersion")
    if type(known) ~= "string" then known = "" end
    if millennium.config.get("updateNotices") == false then return known end
    local now = os.time()
    local checked = tonumber(millennium.config.get("updateCheckedAt")) or 0
    if now >= checked and now - checked < DAY then return known end
    millennium.config.set("updateCheckedAt", now)
    local ok, response = pcall(http.request, RELEASE_URL, {
        timeout = 10,
        follow_redirects = true,
        verify_ssl = true,
        user_agent = "AchievementGuides",
        headers = { ["Accept"] = "application/vnd.github+json" },
    })
    if not ok or not response or response.status ~= 200 then return known end
    local release = tostring(response.body):match('"tag_name"%s*:%s*"v?(%d+%.%d+%.%d+)"')
    if not release then return known end
    if release ~= known then millennium.config.set("latestVersion", release) end
    return release
end

local defaults = {
    steamLanguageGuides = true,
    updateNotices = true,
}

return {
    on_load = function()
        for key, value in pairs(defaults) do
            if millennium.config.get(key) == nil then millennium.config.set(key, value) end
        end
        millennium.ready()
    end,
    on_unload = function()
    end,
}
