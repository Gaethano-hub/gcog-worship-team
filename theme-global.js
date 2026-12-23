;(() => {
  if (window.gcogSeasonEngine) return;

  window.gcogSeasonEngine = true;
  window.gcogColorFix = true;

  const themes = {
    newyear: [
      "f5e9d5",
      "fff8ea",
      "66122b",
      "103d32",
      "Bodoni Moda"
    ],

    christmas: [
      "d1e3d7",
      "f6fcf7",
      "104333",
      "efd399",
      "Playfair Display"
    ],

    easter: [
      "e5dcef",
      "f5effc",
      "49315d",
      "fff4dd",
      "Lora"
    ],

    love: [
      "f7d7dd",
      "fff0ed",
      "731834",
      "3d231f",
      "Fraunces"
    ],

    thanksgiving: [
      "fae4ce",
      "fff8ed",
      "8e3019",
      "424b22",
      "Merriweather"
    ],

    birthday: [
      "f7e7dc",
      "fffdf7",
      "803931",
      "43213e",
      "Raleway"
    ]
  };

  themes.thanks = themes.thanksgiving;

  const today = () =>
    new Intl.DateTimeFormat("sv-SE", {
      timeZone: "America/New_York"
    }).format(new Date());

  function choose(config = {}) {
    const day = today();

    const match =
      Array.isArray(config.seasons) &&
      config.seasons.find(
        season =>
          season?.from <= day &&
          day <= season.until
      );

    return match
      ? { theme: match.theme }
      : config.home || {};
  }

  function paint(doc, config) {
    const options = choose(config);

    const id = options.theme || "original";

    const row =
      Object.hasOwn(themes, id) && themes[id];

    let style =
      doc.getElementById("gcogSeasonCSS");

    if (!style) {
      style = doc.createElement("style");
      style.id = "gcogSeasonCSS";
      doc.head.append(style);
    }

    // Restore the original website design.

    if (!row) {
      style.textContent = "";
      return;
    }

    const [
      base,
      paper,
      accent,
      band,
      font
    ] = row;

    const hex = (value, fallback) =>
      /^#[0-9a-f]{6}$/i.test(value)
        ? value
        : "#" + fallback;

    const bg = hex(options.bg, base);
    const a = hex(options.accent, accent);
    const bar = "#" + band;
    const panel = "#" + paper;

    const ink =
      ["christmas", "easter"].includes(id)
        ? "#30231e"
        : "#fffaf2";

    const home = !!doc.querySelector(
      "main .photo-container"
    );

    // Load the seasonal font.

    const linkId = "gcogFont-" + band;

    if (!doc.getElementById(linkId)) {
      const link = doc.createElement("link");

      link.id = linkId;
      link.rel = "stylesheet";

      link.href =
        "https://fonts.googleapis.com/css2?family=" +
        font.replaceAll(" ", "+") +
        ":ital,wght@0,700;1,400&display=swap";

      doc.head.append(link);
    }

    style.textContent = `

      /* ===================================
         HEADER AND FOOTER
      =================================== */

      html body :is(
        header,
        footer,
        #cinematicNav
      ) {
        background: ${bar} !important;
        color: ${ink} !important;
        border-color: #c9ab74 !important;
      }

      html body header {
        border-bottom: 2px solid #c9ab74 !important;
        box-shadow: 0 3px 16px #00000018;
      }

      html body footer {
        border-top: 2px solid #c9ab74 !important;
        font-weight: 600 !important;
      }

      html body :is(
        header,
        footer,
        #cinematicNav
      ) :is(
        a,
        button,
        span,
        small,
        p,
        h1,
        h2,
        h3,
        strong,
        svg,
        .brand-name,
        .brand
      ) {
        color: ${ink} !important;
        opacity: 1 !important;
        text-shadow: none !important;
      }

      html body header :is(
        .login,
        .back-button,
        .active,
        #logoutButton
      ) {
        background: transparent !important;
        border-color: ${ink} !important;
      }

      html body header #navigation {
        background: ${bar} !important;
      }

      html body header nav a {
        font-weight: 600 !important;
      }

      html body header nav a:hover {
        text-decoration: underline;
        text-underline-offset: 6px;
      }

      /* ===================================
         SEASONAL TYPOGRAPHY
      =================================== */

      html body :is(
        .brand-name,
        .brand-name small,
        h1,
        h2,
        h3,
        .gcog-birthday-name,
        blockquote
      ) {
        font-family:
          "${font}",
          Georgia,
          serif !important;
      }

      html body .brand-name {
        font-size: clamp(16px,1.6vw,21px);
      }

      /* ===================================
         PRESERVE ORIGINAL PAGE PATTERNS
      =================================== */

      html body .gcog-theme-layer {
        display: none !important;
      }

      html body #gcogAurora {
        background:
          linear-gradient(
            145deg,
            ${a},
            #170f19
          ) !important;
      }

      #gcogAurora::after {
        content: "";
        position: absolute;
        inset: 0;
        pointer-events: none;
        background: ${a};
        mix-blend-mode: color;
      }

      html body #memberPage .hero .overlay {
        background:
          linear-gradient(
            90deg,
            ${a}cc,
            transparent
          ) !important;
      }

      /* ===================================
         GENERAL COLORS
      =================================== */

      html body :is(
        #musicPage,
        main:has(.photo-container)
      ) {
        --gold: ${a};
        --light-gold: ${a};
        --white: #32232a;
        --ivory: #32232a;
        --muted: #49353b;
        --teal: ${a};
        --dark: ${bg};

        color: #32232a;
      }

      /* ===================================
         CHANTS AND RESOURCES
      =================================== */

      html body #musicPage main {
        background:
          linear-gradient(
            ${bg}ee,
            ${panel}e6
          ) !important;
      }

      html body #musicPage main::before {
        opacity: .06;
      }

      html body #musicPage :is(
        .glass,
        input,
        select,
        .tab
      ):not(.active) {
        background: ${panel} !important;
        color: #32232a !important;
      }

      html body #musicPage :is(
        .tab.active,
        .tab.active *
      ) {
        color: white !important;
      }

      html body #musicPage .tab.active {
        background: ${a} !important;
      }

      #musicPage input::placeholder {
        color: #59454b !important;
      }

      #musicPage :is(
        .verse p,
        .page-heading h1,
        .section-title
      ) {
        color: ${a} !important;
      }

    `;

   if (doc.getElementById("memberPage")) {

  const m = "html body #memberPage";

  style.textContent += `

    /* MEMBER PORTAL */

    ${m} {
      background: ${bg} !important;

      --tile: color-mix(
        in srgb,
        ${a} 80%,
        #100e14
      );
    }

    /* HEADER AND FOOTER */

    ${m} :is(header,footer,#cinematicNav) {
      background: ${bar} !important;
      color: ${ink} !important;
      border-color: #c9ab74 !important;
    }

    ${m} :is(header,footer,#cinematicNav)
    :is(
      .brand h2,
      .brand span,
      a,
      button,
      svg,
      small,
      p
    ) {
      color: ${ink} !important;
      border-color: ${ink} !important;
    }

    ${m} header :is(button,a) {
      background: transparent !important;
    }

    ${m} header button[aria-pressed="true"],
    ${m} #cinematicNav a[aria-current="page"] {
      background: ${ink}18 !important;
      box-shadow: inset 0 -2px ${ink};
    }

    /* MEMBER SLIDESHOW */

    ${m} .hero {
      background: var(--tile) !important;
    }

    ${m} .hero .overlay {
      background:
        linear-gradient(
          105deg,
          ${a}ed,
          #120d1670
        ) !important;
    }

    ${m} .hero-content :where(
      h1,
      #memberName,
      .subtitle,
      .eyebrow,
      .verse,
      .reference,
      .date,
      #dailyReflection,
      #dailyInspirationLink
    ) {
      color: #fffaf2 !important;
      text-shadow: 0 1px 5px #0009;
    }

    ${m} .hero .gold-line {
      background: #efd197 !important;
    }

    /* DASHBOARD BACKGROUND */

    ${m} .dashboard {
      background:
        linear-gradient(
          ${bg} 5%,
          ${panel}ee 75%,
          ${bg}cc
        ),
        url("./worship-bottom.jpg")
        center bottom / cover !important;
    }

    ${m} .section-heading
    :is(h2,p,.eyebrow) {
      color: ${a} !important;
      text-shadow: none !important;
    }

    /* DAILY BIBLE VERSE */

    ${m} .hero-content
    .cinematic-inspiration {
      background:
        linear-gradient(
          135deg,
          ${panel},
          ${bg}
        ) !important;

      border-color: #c9ab74 !important;
    }

    ${m} .hero-content
    .cinematic-inspiration
    :is(
      div,
      p,
      a,
      span,
      #dailyVerse,
      #dailyInspirationLink,
      #verseReference,
      #dailyReflection
    ) {
      color: ${a} !important;
      text-shadow: none !important;
    }

    /* PREMIUM MEMBER CARDS */

    ${m} :is(.menu-item,.sunday-preview) {
      background:
        linear-gradient(
          145deg,
          ${a},
          var(--tile)
        ) !important;

      color: #fffaf2 !important;

      border:
        1px solid #cbaa67 !important;

      box-shadow:
        0 6px 16px #160e1826 !important;
    }

    ${m} .menu-item {
      border-radius: 18px;
      text-align: center;
      padding: 20px 12px;
      min-width: 0;
    }

    /* GOLD CIRCULAR ICONS */

    ${m} .menu-item > svg {
      display: block;
      box-sizing: border-box;

      width: 56px;
      height: 56px;

      padding: 12px;
      margin: 0 auto 12px;

      border-radius: 50%;

      color: var(--tile) !important;

      background:
        linear-gradient(
          135deg,
          #fffbed,
          #efd197
        );

      filter: none;
    }

    /* CARD TITLES */

    ${m} .menu-item h3 {
      color: white !important;

      font-size: 19px;
      line-height: 1.25;
      overflow-wrap: anywhere;
    }

    ${m} .menu-item p,
    ${m} .sunday-preview :is(
      h3,
      .sunday-preview-date,
      .sunday-color-name,
      .sunday-color-english,
      .sunday-empty
    ) {
      color: #fffaf2 !important;
    }

    /* MOBILE APPLICATION */

    @media (max-width:800px) {

      ${m} .dashboard .menu {
        grid-template-columns:
          repeat(2,minmax(0,1fr));

        gap: 10px;
      }

      ${m} .menu-item {
        padding: 15px 8px;
      }

      ${m} .menu-item h3 {
        font-size: 16px;
      }

      ${m} .menu-item > svg {
        width: 48px;
        height: 48px;
        padding: 10px;
      }

      ${m} .hero .overlay {
        background:
          linear-gradient(
            #0002,
            ${a}99 270px,
            var(--tile) 420px
          ) !important;
      }

    }

  `;
}

if (!home) return;

    style.textContent += `

      /* ===================================
         HOMEPAGE BACKGROUND
      =================================== */

      html body main:has(.photo-container) {
        background:
          linear-gradient(
            ${a},
            ${bg} 670px,
            ${panel} 86%,
            ${bg}
          ) !important;
      }

      html body main .hero {
        background: transparent !important;
      }

      /* ===================================
         ORIGINAL FULL-WIDTH SLIDESHOW
      =================================== */

      html body main .photo-container {
        background: ${a} !important;
      }

      html body main .photo-container::after {
        content: "";
        display: block !important;
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 2;

        mask-image: none !important;
        -webkit-mask-image: none !important;

        background:
          radial-gradient(
            ellipse 40% 33% at 26% 45%,
            #160f13cc,
            transparent
          ),
          linear-gradient(
            transparent 41%,
            ${bg} 80%
          ) !important;
      }

      html body main .hero :is(
        .motto,
        .hero-description
      ) {
        color: white !important;
        text-shadow:
          0 1px 5px #000 !important;
      }

      html body main .hero .gold-button {
        background: ${panel} !important;
        color: ${a} !important;
      }

      /* ===================================
         CARDS AND PAGE SHORTCUTS
      =================================== */

      html body main :is(
        .quick-card,
        .panel,
        .verse-card,
        #gcogBirthday
      ) {
        background:
          linear-gradient(
            135deg,
            ${bg},
            ${panel},
            ${bg}
          ) !important;

        color: #32232a !important;

        border-color: ${a}66 !important;

        box-shadow:
          0 8px 28px ${a}22 !important;
      }

      html body main :is(
        .quick-card,
        .panel,
        .verse-card,
        #gcogBirthday,
        .about
      ) :is(
        h2,
        h3,
        p,
        blockquote,
        small,
        span,
        strong,
        a,
        .reference,
        .eyebrow,
        .card-link,
        .icon-box,
        .gcog-birthday-label,
        .gcog-birthday-date
      ) {
        color: ${a} !important;
        text-shadow: none !important;
      }

      html body main .quick-card h2 {
        font-size: 19px;
      }

      html body main .panel-heading h2 {
        font-size: 21px;
      }

      /* ===================================
         BIRTHDAY BANNER
      =================================== */

      html body main #gcogBirthday h2 {
        font-size:
          clamp(25px,4vw,44px);
      }

      html body main #gcogBirthday
      .gcog-birthday-unit {
        background: ${panel} !important;
        border-color: ${a}66 !important;
      }

      html body main #gcogBirthday
      .gcog-balloon:not(.ivory) {
        background:
          radial-gradient(
            ellipse at 30% 25%,
            #fff4cb,
            ${a} 60%,
            #24151c
          );
      }

      /* ===================================
         SCRIPTURE
      =================================== */

      html body main .verse-card small {
        background: ${a} !important;
        color: white !important;
      }

      /* ===================================
         WORSHIP SILHOUETTES
      =================================== */

      html body main .about {
        padding: 58px 8% 155px !important;
      }

      html body main .about p {
        margin: 0 auto !important;
        font-weight: 500;
      }

      html body main .about::before {
        background-image:
          linear-gradient(${a},${a}),
          linear-gradient(${a},${a}),
          url("./worship-bottom.jpg") !important;

        background-blend-mode:
          color,
          screen;

        -webkit-mask-image:
          linear-gradient(
            transparent 30%,
            #0001 46%,
            #0003 60%,
            #0008 80%,
            #000b
          ) !important;

        mask-image:
          linear-gradient(
            transparent 30%,
            #0001 46%,
            #0003 60%,
            #0008 80%,
            #000b
          ) !important;
      }

      html body main .about::after {
        background:
          radial-gradient(
            ellipse 55% 65% at 50% 36%,
            ${panel}cf,
            transparent
          ) !important;
      }

      /* ===================================
         MOBILE APPLICATION
      =================================== */

      @media(max-width:850px) {

        html body main
        .photo-container::after {
          background:
            linear-gradient(
              #0001,
              ${a}44 26%,
              ${a} 75%,
              ${bg} 99%
            ) !important;
        }

        html body main .gcog-balloon {
          opacity: .22 !important;
        }

        html body main .quick-card h2 {
          font-size: 16px;
        }

        html body main .about h2 {
          font-size: 29px;
        }

      }

    `;
  }

  // Connect to the existing design manager.

  window.gcogFabricStudio = {
    preview: paint,

    sample(slug, config) {
      const key = choose(config).theme;

      return {
        bg: Object.hasOwn(themes, key)
          ? "#" + themes[key][0]
          : "#103d43",

        art: "logo.png",
        size: "contain",
        pos: "center",
        opacity: 0.25,
        mode: "normal"
      };
    }
  };

  let config = {};
  let revision = -1;
  let day = today();

  // Retrieve the published theme from Supabase.

  async function load() {
    try {
      const response = await fetch(
        "https://abijugtncrypyuqueoxw.supabase.co/rest/v1/gcog_design?slot=eq.live&select=config,revision",
        {
          headers: {
            apikey:
              "sb_publishable_Soze6IRzsi5XNKH42uLnJA_sLRPx_wq"
          },

          cache: "no-store"
        }
      );

      if (!response.ok) {
        throw new Error(response.status);
      }

      const [row] = await response.json();

      if (!row || row.revision < revision) {
        return;
      }

      revision = row.revision;
      config = row.config || {};

      paint(document, config);

    } catch (error) {
      console.warn(
        "Thème indisponible",
        error
      );
    }
  }

  // Initialize.

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      load
    );
  } else {
    load();
  }

  // Refresh after closing the design manager.

  document.addEventListener(
    "close",
    event => {
      if (
        event.target.matches?.(
          "#gcogStudio,#gsStudio"
        )
      ) {
        load();
      }
    },
    true
  );

  // Refresh when returning to the website.

  window.addEventListener(
    "pageshow",
    event => {
      if (event.persisted) load();
    }
  );

  document.addEventListener(
    "visibilitychange",
    () => {
      if (!document.hidden) load();
    }
  );

  // Automatic seasonal changes.

  setInterval(() => {
    if (day !== today()) {
      day = today();
      paint(document, config);
    }
  }, 60000);

})();
/* ==========================================
   GCOG — PREMIUM HOMEPAGE CARDS
========================================== */

