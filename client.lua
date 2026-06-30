-- ============================================================
--  qb-loading  —  client.lua
--  Sunucu adını/açıklamasını server.cfg'den okuyup loading
--  ekranına (NUI) gönderir. Kod içinde sabit isim YOK.
--
--  server.cfg:
--    sets sv_projectName "SUNUCU ADIN"          -> üstteki büyük ad
--    sets sv_projectDesc "Kısa slogan / açıklama" -> adın altındaki yazı
--  (sv_hostname dolu ve okunabilirse ad için o tercih edilir)
-- ============================================================

CreateThread(function()
    -- Ad: önce sv_hostname, boşsa sv_projectName
    local name = GetConvar('sv_hostname', '')
    if name == nil or name == '' then
        name = GetConvar('sv_projectName', 'SUNUCU')
    end
    if name == nil or name == '' then name = 'SUNUCU' end

    local desc = GetConvar('sv_projectDesc', '')

    local payload = json.encode({
        eventName = 'serverInfo',
        name = name,
        desc = desc
    })

    -- NUI henüz hazır olmayabilir; ilk birkaç saniye boyunca tekrar gönder.
    for _ = 1, 15 do
        SendLoadingScreenMessage(payload)
        Wait(400)
    end
end)
