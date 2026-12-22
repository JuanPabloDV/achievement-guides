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
        user_agent = "AchievementGuides/0.6",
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

return {
    on_load = function()
        if millennium.config.get("steamLanguageGuides") == nil then
            millennium.config.set("steamLanguageGuides", true)
        end
        millennium.ready()
    end,
    on_unload = function()
    end,
}