;(() => {

  if (document.getElementById("gcogShortcuts")) return;

  const style = document.createElement("style");

  style.id = "gcogShortcuts";

  const grid =
    "html body main :is(#gcogShortcuts, .content) .quick-links";

  const card = grid + " .quick-card";

  style.textContent = `

    /* CARD GRID */

    ${grid} {
      --tile: color-mix(
        in srgb,
        var(--teal, #103d43) 80%,
        #100e14
      );

      grid-template-columns:
        repeat(6, minmax(0, 1fr));

      gap: 14px;
    }

    /* LUXURY CARDS */

    ${card} {
      background: #103d43 !important;

      background:
        linear-gradient(
          150deg,
          color-mix(
            in srgb,
            var(--tile) 86%,
            white
          ),
          var(--tile) 60%,
          color-mix(
            in srgb,
            var(--tile) 76%,
            black
          )
        ) !important;

      border: 1px solid #cbaa67 !important;

      border-radius: 18px;

      box-shadow:
        0 7px 16px #160e1826,
        inset 0 1px #ffffff24 !important;

      flex-direction: column;
      align-items: center;

      padding: 20px 12px 16px;

      text-align: center;
      gap: 13px;

      grid-column: auto;

      transition:
        transform .3s ease,
        box-shadow .3s ease;
    }

    /* GOLD ICON CIRCLES */

    ${card} .icon-box {
      display: grid;
      place-items: center;

      width: 58px;
      height: 58px;

      border-radius: 50%;

      background:
        linear-gradient(
          135deg,
          #fffbed,
          #efd197
        );

      border: 1px solid #ffefc6;

      box-shadow:
        0 3px 10px #0003;

      color: var(--tile) !important;
    }

    ${card} .icon-box svg {
      width: 33px;
      height: 33px;
      stroke-width: 1.8;
    }

    /* TEXT ALIGNMENT */

    ${card} .card-text {
      display: flex;
      flex-direction: column;

      width: 100%;

      overflow-wrap: anywhere;
      text-wrap: balance;
    }

    /* CARD TITLES */

    ${card} .card-text h2 {
      color: #ffffff !important;

      font-size: 19px;
      line-height: 1.18;

      font-weight: 700;

      margin-bottom: 8px;
    }

    /* DESCRIPTIONS */

    ${card} .card-text p {
      color: #fff9ed !important;

      font-size: 12px;
      line-height: 1.45;

      margin-bottom: 14px;
    }

    /* GOLD LINKS */

    ${card} .card-link {
      margin-top: auto;

      padding-top: 11px;

      border-top:
        1px solid #f5d79855;

      color: #ffe3aa !important;

      font-size: 11px;
      font-weight: 700;
    }

    /* HOVER EFFECT */

    @media (hover: hover) {

      ${card}:hover {
        transform: translateY(-6px);

        border-color:
          #ffe3a1 !important;

        box-shadow:
          0 14px 28px #160e1838,
          inset 0 1px #ffffff30 !important;
      }

    }

    /* ACCESSIBILITY */

    ${card}:focus-visible {
      outline: 3px solid var(--tile);
      outline-offset: 4px;
    }

    /* TABLETS */

    @media (max-width: 1150px) {

      ${grid} {
        grid-template-columns:
          repeat(3, minmax(0, 1fr));
      }

    }

    /* MOBILE APPLICATION */

    @media (max-width: 650px) {

      ${grid} {
        grid-template-columns:
          repeat(2, minmax(0, 1fr));

        gap: 10px;
      }

      ${card} {
        padding: 15px 9px;
        gap: 10px;

        border-radius: 16px;
      }

      ${card} .card-text h2 {
        font-size: 17px;
      }

      ${card} .icon-box {
        width: 50px;
        height: 50px;
      }

      ${card} .icon-box svg {
        width: 28px;
        height: 28px;
      }

    }

    @media (prefers-reduced-motion: reduce) {

      ${card} {
        transition: none !important;
        transform: none !important;
      }

    }

  `;

  document.head.append(style);

})();
/* ==========================================
   GCOG — UNIFIED MEMBER EXPERIENCE
========================================== */

