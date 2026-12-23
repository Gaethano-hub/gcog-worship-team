/* =========================================
   WORSHIP TEAM OF GCOG
   STUDIO DE PERSONNALISATION
========================================= */

(() => {

  "use strict";

  if (window.gcogSiteManagerLoaded) return;

  window.gcogSiteManagerLoaded = true;

  const PROJECT =
    "https://abijugtncrypyuqueoxw.supabase.co";

  const KEY =
    "sb_publishable_Soze6IRzsi5XNKH42uLnJA_sLRPx_wq";

  const HOME_TABLE = "site_homepage_content";

  const member = document.getElementById("memberPage");

  const home = !!document.querySelector(
    ".hero-content .motto"
  );

  const admin = location.pathname.endsWith(
    "/admin.html"
  );

  const themes = {

    original: {
      name: "Original",
      bg: "#064638",
      gold: "#f3d693",
      symbol: ""
    },

    aurora: {
      name: "Aurore céleste",
      bg: "#392847",
      gold: "#f2d9aa",
      symbol: "✦"
    },

    christmas: {
      name: "Noël",
      bg: "#630e27",
      gold: "#f9daa0",
      symbol: "❄"
    },

    easter: {
      name: "Pâques",
      bg: "#ded2f3",
      gold: "#493164",
      symbol: "✧"
    },

    thanksgiving: {
      name: "Action de grâce",
      bg: "#542e20",
      gold: "#f6c990",
      symbol: "❧"
    },

    newyear: {
      name: "Nouvel An",
      bg: "#f7eedf",
      gold: "#720f27",
      symbol: "✦"
    },

    love: {
      name: "Saint-Valentin",
      bg: "#e1adba",
      gold: "#621930",
      symbol: "♥"
    },

    birthday: {
      name: "Anniversaire",
      bg: "#492067",
      gold: "#ffe2a8",
      symbol: "✶"
    }

  };

  const fonts = [
    "inherit",
    "Georgia,serif",
    "Arial,sans-serif",
    "Verdana,sans-serif",
    "'Times New Roman',serif"
  ];

  const textFields = [
    ["motto", "Devise", 120, ".hero-content .motto"],
    ["welcome", "Texte d’accueil", 500,
      ".hero-content .hero-description"],
    ["mission_title", "Titre de la mission", 150,
      "#about h2"],
    ["mission", "Notre mission", 1500, "#about p"]
  ];

  let client;
  let live;
  let draft;
  let versions = [];
  let config = {};
  let previous = [];
  let page = "home";
  let tab = 0;
  let mobile = false;
  let dirty = false;
  let busy = false;
  let studio;
  let panel;
  let sidebar;
  let preview;
  let previewDoc;
  let status;
  let homeContent;
  let previewVersion = 0;

  const originals = new WeakMap();

  const copy = value =>
    JSON.parse(JSON.stringify(value));

  function element(tag, cls = "", text = "") {

    const node = document.createElement(tag);

    if (cls) node.className = cls;

    if (text !== "") node.textContent = text;

    return node;
  }

  function button(text, action, cls = "") {

    const node = element("button", cls, text);

    node.type = "button";

    node.addEventListener("click", action);

    return node;
  }

  function language() {

    try {

      return localStorage.getItem("gcog_language")
        === "en" ? "en" : "fr";

    } catch {

      return "fr";

    }
  }

  function today() {

    return new Intl.DateTimeFormat("sv-SE", {
      timeZone: "America/New_York"
    }).format(new Date());

  }

  function color(value, fallback) {

    return /^#[0-9a-f]{6}$/i.test(value || "")
      ? value
      : fallback;

  }

  function number(value, min, max, fallback) {

    const n = Number(value);

    return Number.isFinite(n)
      ? Math.min(max, Math.max(min, n))
      : fallback;

  }

  function safeLink(value) {

    try {

      const url = new URL(value);

      return url.protocol === "https:" &&
        !url.username &&
        !url.password
        ? url.href
        : null;

    } catch {

      return null;

    }
  }

  /* SUPABASE */

  async function connect() {

    if (
      typeof db !== "undefined" &&
      db?.auth &&
      db?.from
    ) {
      return db;
    }

    if (!window.supabase?.createClient) {

      await new Promise((resolve, reject) => {

        const script = element("script");

        script.src =
          "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";

        script.onload = resolve;
        script.onerror = reject;

        document.head.append(script);

      });
    }

    return window.supabase.createClient(
      PROJECT,
      KEY
    );
  }

  async function authorized() {

    const {
      data: { user },
      error
    } = await client.auth.getUser();

    if (error || !user) return false;

    const result = await client.rpc(
      "gcog_designer"
    );

    return !result.error && result.data === true;

  }

  async function readDesign() {

    const result = await client
      .from("gcog_design")
      .select("*");

    if (result.error) throw result.error;

    live = result.data.find(
      row => row.slot === "live"
    );

    draft = result.data.find(
      row => row.slot === "draft"
    );

    if (!live || !draft) {
      throw Error("Accès administrateur requis.");
    }

    const history = await client
      .from("gcog_design_history")
      .select("*")
      .order("revision", { ascending: false })
      .limit(10);

    if (history.error) throw history.error;

    versions = history.data || [];

    config = copy(
      draft.revision > 0
        ? draft.config
        : live.config
    );

  }

  /* HOMEPAGE TEXT */

  async function readHome() {

    const result = await client
      .from(HOME_TABLE)
      .select("*")
      .eq("id", 1)
      .single();

    if (result.error) throw result.error;

    homeContent = result.data;

    return result.data;

  }

  function applyHome(doc, row) {

    if (!row) return;

    for (const [key, , , selector] of textFields) {

      const target = doc.querySelector(selector);

      const value = row[key + "_" + language()];

      if (target && typeof value === "string") {

        target.textContent = value;

      }
    }
  }

  /* STUDIO DESIGN */

  function installStyles() {

    if (document.getElementById("gcogStudioCSS")) {
      return;
    }

    const style = element("style");

    style.id = "gcogStudioCSS";

    style.textContent = `

      #gcog-site-launch {
        padding: 14px 22px;
        background: linear-gradient(
          135deg,#f5dda4,#cba45c
        );
        color: #103b40;
        border: 1px solid #f5dda4;
        border-radius: 14px;
        font: 600 14px Arial;
        cursor: pointer;
        margin: 12px;
        box-shadow: 0 8px 25px #0002;
      }

      #gcog-site-launch.fixed {
        position: fixed;
        right: 18px;
        bottom: 22px;
        z-index: 10002;
      }

      #gcogStudio {
        position: fixed;
        inset: 0;
        margin: auto;
        width: min(1550px,98vw);
        height: 95dvh;
        max-width: none;
        max-height: none;
        padding: 0;
        overflow: auto;
        background: #fcf8ef;
        color: #103b40;
        border: 1px solid #cfb27d;
        border-radius: 20px;
        font: 14px/1.5 Arial,sans-serif;
        text-align: left;
        box-shadow: 0 30px 100px #0007;
      }

      #gcogStudio::backdrop {
        background: #001f24d9;
        backdrop-filter: blur(8px);
      }

      #gcogStudio * {
        box-sizing: border-box;
        letter-spacing: normal;
      }

      #gcogStudio h2,
      #gcogStudio h3 {
        font-family: Georgia,serif;
        color: #103b40;
        margin: 5px 0 15px;
      }

      #gcogStudio h2 {
        font-size: 29px;
        margin-right: auto;
      }

      #gcogStudio h3 {
        font-size: 23px;
      }

      #gcogStudio .gs-header {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 16px 22px;
        flex-wrap: wrap;
        border-bottom: 1px solid #d8c8aa;
      }

      #gcogStudio .gs-layout {
        display: grid;
        grid-template-columns:
          195px 300px minmax(0,1fr);
        height: calc(95dvh - 125px);
      }

      #gcogStudio .gs-side {
        background: linear-gradient(
          160deg,#074b49,#02282d
        );
        padding: 20px 12px;
        overflow: auto;
      }

      #gcogStudio .gs-side img {
        display: block;
        width: 120px;
        height: 100px;
        object-fit: contain;
        margin: 0 auto 25px;
      }

      #gcogStudio button {
        padding: 11px 14px;
        background: #fffdf8;
        color: #103b40;
        border: 1px solid #cdbd9d;
        border-radius: 10px;
        cursor: pointer;
        font: 600 13px Arial;
        transition: .25s;
        max-width: 100%;
      }

      #gcogStudio button:hover,
      #gcogStudio button.selected {
        color: white;
        background: #08645d;
      }

      #gcogStudio button:disabled {
        opacity: .5;
        cursor: wait;
      }

      #gcogStudio .gs-side button {
        display: block;
        width: 100%;
        text-align: left;
        color: white;
        background: transparent;
        border: 0;
        padding: 15px 10px;
        margin: 6px 0;
      }

      #gcogStudio .gs-side button.selected,
      #gcogStudio .gs-side button:hover {
        background: #10756d;
        box-shadow: inset 3px 0 #e8c478;
      }

      #gcogStudio .gs-panel {
        padding: 20px;
        overflow: auto;
        border-right: 1px solid #d9ccb6;
      }

      #gcogStudio .gs-preview {
        overflow: auto;
        padding: 18px;
        background: #f2ede3;
      }

      #gcogStudio .gs-row {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        margin: 10px 0;
      }

      #gcogStudio .gs-frame {
        margin: 15px auto;
        overflow: hidden;
        border-radius: 14px;
        border: 1px solid #d8c6a6;
        background: white;
        box-shadow: 0 12px 35px #103b4015;
      }

      #gcogStudio iframe {
        display: block;
        border: none;
        max-width: none;
        transform-origin: top left;
      }

      #gcogStudio input,
      #gcogStudio select,
      #gcogStudio textarea {
        display: block;
        width: 100%;
        min-width: 0;
        padding: 11px;
        background: #fffdf9;
        color: #103b40;
        border: 1px solid #ccbea5;
        border-radius: 9px;
        margin-top: 5px;
        font: inherit;
        accent-color: #08796f;
      }

      #gcogStudio input[type=color] {
        height: 45px;
        padding: 4px;
      }

      #gcogStudio input[type=checkbox] {
        display: inline-block;
        width: 18px;
        height: 18px;
        vertical-align: middle;
        margin: 0 8px 0 0;
      }

      #gcogStudio label {
        display: block;
        margin: 15px 0;
        font-weight: 600;
      }

      #gcogStudio textarea {
        min-height: 95px;
        resize: vertical;
      }

      #gcogStudio .gs-themes {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        margin: 12px 0 20px;
      }

      #gcogStudio .gs-themes button {
        padding: 6px;
        font-size: 12px;
      }

      #gcogStudio .gs-sample {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 75px;
        border-radius: 7px;
        margin-bottom: 7px;
        color: white;
        font-size: 30px;
      }

      #gcogStudio .gs-status {
        padding: 9px 20px;
        background: #e8eee3;
        color: #164b42;
        margin: 0;
        font-size: 13px;
      }

      #gcogStudio details {
        padding: 12px 0;
        border-bottom: 1px solid #dccdb4;
      }

      #gcogStudio summary {
        font-weight: bold;
        cursor: pointer;
      }

      #gcogStudio .gs-help {
        font-size: 13px;
        color: #526c68;
        margin: 14px 0;
      }

      #gcogStudio .gs-link {
        display: block;
        padding: 12px;
        margin: 8px 0;
        border-radius: 10px;
        background: #eae4d7;
        color: #103b40;
        text-decoration: none;
      }

      @media(max-width:1000px) {

        #gcogStudio .gs-layout {
          display: flex;
          flex-direction: column;
          height: auto;
        }

        #gcogStudio .gs-side {
          display: flex;
          overflow-x: auto;
          padding: 8px;
          flex: none;
        }

        #gcogStudio .gs-side img {
          display: none;
        }

        #gcogStudio .gs-side button {
          white-space: nowrap;
          width: auto;
          flex-shrink: 0;
        }

        #gcogStudio .gs-panel {
          max-height: 48dvh;
        }

        #gcogStudio h2 {
          font-size: 23px;
          width: 100%;
        }

        #gcogStudio .gs-header {
          padding: 12px;
        }

      }

    `;

    document.head.append(style);
  }

  /* APPLY CUSTOM DESIGN */

  function menuItems(doc, key) {

    const selector = key === "home"
      ? "#navigation a,nav.navigation a"
      : "#memberPage .menu .menu-item";

    return [...doc.querySelectorAll(selector)]
      .filter(item => {

        const action =
          item.dataset.gsAction ||
          item.getAttribute("onclick") ||
          "";

        const href = item.getAttribute("href") || "";

        return !item.dataset.gsExtra &&
          !item.closest("#adminArea") &&
          !/admin\\.html|connexion\\.html|logout|signout/i
            .test(action + href);

      });
  }

  function applyDesign(doc, key, settings) {

    if (!doc?.body) return;

    const p = {...settings[key],theme:settings.home?.theme,bg:settings.home?.bg,accent:settings.home?.accent};

    const day = today();

const seasonal = settings.home?.themeMode === "manual" ? undefined : (
      Array.isArray(settings.seasons)
        ? settings.seasons
        : []
    ).find(s =>
      s.from &&
      s.until &&
      s.from <= day &&
      s.until >= day
    );

    const theme =
      themes[seasonal?.theme || p.theme] ||
      themes.original;

    const bg = seasonal
      ? theme.bg
      : color(p.bg, theme.bg);

    const accent = seasonal
      ? theme.gold
      : color(p.accent, theme.gold);

    const root = key === "home"
      ? "main"
      : "#memberPage";

    const hero = doc.querySelector(root + " .hero");

    let css = doc.getElementById("gcogCustomDesign");

    if (!css) {

      css = doc.createElement("style");
      css.id = "gcogCustomDesign";
      doc.head.append(css);

    }

    doc.querySelectorAll("[data-gs-extra]")
      .forEach(node => node.remove());

    const intensity = number(
      p.strength, 0, 100, 40
    ) / 100;

    const duration = number(
      p.speed, 3, 30, 12
    );

    const brightness = number(
      p.light, 40, 150, 100
    );

    const font = fonts[Number(p.font)] || "";

    css.textContent = `

      ${bg ? `
        ${root} {
          background-color: ${bg} !important;
        }

        ${root} .hero {
          isolation: isolate;
          background-color: ${bg}38 !important;
        }
      ` : ""}

      ${accent ? `
        ${root} .gold-button {
          background: ${accent} !important;
          color: #102d31 !important;
        }

        ${root} .gold-line {
          background: ${accent} !important;
        }

        ${root} .eyebrow,
        ${root} .motto,
        ${root} .reference {
          color: ${accent} !important;
        }
      ` : ""}

      ${p.font && font ? `
        ${root} .hero-content,
        ${root} .hero-content *,
        ${root} h2 {
          font-family: ${font} !important;
        }
      ` : ""}

      ${p.light != null ? `
        .photo-container,
        #memberPage .gcog-member-photo-container,
        #memberPage .hero > .photo {
          filter: brightness(${brightness}%) !important;
        }
      ` : ""}

      .gcog-theme-layer {
        position: absolute;
        inset: 0;
        z-index: 1;
        pointer-events: none;
        overflow: hidden;
        opacity: ${intensity};

        background: linear-gradient(
          115deg,
          ${bg || "#103b40"}b0,
          transparent 80%
        );
      }

      .gcog-theme-layer::before {
        content: "";
        position: absolute;
        inset: -40%;

        background:
          radial-gradient(
            ellipse at 40% 68%,
            transparent 41%,
            ${accent || "#e5c580"}aa 41.3%,
            transparent 42%
          ),
          radial-gradient(
            ellipse at 40% 65%,
            transparent 42%,
            ${bg || "#087c73"} 46%,
            transparent 54%
          );

        transform: rotate(-9deg);
      }

      .gcog-theme-layer i {
        position: absolute;
        font: 24px Georgia;
        color: ${accent || "#ffffff"};
      }

      ${bg ? `
        ${root} .hero-content {
          position: relative;
          z-index: 3;
        }
      ` : ""}

      @keyframes gcogWave {

        from {
          transform: translate(-3%,-3%) rotate(-8deg);
        }

        to {
          transform: translate(5%,7%) rotate(6deg);
        }

      }

      @keyframes gcogSparkle {

        0% {
          opacity: .15;
          transform: translateY(20px);
        }

        50% {
          opacity: 1;
        }

        100% {
          opacity: .2;
          transform: translateY(-45px);
        }

      }

      .gcog-event-banner {
        position: relative;
        z-index: 4;
        padding: 17px;
        text-align: center;
        background: ${bg || "#103b40"};
        color: white;
        font: 600 15px/1.6 Arial;
        overflow-wrap: anywhere;
      }

      .gcog-event-countdown {
        display: block;
        color: ${accent || "#f5d28a"};
        font-size: 22px;
        margin-top: 5px;
      }

      ${p.verse === "gold" ? `
        #memberPage #dailyVerse {
          border: 1px solid #e2bf79;
          background: #08383bd9;
          color: #fff !important;
          border-radius: 20px;
          padding: 22px;
        }
      ` : ""}

      ${p.verse === "pearl" ? `
        #memberPage #dailyVerse {
          background: #fff8e9eb;
          color: #103b40 !important;
          padding: 22px;
          border-radius: 20px;
          font-style: italic;
        }
      ` : ""}

      ${p.party ? `
        [id*="birthday" i][id*="banner" i],
        [class*="birthday" i][class*="card" i] {
          border: 1px solid #e5be78 !important;
          background: linear-gradient(
            120deg,
            ${p.party === "gold"
              ? "#754422,#352515"
              : "#034b43,#062b34"}
          ) !important;
          color: white !important;
        }
      ` : ""}

    `;

    function extra(tag, cls, text = "") {

      const node = doc.createElement(tag);

      node.dataset.gsExtra = "1";
      node.className = cls;
      node.textContent = text;

      return node;
    }

    if (hero && bg) {

      if (
        doc.defaultView &&
        doc.defaultView.getComputedStyle(hero).position
          === "static"
      ) {
        hero.style.position = "relative";
      }

      const layer = extra(
        "div",
        "gcog-theme-layer"
      );

      layer.setAttribute("aria-hidden", "true");

      if (theme.symbol) {

        for (let i = 0; i < 22; i++) {

          const star = extra(
            "i",
            "",
            theme.symbol
          );

          star.style.left = (i * 47 % 97) + "%";
          star.style.top = (i * 31 % 93) + "%";
          star.style.animationDelay = -i + "s";

          layer.append(star);

        }
      }

      hero.append(layer);
    }

    /* ANNOUNCEMENT BANNER */

    const english = language() === "en";

    const bannerText =
      english && p.bannerEn || p.banner;

    if (
      hero &&
      (bannerText || p.target) &&
      (!p.start || day >= p.start) &&
      (!p.end || day <= p.end)
    ) {

      const banner = extra(
        "div",
        "gcog-event-banner",
        bannerText || ""
      );

      const remaining = Math.round(
        (
          Date.parse(p.target) -
          Date.parse(day)
        ) / 86400000
      );

      if (remaining >= 0) {

        banner.append(
          extra(
            "strong",
            "gcog-event-countdown",
            remaining
              ? english
                ? remaining + " days left"
                : "J − " + remaining
              : english
                ? "Today!"
                : "Aujourd’hui !"
          )
        );
      }

      if (banner.textContent) {
        hero.before(banner);
      }
    }

    /* MEMBER GREETING */

    const subtitle = hero?.querySelector(
      ".subtitle"
    );

    if (key === "member" && subtitle) {

      if (!originals.has(subtitle)) {

        originals.set(
          subtitle,
          subtitle.textContent
        );
      }

      const greeting =
        english && p.greetEn || p.greet;

      if (greeting) {

        const name =
          doc.getElementById("memberName")
            ?.textContent.trim() || "";

        subtitle.textContent =
          String(greeting).replaceAll(
            "{nom}",
            name
          );

      } else {

        subtitle.textContent =
          originals.get(subtitle);

      }
    }

    /* MENU MANAGEMENT */

    const items = menuItems(doc, key);

    items.forEach((item, index) => {

      const label =
        item.querySelector("h3,span") || item;

      const textNode = [...label.childNodes]
        .find(n =>
          n.nodeType === 3 &&
          n.textContent.trim()
        );

      if (!originals.has(item)) {

        originals.set(item, {
          text: textNode?.textContent,
          display: item.style.display,
          order: item.style.order
        });
      }

      const original = originals.get(item);

      const rule = p.menu?.[index] || {};

      if (textNode && original.text) {

        textNode.textContent =
          english && rule.en ||
          rule.fr ||
          original.text;

      }

      if (rule.hide) {

        item.style.setProperty(
          "display",
          "none",
          "important"
        );

      } else {

        item.style.display = original.display;

      }

      item.style.order = String(
        rule.order ?? (
          p.menu ? index : original.order
        )
      );

    });

    for (const entry of p.links || []) {

      const href = safeLink(entry.url);

      if (!href || !entry.name || !items.length) {
        continue;
      }

      const link = extra(
        "a",
        key === "member" ? "menu-item" : "",
        entry.name
      );

      link.href = href;
      link.rel = "noopener noreferrer";

      link.style.order = String(
        number(entry.order, 0, 99, 90)
      );

      items[0].parentNode.append(link);

    }
  }

  /* PUBLIC WEBSITE */

  async function loadPublishedDesign() {

    if (!home && !member) return;

    const result = await client
      .from("gcog_design")
      .select("config")
      .eq("slot", "live")
      .maybeSingle();

    if (result.error || !result.data) return;

    const settings = result.data.config || {};

    function draw() {

      if (!Object.keys(settings).length) return;

      applyDesign(
        document,
        member ? "member" : "home",
        settings
      );

    }

    draw();

    new MutationObserver(draw).observe(
      document.documentElement,
      {
        attributes: true,
        attributeFilter: ["lang"]
      }
    );

    const name = document.getElementById(
      "memberName"
    );

    if (name) {

      new MutationObserver(draw).observe(name, {
        childList: true,
        subtree: true,
        characterData: true
      });

    }

    let currentDay = today();

    setInterval(() => {

      if (today() !== currentDay) {

        currentDay = today();
        draw();

      }

    }, 60000);

  }

  /* PHOTO MANAGEMENT */

  function openPhotos(filename) {

    if (busy) return;

    if (
      dirty &&
      !confirm("Quitter sans enregistrer ?")
    ) return;

    if (studio?.open) studio.close();

    const existing = document.getElementById(
      "gcog-photo-manage"
    );

    if (
      existing &&
      (
        filename === "index.html" && home ||
        filename === "membre.html" && member
      )
    ) {

      existing.click();

      return;

    }

    location.href =
      "./" + filename + "?gcogOpenPhotoManager=1";

  }

  function autoOpenPhotos() {

    if (window.parent !== window) return;

    const params = new URLSearchParams(
      location.search
    );

    if (!params.has("gcogOpenPhotoManager")) {
      return;
    }

    const timer = setInterval(() => {

      const target = document.getElementById(
        "gcog-photo-manage"
      );

      if (!target || target.disabled) return;

      clearInterval(timer);

      const url = new URL(location.href);

      url.searchParams.delete(
        "gcogOpenPhotoManager"
      );

      history.replaceState(null, "", url.href);

      target.click();

    }, 400);

    setTimeout(() => clearInterval(timer), 15000);

  }

  /* PREVIEW */

  function updatePreview() {

    if (!previewDoc) return;

    applyDesign(previewDoc, page, config);
    window.gcogFabricStudio?.preview(previewDoc,config);

  }

  function resizePreview() {

    if (!preview) return;

    const area = preview.parentElement;
    const wrapper = area.parentElement;

    const width = mobile ? 390 : 1366;

    const scale = Math.min(
      1,
      Math.max(1, wrapper.clientWidth - 38) / width
    );

    const height = mobile ? 844 : 950;

    area.style.width = width * scale + "px";

    area.style.height = height * scale + "px";

    preview.style.width = width + "px";

    preview.style.height = height + "px";

    preview.style.transform =
      "scale(" + scale + ")";

  }

  async function loadPreview() {

    const version = ++previewVersion;

    previewDoc = null;

    const filename = page === "home"
      ? "index.html"
      : "membre.html";

    try {

      const response = await fetch(
        "./" + filename,
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw Error("Page indisponible.");
      }

      const html = await response.text();

      if (
        version !== previewVersion ||
        !studio?.open
      ) return;

      const doc = new DOMParser()
        .parseFromString(html, "text/html");

      doc.querySelectorAll(
        "script,iframe,object,embed,base," +
        "meta[http-equiv],form,dialog,#loading,#adminArea"
      ).forEach(n => n.remove());

      doc.querySelectorAll(".menu-item[onclick]")
        .forEach(n => {
          n.dataset.gsAction =
            n.getAttribute("onclick");
        });

      doc.querySelectorAll("*").forEach(node => {

        [...node.attributes].forEach(attribute => {

          if (/^on/i.test(attribute.name)) {

            node.removeAttribute(attribute.name);

          }
        });
      });

      const base = doc.createElement("base");

      base.href = new URL(
        "./",
        location.href
      ).href;

      doc.head.prepend(base);

      const style = doc.createElement("style");

      style.textContent = `
        body {
          overflow: auto !important;
        }

        body * {
          pointer-events: none !important;
        }

        .photo-container img:first-child,
        .hero > .photo:first-child {
          opacity: .65 !important;
        }
      `;

      doc.head.append(style);

      const memberPage = doc.getElementById(
        "memberPage"
      );

      if (memberPage) memberPage.hidden = false;

      const examples = {

        memberName: "Gaethano",

        dailyVerse:
          "« Que tout ce qui respire loue l’Éternel ! »",

        verseReference: "Psaume 150:6"

      };

      for (const [id, value] of Object.entries(
        examples
      )) {

        const node = doc.getElementById(id);

        if (node) node.textContent = value;

      }

      if (page === "home") {

        applyHome(doc, homeContent);

      }

      preview.onload = () => {

        if (
          version !== previewVersion ||
          !preview.contentDocument?.querySelector(
            ".hero"
          )
        ) return;

        previewDoc = preview.contentDocument;

        updatePreview();
        resizePreview();

        if (tab === 3) renderPanel();

      };

      preview.srcdoc =
        "<!DOCTYPE html>" +
        doc.documentElement.outerHTML;

    } catch (error) {

      status.textContent =
        "Aperçu indisponible : " + error.message;

    }
  }

  /* CHANGES AND UNDO */

  function change(action, rebuild = false) {

    previous.push(copy(config));

    if (previous.length > 50) previous.shift();

    action();

    dirty = true;

    status.textContent =
      "Modifications non publiées";

    updatePreview();

    if (rebuild) renderPanel();

  }

  function undoChange() {

    if (!previous.length || busy) return;

    config = previous.pop();

    dirty = true;

    renderPanel();
    updatePreview();

    status.textContent =
      "Dernière modification annulée.";

  }

  /* SAVE AND PUBLISH */

  async function saveDesign(publish) {

    if (busy) return;

    for (const season of config.seasons || []) {

      if (
        !season.from ||
        !season.until ||
        season.until < season.from
      ) {

        status.textContent =
          "Vérifiez les dates des thèmes.";

        return;

      }
    }

    for (const p of [
      config.home,
      config.member
    ]) {

      if (!p) continue;

      if (
        p.start &&
        p.end &&
        p.end < p.start
      ) {

        status.textContent =
          "Vérifiez les dates de la bannière.";

        return;

      }

      if (
        (p.links || []).some(link =>
          !safeLink(link.url) ||
          !link.name?.trim()
        )
      ) {

        status.textContent =
          "Vérifiez les liens HTTPS.";

        return;

      }
    }

    if (
      publish &&
      !confirm(
        "Publier ces modifications sur le site ?"
      )
    ) return;

    busy = true;

    studio.querySelectorAll(
      "button,input,textarea,select"
    ).forEach(n => n.disabled = true);

    status.textContent = "Enregistrement…";

    try {

      const result = await client.rpc(
        "gcog_save_design",
        {
          p_config: config,
          p_publish: publish,
          p_live: live.revision,
          p_draft: draft.revision
        }
      );

      if (result.error) throw result.error;

      draft = {
        config: copy(config),
        revision: Number(draft.revision) + 1
      };

      if (publish) {

        versions.unshift({
          ...live,
          saved_at: new Date().toISOString()
        });

        versions = versions.slice(0, 10);

        live = {
          config: copy(config),
          revision: Number(live.revision) + 1
        };

      }

      dirty = false;

      previous = [];

      status.textContent = publish
        ? "✓ Design publié avec succès. Actualisez votre site."
        : "✓ Brouillon enregistré.";

      renderPanel();

    } catch (error) {

      status.textContent =
        error.message || "Erreur d’enregistrement.";

    } finally {

      busy = false;

      studio.querySelectorAll(
        "button,input,textarea,select"
      ).forEach(n => n.disabled = false);

    }
  }

  /* FORM CONTROLS */

  function control(
    container,
    object,
    key,
    title,
    type = "text",
    initial = "",
    options = []
  ) {

    const label = element("label", "", title);

    const input = element(
      type === "select"
        ? "select"
        : type === "textarea"
          ? "textarea"
          : "input"
    );

    if (type === "select") {

      for (const [value, name] of options) {

        input.append(new Option(name, value));

      }

    } else if (type !== "textarea") {

      input.type = type;

    }

    if (type === "checkbox") {

      input.checked = object[key] ?? initial;

      label.prepend(input);

    } else {

      input.value = object[key] ?? initial;

      label.append(input);

    }

    if (type === "range" || type === "number") {

      input.min = options[0];
      input.max = options[1];
      input.value = object[key] ?? initial;

    }

    if (type === "text") input.maxLength = 250;

    if (type === "textarea") input.maxLength = 1500;

    input.addEventListener("input", () => {

      change(() => {

        object[key] = type === "checkbox"
          ? input.checked
          : input.value;

      });

    });

    container.append(label);

    return input;
  }

  function help(text) {

    panel.append(
      element("p", "gs-help", text)
    );
  }

  function folder(title) {

    const details = element("details");

    details.append(
      element("summary", "", title)
    );

    panel.append(details);

    return details;
  }

  function showPageSelector() {

    const select = element("select");

    select.append(
      new Option("Page d’accueil", "home"),
      new Option("Espace membre", "member")
    );

    select.value = page;

    select.onchange = () => {

      page = select.value;

      loadPreview();
      renderPanel();

    };

    panel.append(select);
  }

  /* APPEARANCE */

  function appearance(local) {
    config.home ||= {};
    const p=config.home;
     control(
  panel,
  p,
  "themeMode",
  "Mode d’activation",
  "select",
  "auto",
  [
    ["manual", "Manuel — Thème sélectionné"],
    ["auto", "Automatique — Calendrier saisonnier"]
  ]
);
    help("Un seul thème pour tout le site. Chaque page conserve ses propres plis de soie. Le sélecteur ci-dessous change uniquement l’aperçu.");

    showPageSelector();

    const grid = element("div", "gs-themes");

    for (const [id, theme] of Object.entries(
      themes
    )) {

      const choice = button(

        theme.name,

        () => change(() => {

     p.theme = id;
p.themeMode = "manual"; 

          delete p.bg;
          delete p.accent;

        }, true),

        (p.theme || "original") === id
          ? "selected"
          : ""
      );

      const sample = element(
        "span",
        "gs-sample",
        theme.symbol
      );

      sample.style.backgroundColor=theme.bg;
      sample.style.color=theme.gold;
      sample.style.backgroundImage='url("./gcog-motifs.png")';
      sample.style.backgroundSize="204% 308%";
      sample.style.backgroundPosition="99% 99.35%";
      sample.style.backgroundBlendMode=id==="newyear"?"normal":"multiply";
      choice.prepend(sample);

      grid.append(choice);

    }

    panel.append(grid);
    const engine=window.gcogFabricStudio;
    if(engine){
      const gallery=element("details");
      gallery.append(element("summary","","Aperçu des 20 fonds de soie"));
      const list=element("div","gs-themes");
      const names={index:"Accueil",membre:"Espace membre",dimanche:"Dimanche",chants:"Chants",calendrier:"Calendrier",galerie:"Galerie",equipe:"Équipe",anniversaires:"Anniversaires",communaute:"Communauté",documents:"Documents",inspiration:"Inspiration",croissance:"Croissance",priere:"Prière",annonces:"Annonces",profil:"Profil",connexion:"Connexion",histoire:"Histoire",ministere:"Ministère",presences:"Présences",admin:"Administration"};
      for(const [slug,label] of Object.entries(names)){
        const r=engine.sample(slug,config);
        const item=element("div");
        const box=element("div");
        box.style.cssText="isolation:isolate;overflow:hidden;border-radius:9px;height:72px;background:"+r.bg;
        const img=element("div");
        Object.assign(img.style,{height:"100%",backgroundImage:'url("./'+r.art+'")',backgroundSize:r.size,backgroundPosition:r.pos,backgroundRepeat:"no-repeat",transform:r.transform,opacity:r.opacity,mixBlendMode:r.mode,filter:r.mode==="normal"?"none":r.mode==="multiply"?"grayscale(1)":"grayscale(1) brightness(.64) contrast(1.9)"});
        box.append(img);item.append(box,element("small","",label));list.append(item);
      }
      gallery.append(list);panel.append(gallery);
    }

    const theme =
      themes[p.theme] || themes.original;

    control(
      panel, p, "bg",
      "Couleur de fond",
      "color",
      theme.bg || "#103b40"
    );

    control(
      panel, p, "accent",
      "Couleur d’accent",
      "color",
      theme.gold || "#e7c47b"
    );

    control(
      panel, local, "font",
      "Police d’écriture",
      "select", "",
      [
        ["", "Originale"],
        ["1", "Georgia"],
        ["2", "Arial"],
        ["3", "Verdana"],
        ["4", "Times New Roman"]
      ]
    );

    control(
      panel, local, "light",
      "Luminosité des photos",
      "range", 100, [40, 150]
    );



    control(
      panel, local, "strength",
      "Intensité du filtre",
      "range", 40, [0, 100]
    );



  }

  /* SEASONAL THEMES */

  function seasonalThemes() {

    help(
      "Les thèmes s’activent automatiquement " +
      "selon les dates choisies, heure de New York."
    );

    help(
      "En cas de chevauchement, le premier thème " +
      "actif est prioritaire."
    );

    config.seasons ||= [];

    const list = config.seasons;

    list.forEach((season, index) => {

      const group = folder(
        (themes[season.theme]?.name || "Thème") +
        " · " + season.from
      );

      control(
        group,
        season,
        "theme",
        "Thème",
        "select",
        "christmas",
        Object.entries(themes)
          .filter(([id]) => id !== "original")
          .map(([id, item]) => [id, item.name])
      );

      control(
        group, season, "from",
        "Date de début", "date"
      );

      control(
        group, season, "until",
        "Date de fin", "date"
      );

      group.append(
        button("Supprimer", () => {

          change(() => {

            list.splice(index, 1);

          }, true);

        })
      );

    });

    panel.append(
      button("+ Ajouter une période", () => {

        change(() => {

          list.push({
            theme: "christmas",
            from: today(),
            until: today()
          });

        }, true);

      }, "selected")
    );
  }

  /* HOMEPAGE AND MEMBER SETTINGS */

  function pageSettings(p) {

    if (page === "member") {

      help(
        "Utilisez {nom} pour afficher le prénom. " +
        "Les modèles publiés sont publics. " +
        "N’ajoutez aucune information confidentielle."
      );

      control(
        panel, p, "greet",
        "Message de bienvenue · FR",
        "textarea"
      );

      control(
        panel, p, "greetEn",
        "Message de bienvenue · EN",
        "textarea"
      );

      control(
        panel, p, "verse",
        "Carte du verset",
        "select", "",
        [
          ["", "Originale"],
          ["gold", "Émeraude et or"],
          ["pearl", "Perle et ivoire"]
        ]
      );

    }

    control(
      panel, p, "banner",
      "Bannière française",
      "textarea"
    );

    control(
      panel, p, "bannerEn",
      "Bannière anglaise",
      "textarea"
    );

    control(
      panel, p, "start",
      "Afficher à partir du", "date"
    );

    control(
      panel, p, "end",
      "Afficher jusqu’au", "date"
    );

    control(
      panel, p, "target",
      "Compte à rebours", "date"
    );

    if (page === "home") {

      control(
        panel, p, "party",
        "Carte anniversaire",
        "select", "",
        [
          ["", "Originale"],
          ["gold", "Champagne et or"],
          ["green", "Émeraude et or"]
        ]
      );

    }

    panel.append(
      button(
        "Gérer les photos",
        () => openPhotos(
          page === "home"
            ? "index.html"
            : "membre.html"
        ),
        "selected"
      )
    );

  }

  /* MENUS */

  function menuSettings(p) {

    showPageSelector();

    const items = previewDoc
      ? menuItems(previewDoc, page)
      : [];

    if (!items.length) {

      help("Aucun menu compatible détecté.");

    }

    p.menu ||= {};

    items.forEach((item, index) => {

      const original = originals.get(item);

      const title =
        original?.text?.trim() ||
        item.textContent.trim().slice(0, 40);

      const group = folder(title);

      p.menu[index] ||= {};

      const data = p.menu[index];

      control(group, data, "fr", "Nom français");

      control(group, data, "en", "Nom anglais");

      control(
        group, data, "order",
        "Position", "number", index, [0, 99]
      );

      control(
        group, data, "hide",
        "Masquer", "checkbox", false
      );

    });

    p.links ||= [];

    p.links.forEach((link, index) => {

      const group = folder(
        link.name || "Nouveau lien"
      );

      control(group, link, "name", "Nom");

      control(
        group, link, "url",
        "Adresse HTTPS", "url"
      );

      control(
        group, link, "order",
        "Position", "number", 90, [0, 99]
      );

      group.append(
        button("Retirer", () => {

          change(() => {

            p.links.splice(index, 1);

          }, true);

        })
      );

    });

    panel.append(
      button("+ Ajouter un lien", () => {

        change(() => {

          p.links.push({
            name: "",
            url: "",
            order: 90
          });

        }, true);

      })
    );

    help(
      "Masquer un menu ne bloque pas " +
      "l’accès direct à sa page."
    );

  }

  /* EDIT HOMEPAGE TEXT */

  function editHomeText() {

    if (!homeContent) {

      help("Les textes sont indisponibles.");

      return;
    }

    help(
      "Les textes utilisent leur propre bouton " +
      "de publication."
    );

    const values = {};

    for (const lang of ["fr", "en"]) {

      const group = folder(
        lang === "fr" ? "Français" : "English"
      );

      for (const [key, title, max] of textFields) {

        const column = key + "_" + lang;

        const label = element(
          "label", "", title
        );

        const input = element(
          max > 150 ? "textarea" : "input"
        );

        input.value = homeContent[column] || "";

        input.maxLength = max;

        values[column] = input;

        input.oninput = () => {

          if (!previewDoc || page !== "home") {
            return;
          }

          const row = { ...homeContent };

          for (const [name, field] of Object.entries(
            values
          )) {
            row[name] = field.value;
          }

          applyHome(previewDoc, row);

        };

        label.append(input);
        group.append(label);

      }

    }

    panel.append(
      button("Publier les textes", async () => {

        if (busy) return;

        const changes = {};

        for (const [name, input] of Object.entries(
          values
        )) {

          const value = input.value.trim();

          if (!value || value.length > input.maxLength) {

            status.textContent =
              "Vérifiez tous les textes.";

            return;
          }

          changes[name] = value;

        }

        if (!confirm("Publier les textes ?")) return;

        busy = true;

        try {

          const result = await client
            .from(HOME_TABLE)
            .update({
              ...changes,
              revision:
                Number(homeContent.revision) + 1
            })
            .eq("id", 1)
            .eq("revision", homeContent.revision)
            .select("*")
            .single();

          if (result.error) throw result.error;

          homeContent = result.data;

          if (previewDoc) {

            applyHome(previewDoc, homeContent);

          }

          status.textContent =
            "✓ Textes publiés avec succès.";

        } catch (error) {

          status.textContent = error.message;

        } finally {

          busy = false;

        }

      }, "selected")
    );
  }

  /* HISTORY */

  function historySettings() {

    help(
      "Choisissez une version pour la prévisualiser. " +
      "Cliquez ensuite sur Publier pour la restaurer."
    );

    function restore(label, value) {

      const row = element("div", "gs-row");

      row.append(
        button(label, () => {

          change(() => {

            config = copy(value);

          }, true);

        })
      );

      panel.append(row);
    }

    restore("Version publiée", live.config);

    restore("Dernier brouillon", draft.config);

    restore("Design original", {});

    versions.forEach(version => {

      restore(
        "Version " +
        version.revision +
        " · " +
        new Date(
          version.saved_at
        ).toLocaleDateString("fr-FR"),

        version.config
      );

    });
  }

  /* QUICK ACCESS */

  function quickAccess() {

    const pages = [

      ["Notre histoire", "histoire.html"],
      ["Notre ministère", "ministere.html"],
      ["Administration", "admin.html"],
      ["Organisation du dimanche", "dimanche.html"],
      ["Annonces", "annonces.html"],
      ["Galerie", "galerie.html"],
      ["Calendrier", "calendrier.html"],
      ["Documents", "documents.html"],
      ["Chants", "chants.html"],
      ["Communauté", "communaute.html"],
      ["Inspiration", "inspiration.html"]

    ];

    for (const [name, url] of pages) {

      const link = element(
        "a",
        "gs-link",
        name
      );

      link.href = "./" + url;

      link.target = "_blank";

      link.rel = "noopener";

      panel.append(link);

    }

  }

  /* RENDER STUDIO */

  function renderPanel() {

    const sections = [

      "Apparence",
      "Thèmes saisonniers",
      "Page d’accueil",
      "Menus",
      "Espace membre",
      "Textes de l’accueil",
      "Historique",
      "Accès rapide"

    ];

    sidebar.replaceChildren();

    const logo = element("img");

    logo.src = "logo.png";
    logo.alt = "Worship Team of GCOG";

    sidebar.append(logo);

    sections.forEach((name, index) => {

      sidebar.append(
        button(name, () => {

          if (busy) return;

          tab = index;

          const nextPage =
            index === 2 || index === 5
              ? "home"
              : index === 4
                ? "member"
                : page;

          if (nextPage !== page) {

            page = nextPage;
            loadPreview();

          }

          renderPanel();

        }, tab === index ? "selected" : "")
      );

    });

    panel.replaceChildren(
      element("h3", "", sections[tab])
    );

    config[page] ||= {};

    const p = config[page];

    if (tab === 0) appearance(p);

    if (tab === 1) seasonalThemes();

    if (tab === 2) pageSettings(p);

    if (tab === 3) menuSettings(p);

    if (tab === 4) pageSettings(p);

    if (tab === 5) editHomeText();

    if (tab === 6) historySettings();

    if (tab === 7) quickAccess();

  }

  /* OPEN STUDIO */

  async function openStudio() {

    if (busy || studio?.open) return;

    busy = true;

    try {

      if (!await authorized()) {

        throw Error("Accès administrateur requis.");

      }

      await readDesign();

      try {

        await readHome();

      } catch (error) {

        console.warn(error);

      }

      dirty = false;
      previous = [];
      page = "home";
      tab = 0;
      mobile = false;
      previewDoc = null;

      studio = element("dialog");

      studio.id = "gcogStudio";

      studio.setAttribute(
        "aria-label",
        "Studio de personnalisation"
      );

      const header = element(
        "div",
        "gs-header"
      );

      function closeStudio() {

        if (busy) return;

        if (
          dirty &&
          !confirm(
            "Fermer sans enregistrer les modifications ?"
          )
        ) return;

        studio.close();

      }

      header.append(

        element(
          "h2",
          "",
          "Studio de personnalisation"
        ),

        button("↶ Annuler", undoChange),

        button(
          "Brouillon",
          () => saveDesign(false)
        ),

        button(
          "Publier",
          () => saveDesign(true),
          "selected"
        ),

        button("Fermer", closeStudio)

      );

      status = element(
        "p",
        "gs-status",
        "Aperçu du site · Modifications privées avant publication"
      );

      status.setAttribute("role", "status");

      const layout = element(
        "div",
        "gs-layout"
      );

      sidebar = element(
        "div",
        "gs-side"
      );

      panel = element(
        "div",
        "gs-panel"
      );

      const view = element(
        "div",
        "gs-preview"
      );

      const toolbar = element(
        "div",
        "gs-row"
      );

      const desktopButton = button(
        "Ordinateur",
        () => {

          mobile = false;

          desktopButton.classList.add("selected");

          mobileButton.classList.remove("selected");

          resizePreview();

        },
        "selected"
      );

      const mobileButton = button(
        "Mobile",
        () => {

          mobile = true;

          mobileButton.classList.add("selected");

          desktopButton.classList.remove("selected");

          resizePreview();

        }
      );

      toolbar.append(

        element(
          "strong",
          "",
          "Aperçu en direct"
        ),

        desktopButton,

        mobileButton

      );

      const frame = element(
        "div",
        "gs-frame"
      );

      preview = element("iframe");

      preview.title = "Aperçu du site";

      preview.setAttribute(
        "sandbox",
        "allow-same-origin"
      );

      frame.append(preview);

      view.append(toolbar, frame);

      layout.append(sidebar, panel, view);

      studio.append(header, status, layout);

      document.body.append(studio);

      studio.showModal();

      studio.addEventListener("cancel", event => {

        event.preventDefault();

        closeStudio();

      });

      const observer = new ResizeObserver(
        resizePreview
      );

      observer.observe(view);

      studio.addEventListener("close", () => {

        observer.disconnect();

        previewVersion++;

        dirty = false;

        studio.remove();

        previewDoc = null;

      });

      renderPanel();

      loadPreview();

    } catch (error) {

      alert(
        error.message ||
        "Impossible d’ouvrir le studio."
      );

    } finally {

      busy = false;

    }
  }

  /* INITIALIZATION */

  async function init() {

    client = await connect();

    installStyles();

    if (home) {

      try {

        await readHome();

        applyHome(document, homeContent);

        new MutationObserver(() => {

          applyHome(document, homeContent);

        }).observe(
          document.documentElement,
          {
            attributes: true,
            attributeFilter: ["lang"]
          }
        );

      } catch (error) {

        console.warn(
          "Homepage content:",
          error.message
        );

      }
    }

    await loadPublishedDesign();

    if (window.parent !== window) return;

    if (home || member) {

      autoOpenPhotos();

    }

    if (!member && !admin) return;

    if (!await authorized()) return;

    if (
      document.getElementById("gcog-site-launch")
    ) return;

    const launch = button(
      "⚙ Gestion du site",
      openStudio
    );

    launch.id = "gcog-site-launch";

    const area = document.getElementById(
      "adminArea"
    );

    if (area) {

      area.append(launch);

    } else {

      launch.classList.add("fixed");

      document.body.append(launch);

    }

    client.auth.onAuthStateChange(event => {

      if (event === "SIGNED_OUT") {

        dirty = false;

        if (studio?.open) studio.close();

        launch.remove();

      }
    });

    window.addEventListener(
      "beforeunload",
      event => {

        if (dirty || busy) {

          event.preventDefault();

          event.returnValue = "";

        }
      }
    );

  }

  init().catch(error => {

    console.error(
      "GCOG Studio:",
      error.message || error
    );

  });

})();
/* =========================================
   GCOG — COMPLETE THEME COLOR CORRECTION
========================================= */

