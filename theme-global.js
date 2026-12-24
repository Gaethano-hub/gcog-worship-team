/* GCOG · theme-global.js · COULEURS */
(() => {
  if (window.gcogPalette) return;
  window.gcogSeasonEngine = window.gcogColorFix = true;

  const swatch = document.createElement("style");
  swatch.textContent = "#gcogStudio .gs-sample{background-image:none!important}";
  document.head.append(swatch);

  const themes = window.gcogPalette = {
    original: ["Original", "#103D43", "#F3D693"],
    aurora: ["Aurore céleste", "#248EAD", "#FFE4AF"],
    christmas: ["Noël · Jade", "#009665", "#FFDB8A"],
    newyear: ["Nouvel An · Caraïbes", "#00AFAE", "#FFE1A5"],
    easter: ["Pâques · Améthyste", "#9262D9", "#FFF1D8"],
    thanksgiving: ["Action de grâce · Ambre", "#D98219", "#FFE4AA"],
    love: ["Saint-Valentin · Framboise", "#DC487C", "#FFD6BC"],
    birthday: ["Anniversaire · Orchidée", "#B856CB", "#FFE397"],
    spring: ["Printemps · Menthe", "#42CB99", "#FFF3CC"],
    summer: ["Été · Corail", "#FF7961", "#FFE5AF"]
  };

  const today = () => new Date().toLocaleDateString("sv-SE", {
    timeZone: "America/New_York"
  });

  function pick(c = {}) {
    const home = c.home || {};
    const day = today();
    const s = home.themeMode !== "manual" &&
      c.seasons?.find(x => x.from <= day && day <= x.until);
    let key = (s || home).theme;
    if (key === "thanks") key = "thanksgiving";
    if (!Object.hasOwn(themes, key)) key = "original";
    const [, base, gold] = themes[key];
    const custom = v => !s && /^#[\da-f]{6}$/i.test(v);
    return [key, custom(home.bg) ? home.bg : base,
      custom(home.accent) ? home.accent : gold];
  }

  function rgb(hex) {
    let x = hex.slice(1);
    if (x.length <= 4) x = x.replace(/./g, "$&$&");
    return x.match(/../g).map(n => parseInt(n, 16));
  }

  function hue([r,g,b]) {
    const m = Math.max(r,g,b), d = m - Math.min(r,g,b);
    if (!d) return 0;
    const n = m === r ? (g-b)/d : m === g ? 2+(b-r)/d : 4+(r-g)/d;
    return (360 + 60*n) % 360;
  }

  const tokens = /url\([^)]*\)|#[\da-f]{3,8}\b|rgba?\([\d.,\s]+\)/gi;
  const states = new WeakMap();

  function paint(doc, config) {
    if (!doc?.body) return;
    let state = states.get(doc);
    if (!state) {
      state = {undo: []};
      states.set(doc, state);
    }
    for (const reset of state.undo) reset();
    state.undo = [];

    const [key, base, gold] = pick(config);
    if (key === "original") return;

    const target = hue(rgb(base));
    function tint(v) {
      if (/^url/i.test(v)) return v;
      const hex = v.startsWith("#");
      const values = hex ? rgb(v) : v.match(/[\d.]+/g).map(Number);
      const [r,g,b,a] = values;
      const alpha = a == null ? 1 : hex ? a/255 : a;
      const h = hue(values);
      const max = Math.max(r,g,b), min = Math.min(r,g,b);
      if (max-min < 12) return v;
      if (h >= 29 && h <= 51 && max-min > 33 && max >= 195)
        return 'rgba(' + rgb(gold).join(',') + ',' + alpha + ')';
      if (h < 145 || h > 211) return v;
      const l = (max+min)/5.1;
      const sat = Math.min(90, 100*(max-min)/(255-Math.abs(max+min-255)) + 6);
      return 'hsla(' + (target+(h-185)*.42) + ',' + sat + '%,' + l + '%,' + alpha + ')';
    }

    function change(style, prop, value) {
      const old = style.getPropertyValue(prop);
      if (old === value) return;
      const priority = style.getPropertyPriority(prop);
      style.setProperty(prop, value, priority);
      const applied = style.getPropertyValue(prop);
      state.undo.push(() => {
        if (style.getPropertyValue(prop) === applied)
          style.setProperty(prop, old, priority);
      });
    }

    function recolor(style) {
      for (const name of Array.from(style)) {
        if (!/^(--|background|color|border|outline|fill|stroke|box-shadow|text-shadow|stop-color)/.test(name)) continue;
        const v = style.getPropertyValue(name);
        change(style, name, v.replace(tokens, tint));
      }
      if (/worship-(bottom|bg)\.jpg/i.test(style.backgroundImage)) {
        change(style, "background-color", base);
        change(style, "background-blend-mode",
          style.backgroundImage.includes("gradient(") ? "normal, luminosity" : "luminosity");
      }
    }

    function walk(rules) {
      for (const rule of rules) {
        if (rule.style && !rule.selectorText?.includes("#gcogStudio"))
          recolor(rule.style);
        if (rule.cssRules) walk(rule.cssRules);
      }
    }
    for (const sheet of doc.styleSheets) {
      try { walk(sheet.cssRules); } catch (e) {
        if (e.name !== "SecurityError") throw e;
      }
    }
    doc.querySelectorAll("#gcogAurora, #gcogAurora [style], #gcogAurora stop")
      .forEach(el => {
        recolor(el.style);
        const color = el.getAttribute("stop-color");
        if (color) change(el.style, "stop-color", color.replace(tokens,tint));
      });
    change(doc.documentElement.style, "--season-accent", "hsl("+target+",65%,22%)");
    change(doc.documentElement.style, "--season-accent-ink", "#fff");
  }

  window.gcogFabricStudio = {
    preview: paint,
    sample(slug,c) {
      return {bg:pick(c)[1],art:"logo.png",size:"contain",
        pos:"center",opacity:.18,mode:"normal"};
    }
  };

  let last = "", request = 0;
  async function load() {
    const id = ++request;
    try {
      const res = await fetch("https://abijugtncrypyuqueoxw.supabase.co/rest/v1/gcog_design?slot=eq.live&select=config", {
        headers:{apikey:"sb_publishable_Soze6IRzsi5XNKH42uLnJA_sLRPx_wq"},
        cache:"no-store"
      });
      if (!res.ok) throw Error(res.status);
      const rows = await res.json();
      if (id !== request) return;
      const c = rows[0]?.config || {};
      const stamp = JSON.stringify(pick(c));
      if (stamp !== last) {
        paint(document,c);
        last = stamp;
      }
    } catch (e) { console.warn("Thème GCOG",e); }
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded",load);
  else load();
  window.addEventListener("pageshow",e => { if (e.persisted) load(); });
  document.addEventListener("visibilitychange",() => { if (!document.hidden) load(); });
  document.addEventListener("close",e => {
    if (e.target.id === "gcogStudio") load();
  },true);
  setInterval(() => { if (!document.hidden) load(); },60000);
})();