;(() => {

  const studio = window.gcogFabricStudio;

  if (!studio || studio.memberFinish) return;

  studio.memberFinish = true;

  function finish(doc) {

    const page = doc.getElementById("memberPage");

    if (!page) return;

    /* RESTORE ICONS IN ADMIN PREVIEW */

    if (
      doc !== document &&
      window.lucide?.createElement
    ) {

      page.querySelectorAll("i[data-lucide]")
        .forEach(icon => {

          const name =
            icon.dataset.lucide.replace(
              /(^|-)([a-z])/g,
              (_, dash, c) => c.toUpperCase()
            );

          const shape =
            window.lucide.icons?.[name];

          if (shape) {
            icon.replaceWith(
              window.lucide.createElement(shape)
            );
          }

        });

    }

    let css = doc.getElementById("memberFinish");

    if (!css) {

      css = doc.createElement("style");
      css.id = "memberFinish";

      doc.head.append(css);

    }

    const theme =
      doc.defaultView.getComputedStyle(page);

    if (!theme.getPropertyValue("--tile").trim()) {

      css.textContent = "";
      return;

    }

    const m = "html body #memberPage";

    css.textContent = `

      /* MATCH ACTIVE THEME */

      ${m} {
        --fade: ${theme.backgroundColor};
      }

      /* FULL WIDTH SLIDESHOW */

      ${m} .hero {
        padding-bottom: 85px;
        background: #161319 !important;
      }

      ${m} .hero .photo {
        background-size: cover !important;
        background-position: center top !important;
      }

      ${m} .hero .gcog-member-photo-container {
        mask-image: none !important;
        -webkit-mask-image: none !important;
      }

      ${m} .hero .gcog-managed-photo {
        filter:
          saturate(.85)
          contrast(.98) !important;
      }

      ${m} .hero .gcog-managed-photo.is-active {
        opacity: .92 !important;
      }

      /* SOFT PHOTOGRAPH BLENDING */

      ${m} .hero .overlay {

        background:

          linear-gradient(
            to top,
            var(--fade),
            transparent 85px
          ),

          linear-gradient(
            90deg,
            #100e18ed,
            #100e18ad 37%,
            #100e1812 85%
          ) !important;

      }

      ${m} .hero .hero-content {
        padding-bottom: 12px;
      }

      /* WELCOME AND SCRIPTURE */

      ${m} .hero .hero-content >
      :is(
        .eyebrow,
        .reference,
        .date,
        #memberName
      ),

      ${m} .hero .hero-content h1 #memberName {

        color: #ffe3aa !important;

        text-shadow:
          0 1px 5px #0009 !important;

      }

      ${m} .hero .hero-content >
      :is(h1,.verse,.subtitle) {

        color: #ffffff !important;

        text-shadow:
          0 1px 6px #000b !important;

      }

      ${m} .hero .verse {
        text-wrap: balance;
      }

      /* SEAMLESS DASHBOARD BACKGROUND */

      ${m} .dashboard#cinematicDashboard,
      ${m} .dashboard {

        background:

          linear-gradient(
            var(--fade),
            #fffaf2 65%,
            var(--fade) 78%,
            transparent
          ),

          linear-gradient(
            var(--tile),
            var(--tile)
          ),

          url("./worship-bottom.jpg")
          center bottom / 100% auto
          no-repeat !important;

        background-blend-mode:
          normal,
          color,
          normal !important;

      }

      /* MON ESPACE */

      ${m} .dashboard .section-heading
      :is(h2,p,.eyebrow) {

        color: var(--tile) !important;

      }

      /* PREMIUM CARDS */

      ${m} .dashboard .menu .menu-item {

        background:

          linear-gradient(
            150deg,

            color-mix(
              in srgb,
              var(--tile) 86%,
              white
            ),

            var(--tile) 60%,

            color-mix(
              in srgb,
              var(--tile) 76%,
              black
            )

          ) !important;

        box-shadow:

          0 7px 16px #160e1826,
          inset 0 1px #ffffff24 !important;

        border:
          1px solid #cbaa67 !important;

        text-align: center;

      }

      ${m} .menu-item::before {
        display: none;
      }

      /* CHAMPAGNE GOLD ICONS */

      ${m} .menu-item > svg {

        box-shadow:
          0 3px 10px #0003;

        border:
          1px solid #ffefc6;

      }

      ${m} .menu-item h3 {
        color: white !important;
      }

      ${m} .menu-item p {
        color: #fff9ed !important;
      }

      /* MOBILE APPLICATION */

      @media(max-width:800px) {

        ${m} .hero {
          padding-bottom: 60px;
        }

        ${m} .hero .overlay {

          background:

            linear-gradient(
              to top,
              var(--fade),
              transparent 58px
            ),

            linear-gradient(
              #100e1844,
              #100e18d9 255px,
              var(--tile) 420px
            ) !important;

        }

        ${m} .hero .hero-content {
          padding-top: 135px;
        }

        ${m} .hero
        .gcog-member-photo-container {

          mask-image:

            linear-gradient(
              black 55%,
              transparent
            ) !important;

          -webkit-mask-image:

            linear-gradient(
              black 55%,
              transparent
            ) !important;

        }

      }

    `;

  }

  /* CONNECT TO THE DESIGN MANAGER */

  const preview = studio.preview;

  studio.preview = function(doc, config) {

    preview(doc, config);

    finish(doc);

  };

  /* AUTOMATIC THEME SYNCHRONIZATION */

  function start() {

    if (!document.getElementById("memberPage")) {
      return;
    }

    const watch = new MutationObserver(() => {

      const sheet =
        document.getElementById("gcogSeasonCSS");

      if (!sheet) return;

      watch.disconnect();

      watch.observe(sheet, {
        childList: true
      });

      finish(document);

    });

    const sheet =
      document.getElementById("gcogSeasonCSS");

    watch.observe(sheet || document.head, {
      childList: true
    });

    finish(document);

  }

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      start
    );

  } else {

    start();

  }

})();
/* ==========================================
   GCOG — ELEGANT MEMBER EXPERIENCE
   Two-color palette & musical background
========================================== */

