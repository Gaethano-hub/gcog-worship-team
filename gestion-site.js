(() => {
  "use strict";

  if (window.gcogPalette) return;

  window.gcogSeasonEngine = true;
  window.gcogColorFix = true;

  const themes = window.gcogPalette = {

    original: [
      "Original",
      "#103D43",
      "#F3D693"
    ],

    aurora: [
      "Aurore céleste",
      "#248EAD",
      "#FFE4AF"
    ],

    christmas: [
      "Noël · Jade",
      "#009665",
      "#FFDB8A"
    ],

    newyear: [
      "Nouvel An · Caraïbes",
      "#00AFAE",
      "#FFE1A5"
    ],

    easter: [
      "Pâques · Améthyste",
      "#9262D9",
      "#FFF1D8"
    ],

    thanksgiving: [
      "Action de grâce · Ambre",
      "#D98219",
      "#FFE4AA"
    ],

    love: [
      "Saint-Valentin · Framboise",
      "#DC487C",
      "#FFD6BC"
    ],

    birthday: [
      "Anniversaire · Orchidée",
      "#B856CB",
      "#FFE397"
    ],

    spring: [
      "Printemps · Menthe",
      "#42CB99",
      "#FFF3CC"
    ],

    summer: [
      "Été · Corail",
      "#FF7961",
      "#FFE5AF"
    ]

  };

  const today = () =>
    new Date().toLocaleDateString("sv-SE", {
      timeZone: "America/New_York"
    });

  function pick(config = {}) {

    const home = config.home || {};
    const day = today();

    const season =
      home.themeMode !== "manual" &&
      config.seasons?.find(
        item =>
          item.from <= day &&
          day <= item.until
      );

    let key = (season || home).theme;

    if (key === "thanks") {
      key = "thanksgiving";
    }

    if (!Object.hasOwn(themes, key)) {
      key = "original";
    }

    const [, base, gold] = themes[key];

    const custom = value =>
      !season &&
      /^#[\da-f]{6}$/i.test(value);

    return [
      key,
      custom(home.bg) ? home.bg : base,
      custom(home.accent) ? home.accent : gold
    ];

  }

  function rgb(hex) {

    let value = hex.slice(1);

    if (value.length <= 4) {
      value = value.replace(/./g, "$&$&");
    }

    return value
      .match(/../g)
      .map(n => parseInt(n, 16));

  }

  function hue([r, g, b]) {

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const difference = max - min;

    if (!difference) return 0;

    const n =
      max === r
        ? (g - b) / difference
        : max === g
        ? 2 + (b - r) / difference
        : 4 + (r - g) / difference;

    return (360 + 60 * n) % 360;

  }

  const tokens =
    /url\([^)]*\)|#[\da-f]{3,8}\b|rgba?\([\d.,\s]+\)/gi;

  const states = new WeakMap();

  function paint(doc, config) {

    if (!doc?.body) return;

    let state = states.get(doc);

    if (!state) {

      state = {
        undo: []
      };

      states.set(doc, state);

    }

    // Restore the original page before applying a theme.

    for (const reset of state.undo) {
      reset();
    }

    state.undo = [];

    const [key, base, gold] = pick(config);

    // Preserve the original website completely.

    if (key === "original") return;

    const target = hue(rgb(base));

    function tint(value) {

      // Preserve image URLs and slideshow photographs.

      if (/^url/i.test(value)) {
        return value;
      }

      const hex = value.startsWith("#");

      const values = hex
        ? rgb(value)
        : value.match(/[\d.]+/g).map(Number);

      const [r, g, b, a] = values;

      const alpha =
        a == null
          ? 1
          : hex
          ? a / 255
          : a;

      const h = hue(values);

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);

      // Preserve whites, creams and neutral colors.

      if (max - min < 12) {
        return value;
      }

      // Transform decorative gold accents.

      if (
        h >= 29 &&
        h <= 51 &&
        max - min > 33 &&
        max >= 195
      ) {

        return (
          "rgba(" +
          rgb(gold).join(",") +
          "," +
          alpha +
          ")"
        );

      }

      // Transform the original teal color family.

      if (h < 145 || h > 211) {
        return value;
      }

      const lightness = (max + min) / 5.1;

      const saturation = Math.min(
        90,
        100 *
          (max - min) /
          (255 - Math.abs(max + min - 255)) + 6
      );

      const newHue =
        target + (h - 185) * 0.42;

      return (
        "hsla(" +
        newHue +
        "," +
        saturation +
        "%," +
        lightness +
        "%," +
        alpha +
        ")"
      );

    }

    function change(style, property, value) {

      const original =
        style.getPropertyValue(property);

      if (original === value) return;

      const priority =
        style.getPropertyPriority(property);

      style.setProperty(
        property,
        value,
        priority
      );

      const applied =
        style.getPropertyValue(property);

      state.undo.push(() => {

        if (
          style.getPropertyValue(property) ===
          applied
        ) {

          style.setProperty(
            property,
            original,
            priority
          );

        }

      });

    }

    function recolor(style) {

      for (const name of Array.from(style)) {

        if (
          !/^(--|background|color|border|outline|fill|stroke|box-shadow|text-shadow|stop-color)/.test(name)
        ) {
          continue;
        }

        const value =
          style.getPropertyValue(name);

        change(
          style,
          name,
          value.replace(tokens, tint)
        );

      }

      // Preserve the original worship silhouettes.

      if (
        /worship-(bottom|bg)\.jpg/i.test(
          style.backgroundImage
        )
      ) {

        change(
          style,
          "background-color",
          base
        );

        change(
          style,
          "background-blend-mode",
          style.backgroundImage.includes("gradient(")
            ? "normal, luminosity"
            : "luminosity"
        );

      }

    }

    function walk(rules) {

      for (const rule of rules) {

        if (
          rule.style &&
          !rule.selectorText?.includes("#gcogStudio")
        ) {

          recolor(rule.style);

        }

        if (rule.cssRules) {
          walk(rule.cssRules);
        }

      }

    }

    // Keep each page's original CSS and layout.

    for (const sheet of doc.styleSheets) {

      try {

        walk(sheet.cssRules);

      } catch (error) {

        if (error.name !== "SecurityError") {
          throw error;
        }

      }

    }

    // Preserve Heavenly Aurora and page-specific effects.

    doc.querySelectorAll(
      "#gcogAurora, " +
      "#gcogAurora [style], " +
      "#gcogAurora stop"
    ).forEach(element => {

      recolor(element.style);

      const color =
        element.getAttribute("stop-color");

      if (color) {

        change(
          element.style,
          "stop-color",
          color.replace(tokens, tint)
        );

      }

    });

    change(
      doc.documentElement.style,
      "--season-accent",
      "hsl(" + target + ",65%,22%)"
    );

    change(
      doc.documentElement.style,
      "--season-accent-ink",
      "#ffffff"
    );

  }

  // Website customization preview.

  window.gcogFabricStudio = {

    preview: paint,

    sample(slug, config) {

      return {
        bg: pick(config)[1],
        art: "logo.png",
        size: "contain",
        pos: "center",
        opacity: 0.18,
        mode: "normal"
      };

    }

  };

  // Retrieve the published theme from Supabase.

  let last = "";
  let request = 0;

  async function load() {

    const id = ++request;

    try {

      const response = await fetch(
        "https://abijugtncrypyuqueoxw.supabase.co/rest/v1/gcog_design?slot=eq.live&select=config",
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

      const rows = await response.json();

      if (id !== request) return;

      const config = rows[0]?.config || {};

      const stamp = JSON.stringify(
        pick(config)
      );

      if (stamp !== last) {

        paint(document, config);

        last = stamp;

      }

    } catch (error) {

      console.warn(
        "Thème GCOG indisponible",
        error
      );

    }

  }

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      load
    );

  } else {

    load();

  }

  window.addEventListener(
    "pageshow",
    event => {

      if (event.persisted) {
        load();
      }

    }
  );

  document.addEventListener(
    "visibilitychange",
    () => {

      if (!document.hidden) {
        load();
      }

    }
  );

  document.addEventListener(
    "close",
    event => {

      if (event.target.id === "gcogStudio") {
        load();
      }

    },
    true
  );

  setInterval(() => {

    if (!document.hidden) {
      load();
    }

  }, 60000);

})();