;(() => {

  if (window.gcogColorFix) return;

  window.gcogColorFix = true;

  const watched = new WeakSet();

  function watch(doc) {

    if (!doc?.head || watched.has(doc)) return;

    watched.add(doc);

    const fix = doc.createElement("style");

    fix.id = "gcog-color-fix";

    doc.head.append(fix);

    function update() {

      const source = doc.querySelector(
        "style#gcogCustomDesign,style#gcog-design-css"
      );

      const match = source?.textContent.match(
        /(main|#memberPage)\s*\{\s*background-color\s*:\s*(#[0-9a-f]{6})\s*!important/i
      );

      if (!match) {

        fix.textContent = "";

        return;
      }

      const [, root, c] = match;

      const dark = "#" + c.slice(1)
        .match(/../g)
        .map(v =>
          Math.round(parseInt(v, 16) * 0.45)
            .toString(16)
            .padStart(2, "0")
        )
        .join("");

      fix.textContent = `

        html:root,
        html body {
          --teal: ${c} !important;
          --dark: ${dark} !important;
        }

        html body {
          background: ${dark} !important;
        }

        html body ${root} {

          background: linear-gradient(
            145deg,
            ${dark},
            ${c} 45%,
            ${dark}
          ) !important;

        }

        /* ANIMATED BACKGROUND */

        html body #gcogAurora {

          background: linear-gradient(
            125deg,
            ${dark},
            ${c},
            ${dark}
          ) !important;

        }

        html body #gcogAurora .gcog-aurora-light {

          background: radial-gradient(
            ellipse,
            ${c},
            transparent 70%
          ) !important;

        }

        /* HOME SLIDESHOW */

        html body main
        .photo-container.gcog-managed::after {

          background: linear-gradient(
            90deg,
            ${dark}66,
            transparent 72%
          ) !important;

        }

        /* HOMEPAGE CARDS */

        html body main .quick-card,
        html body main .verse-card {

          background: linear-gradient(
            135deg,
            ${c}cc,
            ${dark}dd
          ) !important;

        }

        html body main .about::after {

          background: linear-gradient(
            ${dark}88,
            ${c}33
          ) !important;

        }

        /* MEMBER SPACE */

        html body #memberPage .hero {

          background-color: ${c} !important;

        }

        html body #memberPage .hero .overlay {

          background:

            linear-gradient(
              90deg,
              ${dark}ed,
              ${c}99 40%,
              transparent 90%
            ),

            linear-gradient(
              0deg,
              ${dark},
              transparent 40%
            )

          !important;

        }

        html body #memberPage .dashboard {

          background:

            linear-gradient(
              ${dark},
              ${c}dd,
              ${dark}bb
            ),

            url("worship-bottom.jpg")
            center bottom / cover no-repeat

          !important;

        }

        /* TEXT VISIBILITY */

        html body ${root} .hero-content {

          text-shadow:
            0 2px 7px #0009;

        }

        /* MOBILE */

        @media(max-width:850px) {

          html body #memberPage .hero .overlay,

          html body main
          .photo-container.gcog-managed::after {

            background: linear-gradient(
              0deg,
              ${dark}ea,
              ${c}66 55%,
              transparent
            ) !important;

          }

        }

      `;
    }

    new MutationObserver(changes => {

      if (
        changes.some(m =>
          m.target !== fix &&
          !fix.contains(m.target)
        )
      ) {
        update();
      }

    }).observe(doc.head, {

      childList: true,
      subtree: true,
      characterData: true

    });

    update();

  }

  watch(document);

  document.addEventListener("load", e => {

    const frame = e.target;

    if (
      frame.matches?.(
        "#gcogStudio iframe,#gsStudio iframe"
      )
    ) {

      watch(frame.contentDocument);

    }

  }, true);

})();