;(() => {

  const studio = window.gcogFabricStudio;

  if (!studio || studio.notesReady) return;

  studio.notesReady = true;

  function install(doc) {

    if (
      !doc.getElementById("memberPage") ||
      doc.getElementById("memberNotes")
    ) return;

    const style = doc.createElement("style");

    style.id = "memberNotes";

    const m =
      "html:has(#memberFinish:not(:empty)) body #memberPage";

    /* MUSICAL STAFF AND NOTES */

    const staff = `
      <svg xmlns="http://www.w3.org/2000/svg"
           viewBox="0 0 640 200">

        <defs>

          <path
            id="line"
            d="M0 88 C180 88 180 18 320 54 S500 88 640 88"
          />

          <g id="note">

            <ellipse
              rx="12"
              ry="8"
              transform="rotate(-22)"
            />

            <path
              d="M10 0V-47"
              stroke="black"
              stroke-width="4"
            />

          </g>

        </defs>

        <g stroke="black" fill="none">

          <use href="#line"/>
          <use href="#line" y="12"/>
          <use href="#line" y="24"/>
          <use href="#line" y="36"/>
          <use href="#line" y="48"/>

        </g>

        <use href="#note" x="51" y="112"/>

        <use href="#note" x="158" y="93"/>
        <use href="#note" x="198" y="75"/>

        <path d="M166 45l44-19v10l-44 19z"/>

        <use href="#note" x="307" y="67"/>

        <use href="#note" x="440" y="112"/>
        <use href="#note" x="480" y="100"/>

        <path d="M448 64l44-13v10l-44 13z"/>

        <use href="#note" x="583" y="125"/>

      </svg>
    `;

    const music =
      'url("data:image/svg+xml,' +
      encodeURIComponent(staff) +
      '")';

    style.textContent = `

      /* ===================================
         MATCHING HEADER AND FOOTER
      =================================== */

      ${m} :is(
        header,
        footer,
        #cinematicNav
      ) {

        background: var(--fade) !important;

        color: var(--tile) !important;

        border-color: var(--tile) !important;

      }

      ${m} :is(
        header,
        footer,
        #cinematicNav
      ) :is(
        .brand h2,
        .brand span,
        a,
        button,
        svg,
        p,
        small,
        strong
      ) {

        color: var(--tile) !important;

        border-color: currentColor !important;

      }

      ${m} #cinematicNav
      a[aria-current="page"] {

        background: transparent !important;

        box-shadow:
          inset 0 -2px var(--tile);

      }

      /* ===================================
         LIGHTER SLIDESHOW
      =================================== */

      ${m} .hero {

        background: var(--tile) !important;

      }

      ${m} .hero .gcog-theme-layer {

        display: none !important;

      }

      ${m} .hero .photo,
      ${m} .hero .gcog-managed-photo {

        filter: none !important;

        mask-image: none !important;

        -webkit-mask-image: none !important;

      }

      ${m} .hero .photo.active,
      ${m} .hero .gcog-managed-photo.is-active {

        opacity: 1 !important;

      }

      /* SUBTLE SHADING BEHIND THE TEXT */

      ${m} .hero .overlay {

        background:

          linear-gradient(
            to top,
            var(--fade),
            transparent 84px
          ),

          linear-gradient(
            90deg,
            #100d11b8,
            #100d117a 33%,
            transparent 72%
          ) !important;

      }

      /* ===================================
         WELCOME TEXT
      =================================== */

      ${m} .hero .hero-content >
      :is(
        .eyebrow,
        .reference,
        .date
      ),

      ${m} .hero h1 #memberName {

        color: white !important;

      }

      /* ===================================
         HARMONIOUS DASHBOARD
      =================================== */

      ${m} .dashboard#cinematicDashboard,
      ${m} .dashboard {

        isolation: isolate;

        background:

          linear-gradient(
            var(--fade),
            var(--fade) 72%,
            transparent
          ),

          linear-gradient(
            var(--tile),
            var(--tile)
          ),

          url("./worship-bottom.jpg")
          center bottom / 100% auto
          no-repeat !important;

        background-blend-mode:
          normal,
          color,
          normal !important;

      }

      /* ===================================
         FADED MUSICAL NOTES
      =================================== */

      ${m} .dashboard::before {

        content: "";

        position: absolute;

        inset: 0;

        z-index: -1;

        pointer-events: none;

        background:

          linear-gradient(
            90deg,
            transparent,
            var(--tile) 12%,
            transparent 45%,
            transparent 55%,
            var(--tile) 88%,
            transparent
          );

        opacity: .14;

        -webkit-mask:
          ${music}
          center top / 540px auto repeat;

        mask:
          ${music}
          center top / 540px auto repeat;

      }

      /* ===================================
         MATCHING ICON BACKGROUNDS
      =================================== */

      ${m} .menu-item > svg {

        background: var(--fade) !important;

        border-color: transparent !important;

      }

      /* ===================================
         MOBILE APPLICATION
      =================================== */

      @media(max-width:800px) {

        ${m} .hero .overlay {

          background:

            linear-gradient(
              to top,
              var(--fade),
              transparent 58px
            ),

            linear-gradient(
              transparent 60px,
              #100d1166 160px,
              var(--tile) 320px
            ) !important;

        }

        ${m} .dashboard::before {

          -webkit-mask-size: 340px auto;

          mask-size: 340px auto;

          opacity: .11;

        }

      }

    `;

    doc.head.append(style);

  }

  /* ADMIN PREVIEW SUPPORT */

  const render = studio.preview;

  studio.preview = (doc, config) => {

    render(doc, config);

    install(doc);

  };

  /* LIVE MEMBER PORTAL */

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      () => install(document)
    );

  } else {

    install(document);

  }

})();
/* ==========================================
   GCOG — SEAMLESS DESKTOP MEMBER HERO
========================================== */

