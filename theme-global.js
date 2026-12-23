(function () {
  "use strict";

  window.gcogSeasonEngine = true;
  window.gcogColorFix = true;

  const palettes = {
    original: ["#064638","#F3D693","#064638","#F3D693"],
    aurora: ["#E9E1F2","#FAF6FF","#392847","#C3A4DC"],
    newyear: ["#F5E9D5","#FFF8EA","#66122B","#B99A61"],
    christmas: ["#D1E3D7","#F6FCF7","#104333","#D4B675"],
    easter: ["#E5DCEF","#F5EFFC","#49315D","#A78BC4"],
    love: ["#F7D7DD","#FFF0ED","#731834","#C87990"],
    thanksgiving: ["#FAE4CE","#FFF8ED","#8E3019","#C48B46"],
    birthday: ["#F7E7DC","#FFFDF7","#803931","#C99B77"]
  };

  const endpoint =
    "https://abijugtncrypyuqueoxw.supabase.co";

  const apiKey =
    "sb_publishable_Soze6IRzsi5XNKH42uLnJA_sLRPx_wq";

  function today() {
    return new Date().toLocaleDateString("sv-SE", {
      timeZone: "America/New_York"
    });
  }

  function choose(config = {}) {
    const home = config.home || {};

    if (home.themeMode !== "manual") {
      const date = today();

      const season = (config.seasons || []).find(s =>
        s.from && s.until &&
        s.from <= date && s.until >= date
      );

      if (season) return { theme: season.theme };
    }

    return home;
  }

  function validColor(value, fallback) {
    return /^#[0-9a-f]{6}$/i.test(value || "")
      ? value : fallback;
  }

  function contrast(hex) {
    const rgb = hex.slice(1).match(/.{2}/g).map(x => {
      const n = parseInt(x, 16) / 255;
      return n <= 0.04045
        ? n / 12.92
        : Math.pow((n + 0.055) / 1.055, 2.4);
    });

    const l =
      rgb[0] * 0.2126 +
      rgb[1] * 0.7152 +
      rgb[2] * 0.0722;

    return l > 0.179 ? "#171717" : "#FFFFFF";
  }

  function resolve(config) {
    const options = choose(config);
    let theme = options.theme || "original";

    if (theme === "thanks") theme = "thanksgiving";
    if (!palettes[theme]) theme = "original";

    const p = palettes[theme];

    const bg = validColor(options.bg, p[0]);
    const accent = validColor(options.accent, p[2]);

    return {
      theme,
      bg,
      paper: p[1],
      accent,
      gold: p[3],
      ink: contrast(bg),
      accentInk: contrast(accent)
    };
  }

  function paint(doc, config = {}) {
    if (!doc || !doc.head) return;

    let style = doc.getElementById("gcogSeasonCSS");

    if (!style) {
      style = doc.createElement("style");
      style.id = "gcogSeasonCSS";
    }

    doc.head.appendChild(style);

    const t = resolve(config);

    if (t.theme === "original") {
      style.textContent = "";
      doc.documentElement.removeAttribute("data-gcog-theme");
      return;
    }

    doc.documentElement.setAttribute(
      "data-gcog-theme", t.theme
    );

    const notes = encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg"
      width="440" height="280">
      <g fill="${t.accent}" opacity=".12"
      font-family="Georgia">
      <text x="30" y="80" font-size="55">♫</text>
      <text x="230" y="145" font-size="85">𝄞</text>
      <text x="130" y="245" font-size="45">♪</text>
      <text x="350" y="60" font-size="40">♩</text>
      </g></svg>`
    );

    style.textContent = `
      html[data-gcog-theme] {
        --season-bg: ${t.bg};
        --season-paper: ${t.paper};
        --season-accent: ${t.accent};
        --season-gold: ${t.gold};
        --season-ink: ${t.ink};
        --season-accent-ink: ${t.accentInk};
      }

      html[data-gcog-theme] body {
        background: var(--season-bg) !important;
      }

      html[data-gcog-theme] body :is(
        header, footer, #cinematicNav
      ) {
        background: linear-gradient(
          115deg,
          var(--season-paper),
          var(--season-bg)
        ) !important;

        color: var(--season-ink) !important;
        border-color: transparent !important;
      }

      html[data-gcog-theme] body :is(
        header, footer, #cinematicNav
      ) :is(a, span, p, h1, h2, h3, button, svg) {
        color: var(--season-ink) !important;
      }

      html[data-gcog-theme] .gcog-theme-layer {
        display: none !important;
      }

      html[data-gcog-theme] body #gcogAurora {
        background: linear-gradient(
          135deg,
          var(--season-paper),
          var(--season-bg)
        ) !important;
      }

      /* HOMEPAGE */

      html[data-gcog-theme] body main:has(.photo-container) {
        background: var(--season-bg) !important;
      }

      html[data-gcog-theme] body main .photo-container::after {
        background: linear-gradient(
          0deg,
          var(--season-bg) 0%,
          transparent 45%
        ) !important;
      }

      html[data-gcog-theme] body main .hero-content {
        color: white !important;
        text-shadow: 0 2px 12px rgba(0,0,0,.65);
      }

      /* ESPACE MEMBRE */

      html[data-gcog-theme] body #memberPage {
        background: var(--season-bg) !important;
      }

      html[data-gcog-theme] body #memberPage .hero {
        position: relative !important;
        overflow: hidden !important;
        background: var(--season-accent) !important;
      }

      html[data-gcog-theme] body #memberPage .hero .photo {
        filter: saturate(.95) brightness(1.04) !important;
      }

      html[data-gcog-theme] body #memberPage .hero .overlay {
        background: linear-gradient(
          0deg,
          var(--season-bg) 0%,
          transparent 35%
        ), linear-gradient(
          90deg,
          color-mix(in srgb, var(--season-accent) 90%, transparent),
          transparent 90%
        ) !important;
      }

      html[data-gcog-theme] body #memberPage .hero-content {
        background: transparent !important;
        color: var(--season-accent-ink) !important;
        position: relative !important;
        z-index: 5 !important;
      }

      html[data-gcog-theme] body #memberPage .hero-content
      :is(h1,h2,p,.eyebrow,.subtitle) {
        color: var(--season-accent-ink) !important;
      }

      html[data-gcog-theme] body #memberPage #memberName {
        color: var(--season-gold) !important;
      }

      html[data-gcog-theme] body #memberPage .dashboard {
        position: relative !important;
        background-image:
          url("data:image/svg+xml,${notes}"),
          linear-gradient(
            180deg,
            var(--season-bg),
            var(--season-paper)
          ) !important;
        background-size: 440px 280px, cover !important;
        background-repeat: repeat, no-repeat !important;
        color: var(--season-ink) !important;
      }

      /* PREMIUM CARDS */

      html[data-gcog-theme] body :is(
        #memberPage, main
      ) :is(
        .menu-card, .quick-links a, .sunday-preview
      ) {
        background: linear-gradient(
          145deg,
          var(--season-accent),
          color-mix(
            in srgb,
            var(--season-accent) 72%,
            var(--season-gold)
          )
        ) !important;

        color: var(--season-accent-ink) !important;
        border: 1px solid
          color-mix(in srgb, var(--season-gold) 55%, transparent)
          !important;
        box-shadow: 0 8px 24px rgba(0,0,0,.10) !important;
        transition: transform .25s, box-shadow .25s;
      }

      html[data-gcog-theme] body :is(
        .menu-card, .quick-links a, .sunday-preview
      ) :is(h2,h3,h4,p,span,strong,small) {
        color: var(--season-accent-ink) !important;
      }

      /* VIBRANT ICONS */

      html[data-gcog-theme] body :is(
        .menu-card, .quick-links a
      ) svg {
        box-sizing: content-box !important;
        width: 25px !important;
        height: 25px !important;
        padding: 13px !important;
        border-radius: 50% !important;

        background: radial-gradient(
          circle at 30% 20%,
          #fff8dc,
          var(--season-gold) 48%,
          var(--season-accent) 160%
        ) !important;

        color: #302419 !important;
        stroke: #302419 !important;

        box-shadow:
          inset 0 2px 4px rgba(255,255,255,.65),
          0 5px 14px rgba(0,0,0,.18) !important;
      }

      html[data-gcog-theme] body :is(
        .menu-card, .quick-links a
      ):hover {
        transform: translateY(-4px);
        box-shadow: 0 12px 30px rgba(0,0,0,.18) !important;
      }

      /* DESKTOP HERO */

      @media (min-width: 801px) {

        html[data-gcog-theme] body #memberPage .hero {
          display: flex !important;
          align-items: center !important;
          min-height: 560px !important;
        }

        html[data-gcog-theme] body #memberPage .hero .photo {
          position: absolute !important;
          inset: 0 !important;
          width: 100% !important;
          height: 100% !important;
          object-fit: cover !important;
          object-position: center 42% !important;

          -webkit-mask-image: linear-gradient(
            90deg,
            transparent 12%,
            rgba(0,0,0,.2) 30%,
            #000 72%
          ) !important;

          mask-image: linear-gradient(
            90deg,
            transparent 12%,
            rgba(0,0,0,.2) 30%,
            #000 72%
          ) !important;
        }

        html[data-gcog-theme] body #memberPage .hero-content {
          width: 48% !important;
          max-width: 680px !important;
          padding: 55px 0 65px 7% !important;
          text-align: left !important;
        }

        html[data-gcog-theme] body #memberPage .hero-content h1 {
          font-size: clamp(46px,5vw,78px) !important;
          line-height: 1.08 !important;
        }
      }

      /* MOBILE */

      @media (max-width: 800px) {
        html[data-gcog-theme] body #memberPage .hero .overlay {
          background: linear-gradient(
            0deg,
            var(--season-bg),
            transparent 32%
          ), linear-gradient(
            180deg,
            rgba(0,0,0,.28),
            rgba(0,0,0,.35)
          ) !important;
        }

        html[data-gcog-theme] body #memberPage .hero-content
        :is(h1,h2,p,.eyebrow,.subtitle) {
          color: white !important;
          text-shadow: 0 2px 8px rgba(0,0,0,.6);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        html[data-gcog-theme] .menu-card,
        html[data-gcog-theme] .quick-links a {
          transition: none !important;
        }
      }
    `;
  }

  window.gcogFabricStudio = {
    preview: paint,

    sample(slug, config) {
      const t = resolve(config);

      return {
        bg: t.bg,
        art: "logo.png",
        size: "contain",
        pos: "center",
        opacity: 0.15,
        mode: "normal"
      };
    }
  };

  let currentConfig = {};
  let lastDay = today();

  async function load() {
    try {
      const response = await fetch(
        endpoint +
        "/rest/v1/gcog_design?slot=eq.live&select=config,revision",
        {
          headers: { apikey: apiKey },
          cache: "no-store"
        }
      );

      if (!response.ok) return;

      const rows = await response.json();

      if (rows[0]) {
        currentConfig = rows[0].config || {};
        paint(document, currentConfig);
      }
    } catch (error) {
      console.warn("GCOG theme:", error);
    }
  }

  function start() {
    load();

    setInterval(() => {
      const date = today();

      if (date !== lastDay) {
        lastDay = date;
        load();
      }
    }, 60000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }

  window.addEventListener("pageshow", load);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) load();
  });

})();
