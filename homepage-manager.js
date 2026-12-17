/* GCOG HOMEPAGE PHOTO MANAGER */

(() => {
  'use strict';

  if (window.gcogHomepageManagerLoaded) return;
  window.gcogHomepageManagerLoaded = true;

  const SUPABASE_URL =
    'https://abijugtncrypyuqueoxw.supabase.co';

  const SUPABASE_KEY =
    'sb_publishable_Soze6IRzsi5XNKH42uLnJA_sLRPx_wq';

  const TABLE = 'homepage_photo_settings';
  const BUCKET = 'gcog-homepage-photos';
  const CHANNEL = 'gcog-homepage-preview-v1';
  const LIMIT = 30;
  const origin = location.origin;

  const previewMode =
    new URLSearchParams(location.search)
      .get('gcogPhotoPreview') === '1' &&
    window.parent !== window;

  const container = document.querySelector(
    '.photo-container'
  );

  if (!container) return;

  const defaultFrame = () => ({
    fit: 'cover',
    x: 50,
    y: 0,
    zoom: 1
  });

  const legacyPaths = new Set([
    'equipe-1.jpg',
    'equipe-2.jpg',
    'equipe-3.webp',
    'equipe-4.webp',
    'equipe-5.webp',
    'equipe-6.webp',
    'equipe-7.webp'
  ]);

  const safePath = p =>
    typeof p === 'string' &&
    /^photos\/[a-f0-9-]{36}\.(jpg|png|webp)$/.test(p);

  const clamp = (v, min, max, fallback) =>
    Number.isFinite(Number(v))
      ? Math.min(max, Math.max(min, Number(v)))
      : fallback;

  function frame(raw) {
    return {
      fit: raw?.fit === 'contain' ? 'contain' : 'cover',
      x: clamp(raw?.x, 0, 100, 50),
      y: clamp(raw?.y, 0, 100, 0),
      zoom: clamp(raw?.zoom, 1, 2.5, 1)
    };
  }

  function normalize(row, index) {
    if (
      !row ||
      !(
        (row.source === 'legacy' &&
          legacyPaths.has(row.path)) ||
        (row.source === 'storage' &&
          safePath(row.path))
      )
    ) return null;

    return {
      id: typeof row.id === 'string'
        ? row.id.slice(0, 80)
        : 'photo-' + index,

      source: row.source,
      path: row.path,

      desktop: frame(row.desktop),
      mobile: frame(row.mobile)
    };
  }

  function sourceUrl(row) {
    if (
      row.localUrl &&
      row.localUrl.startsWith('blob:' + origin + '/')
    ) {
      return row.localUrl;
    }

    if (
      row.source === 'legacy' &&
      legacyPaths.has(row.path)
    ) {
      return new URL(row.path, location.href).href;
    }

    if (
      row.source === 'storage' &&
      safePath(row.path)
    ) {
      return SUPABASE_URL +
        '/storage/v1/object/public/' +
        BUCKET + '/' + row.path;
    }

    return null;
  }


  /* DESIGN */

  const css = document.createElement('style');

  css.textContent = `

    .photo-container.gcog-managed {
      isolation:isolate;
      overflow:hidden!important;

      -webkit-mask-image:linear-gradient(
        #000 0%,
        #000 42%,
        #000c 60%,
        #0005 83%,
        transparent 100%
      )!important;

      mask-image:linear-gradient(
        #000 0%,
        #000 42%,
        #000c 60%,
        #0005 83%,
        transparent 100%
      )!important;
    }

    .photo-container.gcog-managed::after {
      content:"";
      display:block!important;
      position:absolute;
      inset:0;
      z-index:2;
      pointer-events:none;

      background:linear-gradient(
        90deg,
        rgba(8,41,46,.23),
        transparent 65%
      )!important;

      mask-image:none!important;
    }

    .photo-container .gcog-managed-photo {
      position:absolute!important;
      display:block!important;
      max-width:none!important;
      max-height:none!important;
      object-fit:fill!important;
      pointer-events:none;
      transform:none!important;
      opacity:0;
      filter:saturate(.72) contrast(.95);
      transition:opacity 1.6s ease-in-out;
    }

    .photo-container .gcog-managed-photo.is-active {
      opacity:.62;
    }

    @media(max-width:850px) {
      .photo-container.gcog-managed::after {

        background:linear-gradient(
          180deg,
          #08292e18 5%,
          #08292e44 45%,
          #08292e00 85%
        )!important;
      }
    }

    @media(prefers-reduced-motion:reduce) {
      .photo-container .gcog-managed-photo {
        transition:none;
      }
    }

    #gcog-photo-manage {
      position:fixed;
      z-index:10002;
      bottom:max(22px,env(safe-area-inset-bottom));
      right:20px;
      display:flex;
      align-items:center;
      gap:8px;
      border:1px solid #d4b477;
      border-radius:50px;
      background:#103b40;
      color:#f7f3e9;
      padding:12px 17px;
      box-shadow:0 8px 28px #0004;
      font:600 12px Montserrat,Arial,sans-serif;
      cursor:pointer;
    }

    #gcog-photo-dialog {
      width:min(1200px,96vw);
      max-width:none;
      max-height:94vh;
      overflow:auto;
      padding:0;
      border:1px solid #bfa26a;
      border-radius:20px;
      background:#0c292e;
      color:#f7f3e9;
      font:13px/1.5 Montserrat,Arial,sans-serif;
      box-shadow:0 25px 100px #0009;
    }

    #gcog-photo-dialog::backdrop {
      background:#061b1ee0;
      backdrop-filter:blur(6px);
    }

    #gcog-photo-dialog * {
      box-sizing:border-box;
    }

    #gcog-photo-dialog button,
    #gcog-photo-dialog select {
      font:inherit;
      color:inherit;
    }

    #gcog-photo-dialog h2 {
      font:600 28px Georgia,serif;
      color:#f4dfae;
      margin:0;
    }

    .gpm-header,
    .gpm-footer {
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:12px;
      padding:18px 22px;
      border-bottom:1px solid #c6ab7044;
      flex-wrap:wrap;
    }

    .gpm-footer {
      border-top:1px solid #c6ab7044;
      border-bottom:0;
      position:sticky;
      bottom:0;
      background:#0c292e;
      z-index:5;
    }

    .gpm-header p {
      margin:4px 0 0;
      color:#b6c8c8;
    }

    .gpm-body {
      display:grid;

      grid-template-columns:
        minmax(240px,300px)
        minmax(0,1fr);

      gap:18px;
      padding:18px;
    }

    .gpm-sidebar,
    .gpm-work {
      min-width:0;
    }

    .gpm-sidebar {
      border:1px solid #c6ab7033;
      border-radius:16px;
      padding:12px;
    }

    .gpm-list {
      display:flex;
      flex-direction:column;
      gap:8px;
      max-height:440px;
      overflow:auto;
      padding:8px 0;
    }

    .gpm-item {
      display:grid;
      grid-template-columns:66px minmax(0,1fr);
      gap:9px;
      align-items:center;
      padding:8px;
      border:1px solid #ffffff22;
      border-radius:10px;
      cursor:pointer;
      background:#ffffff05;
    }

    .gpm-item.selected {
      border-color:#e5c27d;
      background:#e5c27d13;
    }

    .gpm-item img {
      width:66px;
      height:49px;
      object-fit:cover;
      border-radius:6px;
    }

    .gpm-item-title {
      font-size:12px;
      overflow-wrap:anywhere;
      font-weight:600;
    }

    .gpm-buttons {
      display:flex;
      flex-wrap:wrap;
      gap:6px;
      margin-top:5px;
    }

    #gcog-photo-dialog .gpm-btn {
      border:1px solid #c6ab7066;
      background:#ffffff09;
      border-radius:9px;
      padding:8px 12px;
      cursor:pointer;
    }

    #gcog-photo-dialog .gpm-btn:hover {
      background:#d4b47725;
    }

    #gcog-photo-dialog .gpm-btn.primary {

      background:linear-gradient(
        135deg,
        #e7c887,
        #bfa15f
      );

      color:#112e31;
      font-weight:700;
      border:0;
    }

    #gcog-photo-dialog .gpm-btn.danger {
      color:#f6b8b8;
      border-color:#d1858555;
    }

    #gcog-photo-dialog button:disabled {
      opacity:.47;
      cursor:not-allowed;
    }

    .gpm-mode {
      display:flex;
      gap:7px;
      justify-content:center;
      margin-bottom:12px;
    }

    #gcog-photo-dialog .gpm-mode button.active {
      background:#c6ab7044;
      border-color:#d4b477;
    }

    .gpm-frame-shell {
      background:#06181b;
      border:1px solid #c6ab7044;
      border-radius:12px;
      overflow:hidden;
      position:relative;
      margin:auto;
      min-width:0;
      max-width:100%;
    }

    .gpm-iframe {
      position:absolute;
      top:0;
      left:0;
      border:0;
      transform-origin:top left;
      pointer-events:none;
      background:#103b40;
    }

    .gpm-drag {
      position:absolute;
      inset:0;
      z-index:2;
      touch-action:none;
      cursor:grab;
    }

    .gpm-drag:active {
      cursor:grabbing;
    }

    .gpm-hint {
      text-align:center;
      color:#b6c8c8;
      font-size:11px;
      margin:8px 0 15px;
    }

    .gpm-controls {
      display:grid;
      grid-template-columns:1fr 1fr;
      gap:10px;
      padding:12px;
      border:1px solid #c6ab7044;
      border-radius:12px;
    }

    .gpm-control {
      display:flex;
      flex-direction:column;
      gap:5px;
      color:#e9dfc9;
      min-width:0;
      font-size:12px;
    }

    .gpm-control input[type=range] {
      accent-color:#d4b477;
      width:100%;
      padding:0;
      min-width:0;
    }

    .gpm-control select {
      padding:8px;
      background:#103b40;
      border:1px solid #c6ab7066;
      border-radius:8px;
      width:100%;
    }

    .gpm-status {
      color:#dfc68d;
      max-width:65%;
      font-size:12px;
      overflow-wrap:anywhere;
    }

    .gpm-status.error {
      color:#ffb5b5;
    }

    .gpm-file {
      display:none!important;
    }

    @media(max-width:760px) {

      .gpm-body {
        grid-template-columns:1fr;
        padding:12px;
      }

      .gpm-list {
        max-height:180px;
      }

      .gpm-header,
      .gpm-footer {
        padding:12px;
      }

      .gpm-status {
        max-width:100%;
      }

      #gcog-photo-dialog h2 {
        font-size:23px;
      }

      .gpm-controls {
        grid-template-columns:1fr;
      }

      .gpm-sidebar {
        padding:8px;
      }
    }
  `;

  document.head.append(css);


  /* SLIDESHOW ENGINE */

  let shown = [];
  let activeIndex = 0;
  let slideshowTimer;
  let renderVersion = 0;

  function geometry(w, h, iw, ih, f) {

    if (!(w > 0 && h > 0 && iw > 0 && ih > 0)) {
      return null;
    }

    const scale = (
      f.fit === 'contain'
        ? Math.min(w / iw, h / ih)
        : Math.max(w / iw, h / ih)
    ) * f.zoom;

    const pw = iw * scale;
    const ph = ih * scale;

    return {
      width: pw,
      height: ph,
      left: (w - pw) * f.x / 100,
      top: (h - ph) * f.y / 100,
      dx: w - pw,
      dy: h - ph
    };
  }

  function applyImage(img, row, mode) {

    const g = geometry(
      container.clientWidth,
      container.clientHeight,
      img.naturalWidth,
      img.naturalHeight,
      frame(row[mode])
    );

    if (!g) return null;

    Object.assign(img.style, {
      width: g.width + 'px',
      height: g.height + 'px',
      left: g.left + 'px',
      top: g.top + 'px'
    });

    return g;
  }

  function actualMode() {
    return window.innerWidth <= 850
      ? 'mobile'
      : 'desktop';
  }

  function layout() {

    shown.forEach(({img, row}) => {
      applyImage(img, row, actualMode());
    });

    if (previewMode && shown[0]) {
      sendMetrics();
    }
  }

  if ('ResizeObserver' in window) {
    new ResizeObserver(layout).observe(container);
  }

  window.addEventListener('resize', layout);

  function createImage(row) {

    const img = document.createElement('img');

    img.className = 'gcog-managed-photo';
    img.alt = '';
    img.decoding = 'async';
    img.draggable = false;

    img.addEventListener('load', () => {

      const active = shown.find(
        item => item.img === img
      );

      applyImage(
        img,
        active?.row || row,
        actualMode()
      );

      if (previewMode) sendMetrics();
    });

    img.src = sourceUrl(row);

    return img;
  }

  function waitImage(img, timeout = 8000) {

    if (img.complete) {
      return Promise.resolve(img.naturalWidth > 0);
    }

    return new Promise(resolve => {

      let timer;

      const finish = value => {
        clearTimeout(timer);
        img.removeEventListener('load', load);
        img.removeEventListener('error', error);
        resolve(value);
      };

      const load = () => finish(true);
      const error = () => finish(false);

      img.addEventListener('load', load, {once:true});
      img.addEventListener('error', error, {once:true});

      timer = setTimeout(
        () => finish(false),
        timeout
      );
    });
  }

  function turn() {

    if (document.hidden || shown.length < 2) return;

    for (let i = 1; i < shown.length; i++) {

      const next = (activeIndex + i) % shown.length;

      if (
        shown[next].img.complete &&
        shown[next].img.naturalWidth
      ) {

        shown[activeIndex].img.classList.remove(
          'is-active'
        );

        shown[next].img.classList.add('is-active');

        activeIndex = next;

        break;
      }
    }
  }

  async function renderSlides(rows) {

    const epoch = ++renderVersion;

    const next = rows
      .filter(row => sourceUrl(row))
      .map(row => ({
        row,
        img: createImage(row)
      }));

    if (!next.length) return;

    let ready = await waitImage(next[0].img, 5000)
      ? 0
      : -1;

    if (ready < 0) {

      ready = next.findIndex(item =>
        item.img.complete &&
        item.img.naturalWidth
      );

      if (ready < 0) {

        ready = await Promise.race([

          new Promise(resolve => {
            next.forEach((item, index) => {
              waitImage(item.img, 3000)
                .then(ok => {
                  if (ok) resolve(index);
                });
            });
          }),

          new Promise(resolve =>
            setTimeout(() => resolve(-1), 3100)
          )
        ]);
      }
    }

    if (ready < 0 || epoch !== renderVersion) return;

    clearInterval(slideshowTimer);

    container.classList.add('gcog-managed');

    container.replaceChildren(
      ...next.map(item => item.img)
    );

    shown = next;
    activeIndex = ready;

    layout();

    shown[ready].img.classList.add('is-active');

    if (!previewMode) {
      slideshowTimer = setInterval(turn, 6000);
    }
  }


  /* LIVE HOMEPAGE PREVIEW */

  function sendMetrics() {

    if (!previewMode || !shown[0]) return;

    const {img, row} = shown[0];

    const g = geometry(
      container.clientWidth,
      container.clientHeight,
      img.naturalWidth,
      img.naturalHeight,
      frame(row[actualMode()])
    );

    if (g) {

      window.parent.postMessage({
        channel: CHANNEL,
        type: 'metrics',
        rowId: row.id,
        mode: actualMode(),
        geometry: g
      }, origin);
    }
  }

  if (previewMode) {

    window.addEventListener('message', event => {

      if (
        event.origin !== origin ||
        event.source !== window.parent ||
        event.data?.channel !== CHANNEL ||
        event.data.type !== 'preview'
      ) return;

      const raw = event.data.row;

      let row = normalize(raw, 0);

      if (
        raw?.localUrl &&
        typeof raw.localUrl === 'string' &&
        raw.localUrl.startsWith('blob:' + origin + '/')
      ) {

        row = {
          id: String(raw.id || 'local-preview')
            .slice(0, 80),

          source: 'local',
          localUrl: raw.localUrl,
          desktop: frame(raw.desktop),
          mobile: frame(raw.mobile)
        };
      }

      if (!row || !sourceUrl(row)) return;

      if (
        shown[0] &&
        sourceUrl(shown[0].row) === sourceUrl(row)
      ) {

        shown[0].row = row;

        layout();

      } else {

        renderSlides([row]).then(sendMetrics);
      }
    });

    document.addEventListener(
      'click',
      event => event.preventDefault(),
      true
    );

    window.parent.postMessage({
      channel: CHANNEL,
      type: 'ready'
    }, origin);

    return;
  }


  /* ADMINISTRATION */

  let db;
  let publicRecord;
  let draft = [];
  let selected = 0;
  let editMode = 'desktop';
  let dirty = false;
  let busy = false;

  let dialog;
  let list;
  let shell;
  let iframe;
  let overlay;
  let status;
  let controls;
  let publishButton;
  let addInput;
  let replaceInput;

  let selectedPageSize = {
    w: 1366,
    h: 900
  };

  let previewScale = 1;
  let metrics = null;
  let loadedFrame = false;
  let resizeObserver;
  let previewFrameRequest = 0;

  const lang = () => {
    try {
      return localStorage.getItem('gcog_language') === 'en'
        ? 'en'
        : 'fr';
    } catch {
      return 'fr';
    }
  };

  const t = (fr, en) =>
    lang() === 'en' ? en : fr;

  const make = (tag, cls, txt) => {

    const element = document.createElement(tag);

    if (cls) element.className = cls;

    if (txt != null) {
      element.textContent = txt;
    }

    return element;
  };

  function btn(text, fn, cls = '') {

    const button = make(
      'button',
      'gpm-btn ' + cls,
      text
    );

    button.type = 'button';

    button.addEventListener('click', fn);

    return button;
  }

  function say(text, error = false) {

    if (status) {

      status.textContent = text;

      status.classList.toggle('error', error);
    }
  }

  function markDirty() {

    dirty = true;

    say(t(
      'Modifications non publiées',
      'Unpublished changes'
    ));
  }

  async function fetchRecord() {

    const {data, error} = await db
      .from(TABLE)
      .select('slides,revision')
      .eq('id', 1)
      .single();

    if (error) throw error;

    const slides = (
      Array.isArray(data.slides)
        ? data.slides
        : []
    ).map(normalize).filter(Boolean);

    if (!slides.length) {

      throw Error(t(
        'Aucune photo valide.',
        'No valid saved photos.'
      ));
    }

    return {
      slides,
      revision: data.revision
    };
  }

  async function authorized() {

    const {
      data: {user},
      error
    } = await db.auth.getUser();

    if (error || !user) return false;

    const profile = await db
      .from('profiles')
      .select('status')
      .eq('id', user.id)
      .maybeSingle();

    if (
      profile.error ||
      profile.data?.status !== 'approved'
    ) return false;

    const role = await db.rpc('is_admin');

    return !role.error && role.data === true;
  }

  function publicManagerButton() {

    if (
      document.getElementById('gcog-photo-manage')
    ) return;

    const button = make(
      'button',
      '',
      '▧  ' + t('Photos accueil', 'Homepage photos')
    );

    button.id = 'gcog-photo-manage';
    button.type = 'button';

    button.addEventListener('click', openEditor);

    document.body.append(button);
  }


  /* MANAGE PHOTOS */

  function move(index, delta) {

    const next = index + delta;

    if (
      busy ||
      next < 0 ||
      next >= draft.length
    ) return;

    [draft[index], draft[next]] =
      [draft[next], draft[index]];

    selected = next;

    markDirty();
    renderList();
    syncControls();
    sendPreview();
  }

  function select(index) {

    if (busy) return;

    selected = index;
    metrics = null;

    renderList();
    syncControls();
    sendPreview();
  }

  function remove(index) {

    if (busy || draft.length === 1) {

      say(t(
        'Gardez au moins une photo.',
        'Keep at least one photo.'
      ), true);

      return;
    }

    if (!confirm(t(
      'Retirer cette photo du diaporama ?',
      'Remove this photo from the slideshow?'
    ))) return;

    if (draft[index].localUrl) {

      URL.revokeObjectURL(
        draft[index].localUrl
      );
    }

    draft.splice(index, 1);

    selected = Math.min(index, draft.length - 1);
    metrics = null;

    markDirty();
    renderList();
    syncControls();
    sendPreview();
  }

  function renderList() {

    list.replaceChildren();

    draft.forEach((row, index) => {

      const card = make(
        'div',
        'gpm-item' +
          (index === selected ? ' selected' : '')
      );

      card.tabIndex = 0;

      card.setAttribute('role', 'button');

      card.setAttribute(
        'aria-label',
        t(
          'Sélectionner la photo ',
          'Select photo '
        ) + (index + 1)
      );

      card.addEventListener(
        'click',
        () => select(index)
      );

      card.addEventListener('keydown', event => {

        if (
          event.target === card &&
          (
            event.key === 'Enter' ||
            event.key === ' '
          )
        ) {

          event.preventDefault();
          select(index);
        }
      });

      const img = make('img');

      img.alt = '';
      img.src = sourceUrl(row);
      img.loading = 'lazy';

      const body = make('div');

      body.append(make(
        'div',
        'gpm-item-title',
        t('Photo ', 'Photo ') + (index + 1)
      ));

      const actions = make('div', 'gpm-buttons');

      const addAction = (label, fn, cls = '') => {

        const b = btn(label, event => {
          event.stopPropagation();
          fn();
        }, cls);

        actions.append(b);

        return b;
      };

      addAction(
        '↑',
        () => move(index, -1)
      ).disabled = index === 0 || busy;

      addAction(
        '↓',
        () => move(index, 1)
      ).disabled =
        index === draft.length - 1 || busy;

      addAction(
        t('Retirer', 'Remove'),
        () => remove(index),
        'danger'
      ).disabled =
        busy || draft.length === 1;

      body.append(actions);
      card.append(img, body);
      list.append(card);
    });
  }


  /* DESKTOP AND MOBILE PREVIEW */

  function resizePreview() {

    if (!shell || !iframe) return;

    const space =
      shell.parentElement.clientWidth - 2;

    if (space <= 0) return;

    const target = Math.min(
      space,
      editMode === 'mobile' ? 390 : 1000
    );

    const w = selectedPageSize.w;
    const h = selectedPageSize.h;

    previewScale = Math.min(1, target / w);

    shell.style.width =
      Math.round(w * previewScale) + 'px';

    shell.style.height =
      Math.round(h * previewScale) + 'px';

    iframe.style.width = w + 'px';
    iframe.style.height = h + 'px';

    iframe.style.transform =
      'scale(' + previewScale + ')';
  }

  function sendPreview() {

    if (
      !dialog?.open ||
      !iframe ||
      !draft[selected] ||
      !loadedFrame
    ) return;

    cancelAnimationFrame(previewFrameRequest);

    previewFrameRequest = requestAnimationFrame(() => {

      const row = draft[selected];

      if (
        !row ||
        !loadedFrame ||
        !iframe?.contentWindow
      ) return;

      const {
        id,
        source,
        path,
        desktop,
        mobile,
        localUrl
      } = row;

      iframe.contentWindow.postMessage({
        channel: CHANNEL,
        type: 'preview',

        row: {
          id,
          source,
          path,
          desktop,
          mobile,
          localUrl
        }
      }, origin);
    });
  }

  function setMode(mode) {

    editMode = mode;

    selectedPageSize =
      mode === 'mobile'
        ? {w:390, h:844}
        : {w:1366, h:900};

    metrics = null;

    dialog.querySelectorAll('[data-gpm-mode]')
      .forEach(button => {

        button.classList.toggle(
          'active',
          button.dataset.gpmMode === mode
        );
      });

    resizePreview();
    syncControls();
    sendPreview();
  }

  function syncControls() {

    const f = draft[selected]?.[editMode];

    if (!f || !controls) return;

    controls.querySelectorAll('[data-frame-key]')
      .forEach(input => {

        const key = input.dataset.frameKey;

        input.value = f[key];

        if (
          input.nextElementSibling?.tagName === 'OUTPUT'
        ) {

          input.nextElementSibling.textContent =
            key === 'zoom'
              ? Number(f[key]).toFixed(2) + '×'
              : Math.round(f[key]) + '%';
        }
      });
  }

  function makeControl(
    label,
    key,
    type,
    min,
    max,
    step
  ) {

    const wrap = make(
      'label',
      'gpm-control',
      label
    );

    const input = make(
      type === 'select' ? 'select' : 'input'
    );

    input.dataset.frameKey = key;

    if (type === 'select') {

      input.append(
        new Option(
          t(
            'Remplir (plein écran)',
            'Fill (edge to edge)'
          ),
          'cover'
        ),

        new Option(
          t('Photo entière', 'Whole photo'),
          'contain'
        )
      );

    } else {

      input.type = 'range';
      input.min = min;
      input.max = max;
      input.step = step;
    }

    input.addEventListener('input', () => {

      if (busy || !draft[selected]) return;

      draft[selected][editMode][key] =
        type === 'select'
          ? input.value
          : Number(input.value);

      markDirty();
      syncControls();
      sendPreview();
    });

    wrap.append(input);

    if (type !== 'select') {
      wrap.append(make('output'));
    }

    return wrap;
  }


  /* DRAG AND POSITION */

  function setupDragging() {

    let drag = null;

    overlay.addEventListener(
      'pointerdown',
      event => {

        if (
          busy ||
          !metrics ||
          !draft[selected]
        ) return;

        const f = draft[selected][editMode];

        drag = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          fx: f.x,
          fy: f.y,
          dx: metrics.dx,
          dy: metrics.dy
        };

        overlay.setPointerCapture(
          event.pointerId
        );

        event.preventDefault();
      }
    );

    overlay.addEventListener(
      'pointermove',
      event => {

        if (
          !drag ||
          drag.id !== event.pointerId ||
          !draft[selected]
        ) return;

        const f = draft[selected][editMode];

        if (Math.abs(drag.dx) > 1) {

          f.x = clamp(
            drag.fx +
            (event.clientX - drag.x) /
              previewScale /
              drag.dx * 100,
            0,
            100,
            50
          );
        }

        if (Math.abs(drag.dy) > 1) {

          f.y = clamp(
            drag.fy +
            (event.clientY - drag.y) /
              previewScale /
              drag.dy * 100,
            0,
            100,
            0
          );
        }

        markDirty();
        syncControls();
        sendPreview();
      }
    );

    const end = () => {
      drag = null;
    };

    overlay.addEventListener('pointerup', end);
    overlay.addEventListener('pointercancel', end);
    overlay.addEventListener('lostpointercapture', end);
  }


  /* IMAGE UPLOAD AND OPTIMIZATION */

  async function stageFile(file) {

    if (
      !file ||
      ![
        'image/jpeg',
        'image/png',
        'image/webp'
      ].includes(file.type)
    ) {

      throw Error(t(
        'Choisissez une image JPG, PNG ou WebP.',
        'Choose a JPG, PNG or WebP image.'
      ));
    }

    if (file.size > 50 * 1024 * 1024) {

      throw Error(t(
        'Image trop volumineuse (50 Mo maximum).',
        'Image is too large (50 MB maximum).'
      ));
    }

    const local = URL.createObjectURL(file);

    try {

      const img = new Image();

      img.src = local;

      if (!await waitImage(img, 10000)) {

        throw Error(t(
          'Impossible de lire cette image.',
          'Unable to read this image.'
        ));
      }

      let scaledFile = file;

      if (
        file.size > 3 * 1024 * 1024 ||
        Math.max(
          img.naturalWidth,
          img.naturalHeight
        ) > 2400
      ) {

        const scale = Math.min(
          1,
          2400 / Math.max(
            img.naturalWidth,
            img.naturalHeight
          )
        );

        const canvas = document.createElement('canvas');

        canvas.width = Math.max(
          1,
          Math.round(img.naturalWidth * scale)
        );

        canvas.height = Math.max(
          1,
          Math.round(img.naturalHeight * scale)
        );

        const ctx = canvas.getContext('2d');

        ctx.drawImage(
          img,
          0,
          0,
          canvas.width,
          canvas.height
        );

        const blob = await new Promise(resolve =>
          canvas.toBlob(
            resolve,
            'image/webp',
            .88
          )
        );

        if (blob && blob.type === 'image/webp') {
          scaledFile = blob;
        }
      }

      if (scaledFile.size > 10 * 1024 * 1024) {

        throw Error(t(
          'Image encore trop volumineuse (10 Mo maximum).',
          'Image remains too large (10 MB maximum).'
        ));
      }

      const url = URL.createObjectURL(scaledFile);

      return {
        id: crypto.randomUUID(),
        source: 'local',
        path: '',
        blob: scaledFile,
        localUrl: url,
        desktop: defaultFrame(),
        mobile: defaultFrame()
      };

    } finally {

      URL.revokeObjectURL(local);
    }
  }

  async function addFiles(files, replace = false) {

    if (busy) return;

    const pending = [...files].slice(
      0,
      replace
        ? 1
        : Math.max(0, LIMIT - draft.length)
    );

    if (!pending.length) {

      say(t(
        'Maximum : 30 photos.',
        'Maximum: 30 photos.'
      ), true);

      return;
    }

    busy = true;

    setBusy(true);

    try {

      for (const file of pending) {

        const row = await stageFile(file);

        metrics = null;

        if (replace) {

          const old = draft[selected];

          if (old.localUrl) {
            URL.revokeObjectURL(old.localUrl);
          }

          draft[selected] = row;

        } else {

          draft.push(row);

          selected = draft.length - 1;
        }

        dirty = true;
      }

      markDirty();

    } catch (error) {

      say(error.message || String(error), true);

    } finally {

      busy = false;

      setBusy(false);
      renderList();
      syncControls();
      sendPreview();

      addInput.value = '';
      replaceInput.value = '';
    }
  }

  function setBusy(locked) {

    if (dialog) {

      dialog.querySelectorAll(
        'button,input,select'
      ).forEach(element => {
        element.disabled = locked;
      });

      if (!locked) {

        publishButton.disabled = !draft.length;

        renderList();
      }
    }
  }

  function closeEditor() {

    if (busy) return;

    if (
      dirty &&
      !confirm(t(
        'Fermer sans publier les modifications ?',
        'Close without publishing changes?'
      ))
    ) return;

    dirty = false;

    cancelAnimationFrame(previewFrameRequest);

    draft.forEach(row => {

      if (row.localUrl) {
        URL.revokeObjectURL(row.localUrl);
      }
    });

    resizeObserver?.disconnect();

    dialog.close();
    dialog.remove();

    dialog = null;
    iframe = null;
    loadedFrame = false;
    metrics = null;
    draft = [];
  }


  /* PUBLISH HOMEPAGE */

  async function publish() {

    if (busy || !draft.length) return;

    if (!metrics) {

      say(t(
        'Attendez le chargement de l’aperçu avant de publier.',
        'Wait for the preview to load before publishing.'
      ), true);

      return;
    }

    if (!confirm(t(
      'Publier ce diaporama sur la page publique ?',
      'Publish this slideshow to the public homepage?'
    ))) return;

    busy = true;

    setBusy(true);

    try {

      if (!await authorized()) {

        throw Error(t(
          'Session administrateur requise.',
          'An administrator session is required.'
        ));
      }

      for (let i = 0; i < draft.length; i++) {

        const row = draft[i];

        if (row.source === 'local') {

          say(
            t('Téléversement ', 'Uploading ') +
            (i + 1) + ' / ' + draft.length
          );

          const ext = ({
            'image/webp': 'webp',
            'image/jpeg': 'jpg',
            'image/png': 'png'
          })[row.blob.type];

          if (!ext) {
            throw Error('Unsupported image');
          }

          const path =
            'photos/' +
            crypto.randomUUID() +
            '.' +
            ext;

          const {error} = await db.storage
            .from(BUCKET)
            .upload(path, row.blob, {
              contentType: row.blob.type,
              cacheControl: '86400',
              upsert: false
            });

          if (error) throw error;

          row.path = path;
          row.source = 'storage';
          row.blob = null;
        }
      }

      const slides = draft.map(
        (row, index) => normalize(row, index)
      );

      if (slides.some(x => !x)) {
        throw Error('Invalid slideshow data');
      }

      const next =
        Number(publicRecord.revision) + 1;

      const {data, error} = await db
        .from(TABLE)
        .update({
          slides,
          revision: next
        })
        .eq('id', 1)
        .eq('revision', publicRecord.revision)
        .select('slides,revision')
        .maybeSingle();

      if (error) throw error;

      if (!data) {

        throw Error(t(
          'Le diaporama a été modifié ailleurs. Fermez et rouvrez pour recharger la version actuelle.',
          'The slideshow changed elsewhere. Close and reopen to load the latest version.'
        ));
      }

      publicRecord = {

        slides: data.slides
          .map(normalize)
          .filter(Boolean),

        revision: data.revision
      };

      dirty = false;

      await renderSlides(publicRecord.slides);

      say(t(
        '✓ Diaporama publié !',
        '✓ Slideshow published!'
      ));

    } catch (error) {

      say(error.message || String(error), true);

    } finally {

      busy = false;

      setBusy(false);
    }
  }


  /* OPEN PHOTO MANAGER */

  async function openEditor() {

    if (dialog?.open || busy) return;

    busy = true;

    const opener = document.getElementById(
      'gcog-photo-manage'
    );

    opener.disabled = true;

    try {

      if (!await authorized()) {

        throw Error(t(
          'Connectez-vous avec votre compte administrateur.',
          'Sign in with your administrator account.'
        ));
      }

      publicRecord = await fetchRecord();

      draft = publicRecord.slides.map(row => ({
        ...row,
        desktop: {...row.desktop},
        mobile: {...row.mobile}
      }));

      selected = 0;
      dirty = false;
      loadedFrame = false;
      metrics = null;
      editMode = 'desktop';

      dialog = make('dialog');

      dialog.id = 'gcog-photo-dialog';

      dialog.addEventListener('cancel', event => {

        event.preventDefault();

        closeEditor();
      });

      const header = make('div', 'gpm-header');

      const heading = make('div');

      heading.append(

        make(
          'h2',
          '',
          t(
            'Photos de la page d’accueil',
            'Homepage photos'
          )
        ),

        make(
          'p',
          '',
          t(
            'Cadrez et prévisualisez vos photos avant de les publier.',
            'Frame and preview your photos before publishing.'
          )
        )
      );

      header.append(
        heading,
        btn(
          t('Fermer', 'Close'),
          closeEditor
        )
      );

      addInput = make('input', 'gpm-file');

      addInput.type = 'file';

      addInput.accept =
        'image/jpeg,image/png,image/webp';

      addInput.multiple = true;

      replaceInput = make('input', 'gpm-file');

      replaceInput.type = 'file';
      replaceInput.accept = addInput.accept;

      addInput.onchange = () =>
        addFiles(addInput.files);

      replaceInput.onchange = () =>
        addFiles(replaceInput.files, true);

      const body = make('div', 'gpm-body');

      const sidebar = make('div', 'gpm-sidebar');

      const work = make('div', 'gpm-work');

      sidebar.append(

        btn(
          t(
            '+ Ajouter des photos',
            '+ Add photos'
          ),
          () => addInput.click(),
          'primary'
        ),

        addInput,
        replaceInput,

        list = make('div', 'gpm-list'),

        btn(
          t(
            'Remplacer la photo sélectionnée',
            'Replace selected photo'
          ),
          () => replaceInput.click()
        )
      );

      const modes = make('div', 'gpm-mode');

      for (const mode of ['desktop', 'mobile']) {

        const b = btn(

          mode === 'desktop'
            ? t('Ordinateur', 'Desktop')
            : t('Mobile', 'Mobile'),

          () => setMode(mode)
        );

        b.dataset.gpmMode = mode;

        modes.append(b);
      }

      shell = make('div', 'gpm-frame-shell');

      iframe = make('iframe', 'gpm-iframe');

      iframe.title = t(
        'Aperçu réel de la page d’accueil',
        'Actual homepage preview'
      );

      overlay = make('div', 'gpm-drag');

      overlay.setAttribute(
        'aria-label',
        t(
          'Déplacer la photo (ou utiliser les curseurs)',
          'Drag photo or use sliders'
        )
      );

      shell.append(iframe, overlay);

      controls = make('div', 'gpm-controls');

      controls.append(

        makeControl(
          t('Ajustement', 'Fit'),
          'fit',
          'select'
        ),

        makeControl(
          t('Zoom', 'Zoom'),
          'zoom',
          'range',
          1,
          2.5,
          .01
        ),

        makeControl(
          t(
            'Position horizontale',
            'Horizontal position'
          ),
          'x',
          'range',
          0,
          100,
          1
        ),

        makeControl(
          t(
            'Position verticale',
            'Vertical position'
          ),
          'y',
          'range',
          0,
          100,
          1
        ),

        btn(
          t(
            'Réinitialiser ce cadrage',
            'Reset this framing'
          ),

          () => {

            draft[selected][editMode] =
              defaultFrame();

            markDirty();
            syncControls();
            sendPreview();
          }
        ),

        btn(
          t(
            'Copier vers l’autre écran',
            'Copy to other screen'
          ),

          () => {

            const other =
              editMode === 'desktop'
                ? 'mobile'
                : 'desktop';

            draft[selected][other] = {
              ...draft[selected][editMode]
            };

            markDirty();

            say(t(
              'Cadrage copié.',
              'Framing copied.'
            ));
          }
        )
      );

      work.append(

        modes,

        shell,

        make(
          'p',
          'gpm-hint',
          t(
            'Glissez la photo ou utilisez les curseurs pour la positionner.',
            'Drag the photo or use sliders to adjust its position.'
          )
        ),

        controls
      );

      body.append(sidebar, work);

      const footer = make('div', 'gpm-footer');

      status = make(
        'div',
        'gpm-status',
        t(
          'Prêt à modifier.',
          'Ready to edit.'
        )
      );

      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');

      publishButton = btn(
        t(
          'Publier les photos',
          'Publish photos'
        ),
        publish,
        'primary'
      );

      footer.append(status, publishButton);

      dialog.append(header, body, footer);

      document.body.append(dialog);

      dialog.showModal();

      renderList();
      setupDragging();
      setMode('desktop');

      const previewUrl = new URL(location.href);

      previewUrl.searchParams.set(
        'gcogPhotoPreview',
        '1'
      );

      previewUrl.hash = '';

      iframe.addEventListener('load', () => {

        loadedFrame = true;

        sendPreview();

        const currentDialog = dialog;

        setTimeout(() => {

          if (
            dialog === currentDialog &&
            dialog?.open &&
            !metrics
          ) {

            say(t(
              'Aperçu non disponible. Actualisez la page avant de publier.',
              'Preview unavailable. Refresh the page before publishing.'
            ), true);
          }

        }, 10000);
      });

      iframe.src = previewUrl.href;

      if ('ResizeObserver' in window) {

        resizeObserver = new ResizeObserver(
          resizePreview
        );

        resizeObserver.observe(work);

      } else {

        window.addEventListener(
          'resize',
          resizePreview
        );
      }

      resizePreview();

    } catch (error) {

      alert(error.message || String(error));

    } finally {

      busy = false;
      opener.disabled = false;
    }
  }


  /* PREVIEW COMMUNICATION */

  window.addEventListener('message', event => {

    if (
      event.origin !== origin ||
      !iframe ||
      event.source !== iframe.contentWindow ||
      event.data?.channel !== CHANNEL
    ) return;

    if (event.data.type === 'ready') {

      loadedFrame = true;

      sendPreview();
    }

    if (
      event.data.type === 'metrics' &&
      event.data.rowId === draft[selected]?.id &&
      event.data.mode === editMode
    ) {

      metrics = event.data.geometry;
    }
  });

  window.addEventListener(
    'beforeunload',
    event => {

      if (dirty || busy && dialog?.open) {

        event.preventDefault();

        event.returnValue = '';
      }
    }
  );


  /* INITIALIZE SUPABASE */

  async function init() {

    if (!window.supabase?.createClient) {

      await new Promise((resolve, reject) => {

        const script =
          document.createElement('script');

        script.src =
          'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';

        script.onload = resolve;
        script.onerror = reject;

        document.head.append(script);
      });
    }

    db = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_KEY
    );

    try {

      publicRecord = await fetchRecord();

      renderSlides(publicRecord.slides);

    } catch (error) {

      console.warn(
        'GCOG existing homepage slideshow retained:',
        error.message || error
      );
    }

    try {

      const {data} = await db.auth.getSession();

      if (
        data.session &&
        await authorized()
      ) {

        publicManagerButton();
      }

    } catch (error) {

      console.warn(
        'GCOG photo editor authentication:',
        error.message || error
      );
    }
  }

  init().catch(error => {

    console.warn(
      'GCOG photo manager could not load:',
      error.message || error
    );
  });

})();
