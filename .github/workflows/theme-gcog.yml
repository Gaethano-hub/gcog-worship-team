;(() => {
  if (window.gcogSilk) return;

  window.gcogSilk = true;
  window.gcogColorFix = true;

  const themes = {
    original: "064638 f3d693 ✦",
    aurora: "142449 e5ebff ✧",
    christmas: "630e27 f9daa0 ❄",
    easter: "ded2f3 493164 ❀",
    thanks: "542e20 f6c990 ❧",
    newyear: "f7eedf 720f27 ✦",
    love: "e1adba 621930 ♥",
    birthday: "492067 ffe2a8 ✶"
  };

  themes.thanksgiving = themes.thanks;

  const old = {
    "073f45": "aurora",
    "073d30": "christmas",
    "544573": "easter",
    "683d29": "thanks",
    "142447": "newyear",
    "673949": "love",
    "3b2c54": "birthday"
  };

  const date = () =>
    new Intl.DateTimeFormat("sv-SE", {
      timeZone: "America/New_York"
    }).format(new Date());

  const valid = x =>
    /^#[a-f0-9]{6}$/i.test(x);

  function bright(c) {
    const [r,g,b] = c
      .slice(1)
      .match(/../g)
      .map(x => parseInt(x,16));

    return .299*r + .587*g + .114*b > 150;
  }

  function select(c) {
    const day = date();
    const p = c.home || {};

    const s = c.seasons?.find(x =>
      x?.from <= day && day <= x.until
    );

    return s
      ? {
          ...p,
          theme: s.theme,
          bg: null,
          accent: null
        }
      : p;
  }

  function install(doc) {
    const win = doc.defaultView;

    const css = doc.createElement("style");
    const cv = doc.createElement("canvas");

    cv.id = "gcogSilk";

    cv.setAttribute("aria-hidden","true");

    doc.body.append(cv);
    doc.head.append(css);

    const ctx = cv.getContext("2d");

    const reduce = win.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    let timer;
    let p = {};

    function draw(options) {
      p = options;

      win.clearTimeout(timer);

      const key = Object.hasOwn(themes,p.theme)
        ? p.theme
        : "original";

      const [base,accent,symbol] =
        themes[key].split(" ");

      const bg = valid(p.bg)
        ? p.bg
        : "#" + base;

      const a = valid(p.accent)
        ? p.accent
        : "#" + accent;

      const light = bright(bg);

      const ink = light
        ? "#331823"
        : "#fffaf0";

      const title = bright(a) === light
        ? ink
        : a;

      const button = bright(a)
        ? "#24151b"
        : "#ffffff";

      const gold = light
        ? "#af793b"
        : "#efd093";

      const card = light
        ? "#fffcf3e8"
        : "#120917b8";

      const speed = Math.max(
        3,
        Math.min(25,+p.speed || 12)
      );

      const still =
        reduce.matches || p.motion === false;

      css.textContent = `

        /* GLOBAL COLORS */

        html:root,
        html body {
          --teal:${bg}!important;
          --dark:${bg}!important;
          --gold:${title}!important;
          --light-gold:${title}!important;
          --ivory:${ink}!important;
          --white:${ink}!important;
        }

        html:root {
          background:${bg}!important;
        }

        html body {
          isolation:isolate;
          background:transparent!important;
          color:${ink}!important;
        }

        /* ANIMATED SILK */

        #gcogSilk {
          position:fixed;
          inset:0;
          width:100%;
          height:100%;
          z-index:-20;
          pointer-events:none;
        }

        html body #gcogAurora,
        .gcog-theme-layer,
        .gs-sky {
          display:none!important;
        }

        html body main,
        html body #memberPage,
        html body .dashboard,
        html body .hero,
        html body #memberPage .hero,
        html body .about {
          background:transparent!important;
        }

        /* HEADER AND FOOTER */

        html body header,
        html body #navigation,
        html body footer {
          background:${
            light ? "#fff9efed" : bg+"ee"
          }!important;

          color:${ink}!important;
          border-color:${gold}!important;
        }

        html body :is(header,footer,#navigation)
        :is(
          a,
          span,
          button,
          .brand,
          .brand-name,
          h3,
          p
        ) {
          color:${ink}!important;
        }

        /* CARDS AND PANELS */

        html body :is(
          .quick-card,
          .verse-card,
          .panel,
          .menu-item,
          .glass,
          .gs-party,
          .gs-banner,
          [id*="birthday" i][id*="banner" i],
          [class*="birthday" i][class*="card" i]
        ) {
          background:${card}!important;
          color:${ink}!important;

          border:1px solid ${gold}99!important;
          border-radius:18px;

          box-shadow:
            0 8px 24px #18091618;
        }

        html body :is(
          .quick-card,
          .panel,
          .menu-item,
          .verse-card,
          .section-heading,
          .page-heading,
          .about,
          .glass
        )
        :is(
          h1,
          h2,
          h3,
          h4,
          p,
          small,
          span,
          .empty-state,
          .card-text,
          .verse-heading
        ) {
          color:${ink}!important;
          text-shadow:none!important;
        }

        /* ICONS AND DECORATIONS */

        html body :is(
          .music-notes,
          .eyebrow,
          .motto,
          .reference,
          .icon-box,
          .card-link,
          .panel-heading a,
          .menu-item svg
        ) {
          color:${title}!important;
          text-shadow:none!important;
        }

        /* BUTTONS */

        html body :is(
          .gold-button,
          .admin-button,
          #gcog-photo-manage,
          .login,
          .logout,
          .gs-count
        ) {
          background:${a}!important;
          color:${button}!important;
          border:1px solid ${gold}!important;
        }

        html body header :is(.login,.logout),
        html body #navigation a.login {
          color:${button}!important;
        }

        html body .gold-line {
          background:${gold}!important;
        }

        /* SLIDESHOW */

        html body main
        .photo-container.gcog-managed::after,

        html body #memberPage
        .hero .overlay {
          background:linear-gradient(
            90deg,
            ${bg}db,
            transparent 72%
          )!important;

          opacity:${
            Math.min(
              1,
              .4+(p.strength ?? 40)/100
            )
          }!important;
        }

        /* HERO CONTENT */

        html body .hero-content {
          background:${bg}ce!important;
          color:${ink}!important;
          padding:clamp(12px,2vw,30px);
          border-radius:25px;
          box-sizing:border-box;
          max-width:100%;
        }

        html body .hero-content
        :is(
          p,
          h1,
          h2,
          .verse,
          .subtitle,
          .date,
          #dailyVerse
        ) {
          color:${ink}!important;
          text-shadow:none!important;
          background:transparent!important;
        }

        /* NOTRE MISSION */

        html body #about::before,
        html body .about::before,
        html body .bottom-photo {

          background:
            linear-gradient(${a},${a}),
            url("worship-bottom.jpg")
            center bottom/cover no-repeat!important;

          background-blend-mode:color!important;

          opacity:.55!important;

          -webkit-mask-image:linear-gradient(
            transparent 3%,
            #000 95%
          )!important;

          mask-image:linear-gradient(
            transparent 3%,
            #000 95%
          )!important;
        }

        html body #about::after,
        html body .about::after {
          background:linear-gradient(
            transparent,
            ${bg}aa 45%,
            transparent
          )!important;
        }

        html body .background-overlay {
          background:${bg}aa!important;
        }

        /* TYPOGRAPHY */

        html body .about h2,
        html body .verse-heading {
          font-family:Georgia,serif!important;
          font-style:italic;
        }

      `;

      if (!ctx) return;

      /* SILK ENGINE */

      const w = cv.width =
        win.innerWidth < 650 ? 360 : 680;

      const h = cv.height = Math.max(
        320,
        Math.min(
          800,
          Math.round(
            w * win.innerHeight /
            Math.max(1,win.innerWidth)
          )
        )
      );

      const grad = ctx.createLinearGradient(
        0,0,0,256
      );

      [
        [0,bg],
        [.18,bg],
        [.31,light ? "#ffffff85" : "#ffffff44"],
        [.45,bg],
        [.62,light ? "#461d091e" : "#0005"],
        [.88,bg],
        [1,bg]
      ].forEach(([x,c]) => {
        grad.addColorStop(x,c);
      });

      ctx.fillStyle = bg;
      ctx.fillRect(0,0,1,256);

      ctx.fillStyle = grad;
      ctx.fillRect(0,0,1,256);

      const lut = new Uint32Array(
        ctx.getImageData(0,0,1,256).data.buffer
      );

      const frame = ctx.createImageData(w,h);

      const pixels = new Uint32Array(
        frame.data.buffer
      );

      function animate() {
        if (doc.hidden) return;

        const t = still
          ? 0
          : win.performance.now()/1000;

        const u = t*6.283/speed;

        /* FLOWING FABRIC */

        for (let x=0;x<w;x++) {
          const v = x/w;

          const offset =
            900 +
            64*Math.sin(5*v+u) +
            32*Math.sin(11*v-u);

          const step = (
            1250 +
            105*Math.cos(6*v-u)
          )/h;

          for (let y=0;y<h;y++) {
            pixels[y*w+x] =
              lut[(offset+y*step)&255];
          }
        }

        ctx.putImageData(frame,0,0);

        /* SEASONAL PARTICLES */

        ctx.fillStyle = gold;

        for (let i=0;i<26;i++) {
          ctx.globalAlpha =
            .33 + .26*Math.sin(t*1.7+i);

          ctx.font =
            (9+i%8)+"px Georgia";

          ctx.fillText(
            symbol,
            (i*137)%w+8*Math.sin(i+t),
            (i*83+t*9)%(h+22)
          );
        }

        /* NEW YEAR FIREWORKS */

        if (key==="newyear") {
          for (let i=0;i<3;i++) {
            const age = (t+2*i)%6;

            if (age>1.8) continue;

            ctx.globalAlpha =
              .88*(1-age/1.8);

            for (let n=0;n<40;n++) {
              const r =
                (24+n%4*5) *
                (1-Math.exp(-age*2.8));

              const angle =
                n*Math.PI/20;

              ctx.fillRect(
                w*[.12,.85,.7][i] +
                r*Math.cos(angle),

                h*[.26,.72,.14][i] +
                r*Math.sin(angle) +
                age*age*7,

                1.8,
                1.8
              );
            }
          }
        }

        ctx.globalAlpha = 1;

        if (!still) {
          timer = win.setTimeout(
            animate,
            60
          );
        }
      }

      animate();
    }

    const redraw = () => draw(p);

    doc.addEventListener(
      "visibilitychange",
      redraw
    );

    win.addEventListener(
      "resize",
      redraw
    );

    reduce.addEventListener?.(
      "change",
      redraw
    );

    return draw;
  }

  /* CONNECT TO EXISTING SUPABASE SETTINGS */

  function start() {
    const apply = install(document);

    let config = {};
    let revision = -1;
    let day = date();

    async function load() {
      try {
        const res = await fetch(
          "https://abijugtncrypyuqueoxw.supabase.co/rest/v1/gcog_design?slot=eq.live&select=config,revision",
          {
            headers: {
              apikey:
                "sb_publishable_Soze6IRzsi5XNKH42uLnJA_sLRPx_wq"
            },
            cache:"no-store"
          }
        );

        if (!res.ok) {
          throw Error(res.status);
        }

        const [row] = await res.json();

        if (
          !row ||
          row.revision < revision
        ) return;

        revision = row.revision;
        config = row.config || {};

        apply(select(config));

      } catch(e) {
        console.warn(
          "Thème indisponible",
          e
        );
      }
    }

    load();

    window.addEventListener(
      "pageshow",
      e => {
        if (e.persisted) load();
      }
    );

    document.addEventListener(
      "visibilitychange",
      () => {
        if (!document.hidden) load();
      }
    );

    /* AUTOMATIC SEASONAL CHANGES */

    setInterval(() => {
      if (day!==date()) {
        day = date();
        apply(select(config));
      }
    },60000);

    /* CUSTOMIZATION DASHBOARD PREVIEW */

    document.addEventListener(
      "load",
      e => {
        if (
          !e.target.matches?.(
            "#gcogStudio iframe,#gsStudio iframe"
          )
        ) return;

        const doc =
          e.target.contentDocument;

        if (
          !doc?.body ||
          doc.getElementById("gcogSilk")
        ) return;

        const preview = install(doc);

        let previous;

        function sync() {
          const css = doc.querySelector(
            "#gcogCustomDesign,#gcog-design-css"
          )?.textContent;

          if (
            !css ||
            css===previous
          ) return;

          previous = css;

          const bg = css.match(
            /(?:main|#memberPage)\s*\{\s*background-color:\s*#([\da-f]{6})/i
          )?.[1]?.toLowerCase();

          const theme =
            old[bg] || "original";

          const accent = css.match(
            /\.gold-button[^{]*\{[^}]*background(?:-color)?:\s*(#[\da-f]{6})/i
          )?.[1];

          preview({
            theme,

            bg:
              bg && !old[bg]
                ? "#"+bg
                : null,

            accent:
              old[bg]
                ? null
                : accent,

            motion:
              /animation\s*:/.test(css),

            speed:css.match(
              /animation:[\w ]+?([\d.]+)s/
            )?.[1]
          });
        }

        new MutationObserver(sync)
          .observe(doc.head,{
            subtree:true,
            childList:true,
            characterData:true
          });

        sync();

      },
      true
    );
  }

  if (document.readyState==="loading") {
    document.addEventListener(
      "DOMContentLoaded",
      start
    );
  } else {
    start();
  }

})();
