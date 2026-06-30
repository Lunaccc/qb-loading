/* ============================================================
   qb-loading  —  app.js  (vanilla, CDN'siz)
   - FiveM ilerleme olayları  -> premium progress bar
   - client.lua'dan serverInfo -> sunucu adı/açıklama (server.cfg)
   - dönen ipuçları + keybind kartı + ses/video kontrolleri
   ============================================================ */
(function () {
    "use strict";

    /* ---------------- AYAR: İPUÇLARI ----------------
       Buradaki metinleri dilediğin gibi düzenle. */
    const TIPS = [
        "Sunucuda saygılı ol; herkes burada keyifli vakit geçirmek istiyor.",
        "Karakterini canlı tut — rol yaparken metinden çok yaşamaya odaklan.",
        "Yardıma mı ihtiyacın var? Sohbete /report yazarak yetkililere ulaş.",
        "Trafikte kurallara uy; gerçekçi sürüş RP deneyimini güçlendirir.",
        "Bir işe mi girmek istiyorsun? Haritadaki iş ikonlarını takip et.",
        "Eşyalarını düzenli tut — envanterde 'Sırala' butonunu kullanabilirsin.",
        "Banka işlemlerini telefon ya da en yakın ATM üzerinden yapabilirsin.",
        "İyi bir hikaye, kazandığından daha değerlidir. Keyifli oyunlar!"
    ];

    /* ---------------- AYAR: TUŞLAR ----------------
       icon: assets/keybinds içindeki SVG dosyası (yoksa text kullan)
       text: SVG yoksa gösterilecek kısa yazı */
    const KEYS = [
        { icon: "TAB.svg",   label: "Ana Menü" },
        { icon: "M.svg",     label: "Telefon / İşlemler" },
        { icon: "F1.svg",    label: "Etkileşim" },
        { icon: "I.svg",     label: "Envanter" },
        { icon: "B.svg",     label: "Çömel / Sürün" },
        { icon: "G.svg",     label: "Araca Bin / İn" },
        { icon: "LALT.svg",  label: "Üçüncü Şahıs" },
        { icon: "X.svg",     label: "El Kaldır" }
    ];

    /* ---------------- yardımcılar ---------------- */
    const $ = function (id) { return document.getElementById(id); };
    function clean(str) {
        // FiveM renk kodlarını (^1 ^2 ...) ve fazla boşlukları temizle
        return String(str || "").replace(/\^[0-9]/g, "").replace(/\s+/g, " ").trim();
    }
    function clamp(n) { return Math.max(0, Math.min(100, n)); }

    /* ---------------- ilerleme durumu ---------------- */
    var initTotal = 0, initDone = 0;
    var mapTotal = 0, mapDone = 0;
    var fakePct = 0;

    function setProgress(pct, statusText) {
        pct = clamp(pct);
        // geri gitmeyi engelle (faz geçişlerinde sıçrama olmasın)
        if (pct < fakePct) pct = fakePct; else fakePct = pct;
        var fill = $("progFill"), lab = $("progPct");
        if (fill) fill.style.width = pct.toFixed(1) + "%";
        if (lab) lab.textContent = Math.round(pct) + "%";
        if (statusText) {
            var s = $("progStatus"); if (s) s.textContent = statusText;
        }
    }

    /* ---------------- FiveM mesaj köprüsü ---------------- */
    window.addEventListener("message", function (e) {
        var d = e.data || {};
        switch (d.eventName) {
            case "startInitFunctionOrder":
                initTotal = d.count || 0; initDone = 0;
                setProgress(2, "BAŞLATILIYOR");
                break;
            case "initFunctionInvoking":
                if (typeof d.idx === "number") initDone = d.idx;
                if (initTotal > 0) setProgress((initDone / initTotal) * 45, "KAYNAKLAR HAZIRLANIYOR");
                break;
            case "startDataFileEntries":
                mapTotal = d.count || 0; mapDone = 0;
                setProgress(48, "VERİ DOSYALARI OKUNUYOR");
                break;
            case "performMapLoadFunction":
                mapDone++;
                if (mapTotal > 0) setProgress(50 + (mapDone / mapTotal) * 48, "DÜNYA YÜKLENİYOR");
                else setProgress(fakePct + 0.5, "DÜNYA YÜKLENİYOR");
                break;
            case "loadProgress":
                if (typeof d.loadFraction === "number") setProgress(d.loadFraction * 100, "OYUNA GİRİLİYOR");
                break;
            case "serverInfo":
                applyServerInfo(d.name, d.desc);
                break;
        }
    });

    /* ---------------- sunucu bilgisi (server.cfg) ---------------- */
    function applyServerInfo(name, desc) {
        var n = clean(name), ds = clean(desc);
        if (n) {
            var el = $("serverName");
            if (el) el.textContent = n.toUpperCase();
            document.title = n;
        }
        if (ds) { var de = $("serverDesc"); if (de) de.textContent = ds; }
    }

    /* ---------------- ipuçları rotasyonu ---------------- */
    var tipIdx = 0;
    function buildTipDots() {
        var box = $("tipDots"); if (!box) return;
        box.innerHTML = "";
        for (var i = 0; i < TIPS.length; i++) {
            var s = document.createElement("span");
            if (i === 0) s.className = "on";
            box.appendChild(s);
        }
    }
    function showTip(i) {
        var txt = $("tipText"); if (!txt) return;
        txt.classList.add("fade");
        setTimeout(function () {
            txt.textContent = TIPS[i];
            txt.classList.remove("fade");
            var dots = document.querySelectorAll("#tipDots span");
            for (var k = 0; k < dots.length; k++) dots[k].className = (k === i ? "on" : "");
        }, 450);
    }
    function startTips() {
        if (!TIPS.length) return;
        buildTipDots();
        var t = $("tipText"); if (t) t.textContent = TIPS[0];
        setInterval(function () {
            tipIdx = (tipIdx + 1) % TIPS.length;
            showTip(tipIdx);
        }, 6000);
    }

    /* ---------------- keybind kartı ---------------- */
    function buildKeys() {
        var grid = $("keyGrid"); if (!grid) return;
        grid.innerHTML = "";
        KEYS.forEach(function (k) {
            var item = document.createElement("div");
            item.className = "key-item";
            var cap = document.createElement("div");
            cap.className = "key-cap";
            if (k.icon) {
                var img = document.createElement("img");
                img.src = "/assets/keybinds/" + k.icon;
                img.alt = "";
                // SVG bulunamazsa metne düş
                img.onerror = function () {
                    cap.innerHTML = "<span>" + (k.text || "?") + "</span>";
                };
                cap.appendChild(img);
            } else {
                cap.innerHTML = "<span>" + (k.text || "?") + "</span>";
            }
            var lab = document.createElement("div");
            lab.className = "key-label";
            lab.textContent = k.label;
            item.appendChild(cap); item.appendChild(lab);
            grid.appendChild(item);
        });
    }

    /* ---------------- ses / video kontrolleri ---------------- */
    function setupControls() {
        var video = $("video");
        var btnA = $("btnAudio"), btnV = $("btnVideo");
        if (!video) return;

        video.muted = true;   // önce sessiz başlat -> autoplay garantili
        video.volume = 0.5;

        var forcePlay = function () { var p = video.play(); if (p && p.catch) p.catch(function () {}); };
        var hideVideo = function () { video.style.display = "none"; if (btnV) btnV.classList.remove("active"); };

        // Oynamaya başlayınca sesi bir kez açmayı dene. Engellenirse sessize
        // geri dön (video durmasın); kullanıcı "Müzik" butonuyla açabilir.
        var unmuteTried = false;
        var soundOn = function () {
            video.muted = false;
            var p = video.play();
            if (p && p.catch) p.catch(function () { video.muted = true; forcePlay(); if (btnA) btnA.classList.remove("active"); });
            if (btnA) btnA.classList.add("active");
        };

        forcePlay();
        video.addEventListener("loadeddata", forcePlay);
        video.addEventListener("canplay", forcePlay);
        video.addEventListener("playing", function () { if (!unmuteTried) { unmuteTried = true; soundOn(); } });
        video.addEventListener("error", hideVideo);

        // Video oynamıyorsa gizle -> altındaki animasyonlu aurora görünür
        var vTries = 0;
        var vTimer = setInterval(function () {
            forcePlay();
            vTries++;
            if (vTries >= 10) {
                if (video.paused && video.currentTime === 0) hideVideo();
                clearInterval(vTimer);
            }
        }, 600);

        // "Müzik" butonu = videonun sesini aç/kapat (tıklama bir kullanıcı eylemi, ses garanti açılır)
        if (btnA) btnA.addEventListener("click", function () {
            video.muted = !video.muted;
            if (!video.muted) forcePlay();
            btnA.classList.toggle("active", !video.muted);
        });

        // "Video" butonu = görüntüyü göster/gizle (oynamaya devam eder, ses kesilmez)
        if (btnV) btnV.addEventListener("click", function () {
            var off = video.classList.toggle("off");
            btnV.classList.toggle("active", !off);
        });
    }

    /* ---------------- başlat ---------------- */
    function init() {
        buildKeys();
        startTips();
        setupControls();
        setProgress(1, "SUNUCUYA BAĞLANILIYOR");
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
})();