;(() => {

  if (window.gcogDesktopHeroReady) return;

  window.gcogDesktopHeroReady = true;

  function install(doc) {

    if (!doc.getElementById("memberPage")) return;

    let style = doc.getElementById(
      "gcogDesktopHero"
    );

    if (!style) {

      style = doc.createElement("style");
      style.id = "gcogDesktopHero";

      doc.head.append(style);

    }

    const m =
      "html:has(#memberFinish:not(:empty)) body #memberPage#memberPage";

    style.textContent = `

      @media (min-width: 801px) {

        /* ONE UNIFIED HERO */

        ${m} .hero {

          --hero-tone: color-mix(
            in srgb,
            var(--tile) 78%,
            var(--fade) 22%
          );

          position: relative !important;
          isolation: isolate;

          display: flex !important;
          align-items: center !important;

          min-height: 640px !important;

          padding: 0 0 65px !important;

          overflow: hidden !important;

          background: var(--hero-tone) !important;

          border: none !important;
          box-shadow: none !important;

        }

        /* FULL-WIDTH SLIDESHOW */

        ${m} .hero .gcog-member-photo-container {

          position: absolute !important;

          inset: 0 !important;

          width: 100% !important;
          height: 100% !important;

          border-radius: 0 !important;

          background: transparent !important;

          -webkit-mask-image: none !important;
          mask-image: none !important;

          overflow: hidden !important;

          z-index: 0 !important;

        }

        ${m} .hero .photo,
        ${m} .hero .gcog-managed-photo {

          position: absolute !important;

          inset: 0 !important;

          width: 100% !important;
          height: 100% !important;

          background-size: cover !important;

          background-position:
            center 35% !important;

          background-repeat: no-repeat !important;

          object-fit: cover !important;
          object-position: center 35% !important;

          border-radius: 0 !important;

          filter:
            saturate(.88)
            contrast(.97)
            brightness(1.04) !important;

          -webkit-mask-image: linear-gradient(
            90deg,
            transparent 0%,
            transparent 8%,
            #0003 24%,
            #0009 42%,
            black 68%
          ) !important;

          mask-image: linear-gradient(
            90deg,
            transparent 0%,
            transparent 8%,
            #0003 24%,
            #0009 42%,
            black 68%
          ) !important;

          opacity: 0 !important;

          transition:
            opacity 2s ease-in-out !important;

        }

        ${m} .hero .photo.active,
        ${m} .hero .gcog-managed-photo.is-active {

          opacity: 1 !important;

        }

        /* SOFT SEASONAL COLOR OVERLAY */

        ${m} .hero .overlay {

          position: absolute !important;

          inset: 0 !important;

          background:

            linear-gradient(
              to top,
              var(--fade) 0%,
              color-mix(
                in srgb,
                var(--fade) 65%,
                transparent
              ) 5%,
              transparent 24%
            ),

            linear-gradient(
              90deg,
              var(--hero-tone) 0%,

              color-mix(
                in srgb,
                var(--hero-tone) 85%,
                transparent
              ) 23%,

              color-mix(
                in srgb,
                var(--hero-tone) 42%,
                transparent
              ) 48%,

              color-mix(
                in srgb,
                var(--hero-tone) 15%,
                transparent
              ) 75%,

              color-mix(
                in srgb,
                var(--hero-tone) 12%,
                transparent
              ) 100%
            ) !important;

          pointer-events: none !important;

          z-index: 1 !important;

        }

        /* WELCOME TEXT */

        ${m} .hero .hero-content {

          position: relative !important;

          z-index: 3 !important;

          width: 48% !important;

          max-width: 720px !important;

          padding: 55px 0 40px 7% !important;

          margin: 0 !important;

          background: transparent !important;

          border: none !important;

          box-shadow: none !important;

          text-align: left !important;

        }

        ${m} .hero .hero-content h1 {

          font-size:
            clamp(48px, 5vw, 78px) !important;

          line-height: 1.05 !important;

          font-weight: 500 !important;

          margin: 16px 0 20px !important;

          color: #fffaf2 !important;

          text-shadow:
            0 2px 12px #0003 !important;

        }

        ${m} .hero h1 #memberName {

          color: #fffaf2 !important;

          font-style: italic !important;

          text-shadow:
            0 2px 12px #0003 !important;

        }

        ${m} .hero .subtitle {

          max-width: 420px !important;

          font-size: 13px !important;

          line-height: 1.9 !important;

          color: #fffaf2 !important;

        }

        ${m} .hero .eyebrow {

          font-size: 10px !important;

          letter-spacing: 3px !important;

          color: #fff2d7 !important;

        }

        ${m} .hero .gold-line {

          width: 100px !important;

          height: 1px !important;

          margin: 25px 0 !important;

          background: linear-gradient(
            90deg,
            #efd399,
            transparent
          ) !important;

        }

        /* DAILY INSPIRATION */

        ${m} .hero .verse {

          font-size:
            clamp(24px, 2.4vw, 34px) !important;

          line-height: 1.35 !important;

          max-width: 450px !important;

        }

        /* KEEP THE HERO AND DASHBOARD CONNECTED */

        ${m} .dashboard {

          margin-top: 0 !important;

          border-top: none !important;

        }

      }

      /* ACCESSIBILITY */

      @media (min-width: 801px)
      and (prefers-reduced-motion: reduce) {

        ${m} .hero .photo,
        ${m} .hero .gcog-managed-photo {

          transition: none !important;

        }

      }

    `;

  }

  /* ADMIN THEME PREVIEW */

  const studio = window.gcogFabricStudio;

  if (studio) {

    const previousPreview = studio.preview;

    studio.preview = function(doc, config) {

      previousPreview(doc, config);

      install(doc);

    };

  }

  /* LIVE WEBSITE */

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      () => install(document)
    );

  } else {

    install(document);

  }

})();
