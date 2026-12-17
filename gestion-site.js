/* GCOG — Gestion du site */

(() => {
  'use strict';

  if (window.gcogSiteManagerLoaded) return;
  window.gcogSiteManagerLoaded = true;

  const URL = 'https://abijugtncrypyuqueoxw.supabase.co';
  const KEY = 'sb_publishable_Soze6IRzsi5XNKH42uLnJA_sLRPx_wq';
  const TABLE = 'site_homepage_content';

  const fields = [
    ['motto','Devise','Motto',120,'.hero-content .motto'],
    ['welcome','Texte d’accueil','Welcome text',500,'.hero-content .hero-description'],
    ['mission_title','Titre de la mission','Mission title',150,'#about h2'],
    ['mission','Notre mission','Our mission',1500,'#about p']
  ];

  const isHome =
    !!document.querySelector('.hero-content .motto') &&
    !!document.querySelector('#about');

  const member = document.getElementById('memberPage');

  const isAdminPage = location.pathname.endsWith('/admin.html');

  const lang = () => {
    try {
      return document.documentElement.lang === 'en' ||
        localStorage.getItem('gcog_language') === 'en'
        ? 'en' : 'fr';
    } catch {
      return document.documentElement.lang === 'en'
        ? 'en' : 'fr';
    }
  };

  const t = (fr,en) => lang()==='en' ? en : fr;

  const el = (tag,cls,txt) => {
    const e = document.createElement(tag);
    if(cls) e.className = cls;
    if(txt != null) e.textContent = txt;
    return e;
  };

  const button = (txt,fn,cls='') => {
    const b = el('button',cls,txt);
    b.type = 'button';
    b.addEventListener('click',fn);
    return b;
  };

  let client, dialog, opener, saved;
  let dirty = false;
  let busy = false;

  /* SUPABASE CONNECTION */

  async function loadClient(){

    if(typeof db !== 'undefined' && db?.auth && db?.from){
      return db;
    }

    if(!window.supabase?.createClient){

      await new Promise((resolve,reject)=>{

        const s = el('script');

        s.src =
          'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';

        s.onload = resolve;
        s.onerror = reject;

        document.head.append(s);

      });

    }

    return window.supabase.createClient(URL,KEY);

  }

  /* ADMIN SECURITY */

  async function authorized(){

    const {
      data:{user},
      error
    } = await client.auth.getUser();

    if(error || !user) return false;

    const {
      data:profile,
      error:pe
    } = await client
      .from('profiles')
      .select('status')
      .eq('id',user.id)
      .maybeSingle();

    if(pe || profile?.status !== 'approved'){
      return false;
    }

    const {
      data:role,
      error:re
    } = await client.rpc('is_admin');

    return !re && role === true;

  }

  async function read(){

    const {data,error} = await client
      .from(TABLE)
      .select('*')
      .eq('id',1)
      .single();

    if(error) throw error;

    return data;

  }

  /* HOMEPAGE CONTENT */

  function applyHome(row){

    if(!isHome || !row) return;

    for(const [key,,,,selector] of fields){

      const target =
        document.querySelector(selector);

      if(
        target &&
        typeof row[key+'_'+lang()] === 'string'
      ){

        target.textContent =
          row[key+'_'+lang()];

      }

    }

  }

  /* DESIGN */

  function installStyles(){

    const style = el('style');

    style.textContent = `

      #gcog-site-launch {
        display:inline-flex;
        align-items:center;
        justify-content:center;
        gap:8px;
        background:#d4b477;
        color:#103b40;
        border:1px solid #d4b477;
        border-radius:10px;
        padding:13px 20px;
        font:600 12px Montserrat,Arial,sans-serif;
        cursor:pointer;
        margin:10px;
      }

      #gcog-site-launch.gsm-fixed {
        position:fixed;
        bottom:22px;
        right:20px;
        z-index:10002;
      }

      #gcog-site-dialog {
        position:fixed;
        inset:0;
        margin:auto;
        transform:none;
        width:min(1000px,96vw);
        max-width:none;
        max-height:94dvh;
        overflow:auto;
        background:#0c292e;
        color:#f7f3e9;
        border:1px solid #c6aa72;
        border-radius:22px;
        padding:0;
        text-align:left;
        font:13px/1.6 Montserrat,Arial,sans-serif;
        box-shadow:0 25px 80px #0008;
      }

      #gcog-site-dialog * {
        box-sizing:border-box;
      }

      #gcog-site-dialog::backdrop {
        background:#061b1ee0;
        backdrop-filter:blur(6px);
      }

      #gcog-site-dialog .gsm-head {
        position:sticky;
        top:0;
        z-index:3;
        background:#0c292e;
        display:flex;
        justify-content:space-between;
        align-items:center;
        border-bottom:1px solid #d4b47740;
        padding:18px 24px;
        gap:10px;
      }

      #gcog-site-dialog h2,
      #gcog-site-dialog h3 {
        font-family:Georgia,serif;
        color:#f1ddb0;
        margin:0;
      }

      #gcog-site-dialog h2 {
        font-size:28px;
      }

      #gcog-site-dialog h3 {
        font-size:21px;
        margin:0 0 10px;
      }

      #gcog-site-dialog .gsm-body {
        padding:24px;
        display:grid;
        gap:24px;
      }

      #gcog-site-dialog .gsm-links {
        display:grid;
        grid-template-columns:
          repeat(auto-fit,minmax(180px,1fr));
        gap:10px;
      }

      #gcog-site-dialog a,
      #gcog-site-dialog button {
        font:600 12px/1.5 Montserrat,Arial,sans-serif;
        display:inline-flex;
        align-items:center;
        justify-content:center;
        text-decoration:none;
        color:#f5e5c4;
        background:#ffffff08;
        border:1px solid #d4b47765;
        border-radius:10px;
        padding:12px;
        cursor:pointer;
        margin:0;
        white-space:normal;
      }

      #gcog-site-dialog a:hover,
      #gcog-site-dialog button:hover {
        background:#d4b47726;
      }

      #gcog-site-dialog button.gsm-primary {
        background:#d4b477;
        color:#103b40;
      }

      #gcog-site-dialog button:disabled {
        opacity:.5;
        cursor:wait;
      }

      #gcog-site-dialog .gsm-form {
        display:grid;
        grid-template-columns:1fr 1fr;
        gap:14px;
      }

      #gcog-site-dialog fieldset {
        border:1px solid #d4b47755;
        border-radius:14px;
        padding:16px;
        min-width:0;
      }

      #gcog-site-dialog legend {
        color:#f1ddb0;
        padding:0 6px;
        font-weight:700;
      }

      #gcog-site-dialog label {
        display:block;
        font-size:11px;
        color:#e8dcc3;
        margin:9px 0 4px;
      }

      #gcog-site-dialog input,
      #gcog-site-dialog textarea {
        width:100%;
        background:#103b40;
        color:#f7f3e9;
        border:1px solid #d4b47755;
        border-radius:8px;
        padding:10px;
        font:13px/1.5 Montserrat,Arial,sans-serif;
        margin:0;
        resize:vertical;
      }

      #gcog-site-dialog .gsm-preview {
        padding:22px;
        border-radius:14px;
        border:1px solid #d4b47755;
        background:
          radial-gradient(
            ellipse at 100% 10%,
            #d4b47730,
            transparent 60%
          ),
          #103b40;
        text-align:center;
        overflow-wrap:anywhere;
      }

      #gcog-site-dialog .gsm-preview p {
        font:13px/1.6 Montserrat,Arial,sans-serif;
        color:#f7f3e9;
        margin:6px 0 14px;
      }

      #gcog-site-dialog .gsm-actions {
        display:flex;
        gap:8px;
        flex-wrap:wrap;
        align-items:center;
      }

      #gcog-site-dialog .gsm-status {
        font-size:12px;
        color:#e7cb91;
        margin:0;
      }

      #gcog-site-dialog .gsm-error {
        color:#ffbbbb;
      }

      @media(max-width:720px){

        #gcog-site-dialog .gsm-body {
          padding:14px;
        }

        #gcog-site-dialog .gsm-form {
          grid-template-columns:1fr;
        }

        #gcog-site-dialog .gsm-head {
          padding:12px;
        }

        #gcog-site-dialog h2 {
          font-size:22px;
        }

      }

    `;

    document.head.append(style);

  }

  /* PHOTO MANAGER CONNECTIONS */

  function photoLink(page){

    if(
      (page==='membre.html' && member) ||
      (page==='index.html' && isHome)
    ){

      const target =
        document.getElementById('gcog-photo-manage');

      if(target){

        if(close()) target.click();

        return;

      }

    }

    if(close()){

      location.href =
        './'+page+'?gcogOpenPhotoManager=1';

    }

  }

  function directPhoto(){

    if(
      window.parent !== window ||
      !new URLSearchParams(location.search)
        .has('gcogOpenPhotoManager')
    ) return;

    const tryOpen = () => {

      const b =
        document.getElementById('gcog-photo-manage');

      if(!b || b.disabled) return false;

      const clean =
        new window.URL(location.href);

      clean.searchParams
        .delete('gcogOpenPhotoManager');

      history.replaceState(null,'',clean.href);

      b.click();

      return true;

    };

    if(tryOpen()) return;

    const observer = new MutationObserver(()=>{

      if(tryOpen()) observer.disconnect();

    });

    observer.observe(document.body,{

      childList:true,
      subtree:true,
      attributes:true,
      attributeFilter:['disabled']

    });

    setTimeout(()=>{

      observer.disconnect();

      if(
        new URLSearchParams(location.search)
          .has('gcogOpenPhotoManager')
      ){

        const notice = el('p');

        notice.textContent = t(
          'Connectez-vous comme administrateur et vérifiez que le gestionnaire de photos est installé.',
          'Sign in as administrator and check that the photo manager is installed.'
        );

        Object.assign(notice.style,{

          position:'fixed',
          bottom:'110px',
          right:'15px',
          maxWidth:'min(320px,90vw)',
          zIndex:'10002',
          padding:'12px',
          background:'#103b40',
          color:'#f7f3e9',
          border:'1px solid #d4b477',
          borderRadius:'10px'

        });

        document.body.append(notice);

        setTimeout(()=>notice.remove(),8000);

      }

    },15000);

  }

  /* CLOSE MANAGER */

  function close(){

    if(busy) return false;

    if(
      dirty &&
      !confirm(t(
        'Fermer sans publier ?',
        'Close without publishing?'
      ))
    ) return false;

    dirty = false;

    if(dialog){

      dialog.close();
      dialog.remove();
      dialog = null;

    }

    return true;

  }

  /* OPEN MANAGER */

  async function open(){

    if(busy || dialog?.open) return;

    busy = true;

    opener.disabled = true;

    try{

      if(!await authorized()){

        throw Error(t(
          'Accès administrateur requis.',
          'Administrator access required.'
        ));

      }

      saved = await read();

      dialog = el('dialog');

      dialog.id = 'gcog-site-dialog';

      dialog.addEventListener('cancel',e=>{

        e.preventDefault();
        close();

      });

      const head = el('div','gsm-head');

      head.append(

        el(
          'h2',
          '',
          t('Gestion du site','Website management')
        ),

        button(
          t('Fermer','Close'),
          close
        )

      );

      const body = el('div','gsm-body');

      /* QUICK ACCESS */

      const nav = el('section');

      nav.append(

        el(
          'h3',
          '',
          t('Accès rapide','Quick access')
        )

      );

      const links = el('div','gsm-links');

      links.append(

        button(
          t('Photos accueil','Homepage photos'),
          ()=>photoLink('index.html')
        ),

        button(
          t('Photos espace membre','Member photos'),
          ()=>photoLink('membre.html')
        )

      );

      [

        ['Notre Histoire','Our story','histoire.html'],

        ['Notre Ministère','Our ministry','ministere.html'],

        ['Annonces','Announcements','annonces.html'],

        ['Galerie','Gallery','galerie.html'],

        ['Organisation du dimanche','Sunday planning','dimanche.html'],

        ['Administration des membres','Member administration','admin.html']

      ].forEach(([fr,en,page])=>{

        const a = el('a','',t(fr,en));

        a.href = './'+page;

        a.addEventListener('click',e=>{

          e.preventDefault();

          if(close()) location.href = a.href;

        });

        links.append(a);

      });

      nav.append(links);

      body.append(nav);

      /* HOMEPAGE EDITOR */

      const form = el('section');

      form.append(

        el(
          'h3',
          '',
          t(
            'Textes de la page d’accueil',
            'Homepage text'
          )
        )

      );

      const grid = el('div','gsm-form');

      const inputs = {};

      for(const language of ['fr','en']){

        const group = el('fieldset');

        group.append(

          el(
            'legend',
            '',
            language === 'fr'
              ? 'Français'
              : 'English'
          )

        );

        for(const [key,fr,en,max] of fields){

          const k = key+'_'+language;

          const label = el(
            'label',
            '',
            language === 'fr' ? fr : en
          );

          const input = el(

            max>150 ? 'textarea' : 'input'

          );

          input.id = 'gsm-'+k;

          input.maxLength = max;

          input.required = true;

          if(max>150){

            input.rows =
              key==='mission' ? 5 : 3;

          }else{

            input.type = 'text';

          }

          input.value = saved[k] || '';

          label.htmlFor = input.id;

          inputs[k] = input;

          input.addEventListener('input',()=>{

            dirty = true;

            status.textContent = t(

              'Modifications non publiées',

              'Unpublished changes'

            );

            preview();

          });

          group.append(label,input);

        }

        grid.append(group);

      }

      form.append(grid);

      /* CONTENT PREVIEW */

      const previewBox =
        el('div','gsm-preview');

      const previewLanguage =
        el('select');

      for(const [key,name] of [

        ['fr','Français'],

        ['en','English']

      ]){

        const opt = el('option','',name);

        opt.value = key;

        previewLanguage.append(opt);

      }

      previewLanguage.value = lang();

      const preview = () => {

        const l = previewLanguage.value;

        previewBox.replaceChildren(

          el(
            'h2',
            '',
            inputs['motto_'+l].value
          ),

          el(
            'p',
            '',
            inputs['welcome_'+l].value
          ),

          el(
            'h3',
            '',
            inputs['mission_title_'+l].value
          ),

          el(
            'p',
            '',
            inputs['mission_'+l].value
          )

        );

      };

      previewLanguage.addEventListener(
        'change',
        preview
      );

      form.append(

        el(
          'h3',
          '',
          t('Aperçu des textes','Text preview')
        ),

        previewLanguage,

        previewBox

      );

      preview();

      const status = el(

        'p',

        'gsm-status',

        t('Prêt à modifier.','Ready to edit.')

      );

      status.setAttribute('role','status');

      /* PUBLISH */

      const publish = button(

        t(
          'Publier les modifications',
          'Publish changes'
        ),

        async()=>{

          if(busy) return;

          const changes = {};

          for(const [k,input] of Object.entries(inputs)){

            const v = input.value.trim();

            if(!v || v.length > input.maxLength){

              input.focus();

              status.textContent = t(
                'Vérifiez tous les champs.',
                'Check every field.'
              );

              return;

            }

            changes[k] = v;

          }

          if(!confirm(t(

            'Publier ces textes sur la page publique ?',

            'Publish this text to the public homepage?'

          ))) return;

          busy = true;

          publish.disabled = true;

          Object.values(inputs)
            .forEach(input=>input.disabled=true);

          status.textContent = t(
            'Publication…',
            'Publishing…'
          );

          status.classList.remove('gsm-error');

          try{

            if(!await authorized()){

              throw Error(t(

                'Session administrateur requise.',

                'Administrator session required.'

              ));

            }

            const {data,error} = await client

              .from(TABLE)

              .update({

                ...changes,

                revision:Number(saved.revision)+1

              })

              .eq('id',1)

              .eq('revision',saved.revision)

              .select('*')

              .maybeSingle();

            if(error) throw error;

            if(!data){

              throw Error(t(

                'Contenu modifié ailleurs. Fermez et rouvrez.',

                'Changed elsewhere. Close and reopen.'

              ));

            }

            saved = data;

            dirty = false;

            applyHome(data);

            status.textContent = t(

              '✓ Modifications publiées.',

              '✓ Changes published.'

            );

          }catch(error){

            status.textContent =
              error.message || String(error);

            status.classList.add('gsm-error');

          }finally{

            busy = false;

            publish.disabled = false;

            Object.values(inputs)
              .forEach(input=>input.disabled=false);

          }

        },

        'gsm-primary'

      );

      const actions = el('div','gsm-actions');

      const view = el(

        'a',

        '',

        t('Voir l’accueil','View homepage')

      );

      view.href = './index.html';

      view.target = '_blank';

      view.rel = 'noopener';

      actions.append(

        publish,

        view,

        status

      );

      form.append(actions);

      body.append(form);

      dialog.append(head,body);

      document.body.append(dialog);

      dialog.showModal();

    }catch(e){

      alert(e.message || String(e));

    }finally{

      busy = false;

      opener.disabled = false;

    }

  }

  /* INSTALL BUTTON */

  function installButton(){

    if(document.getElementById('gcog-site-launch')){
      return;
    }

    installStyles();

    opener = button(

      t('⚙ Gestion du site','⚙ Website management'),

      open

    );

    opener.id = 'gcog-site-launch';

    const area =
      member?.querySelector('#adminArea');

    if(area){

      area.append(opener);

    }else{

      opener.classList.add('gsm-fixed');

      document.body.append(opener);

    }

  }

  /* INITIALIZATION */

  async function init(){

    client = await loadClient();

    if(isHome){

      try{

        saved = await read();

        applyHome(saved);

        new MutationObserver(()=>{

          applyHome(saved);

        }).observe(document.documentElement,{

          attributes:true,

          attributeFilter:['lang']

        });

        window.addEventListener('storage',e=>{

          if(e.key==='gcog_language'){

            applyHome(saved);

          }

        });

      }catch(e){

        console.warn(
          'GCOG homepage content retained:',
          e.message
        );

      }

    }

    if(window.parent !== window) return;

    if((member || isAdminPage) && await authorized()){

      installButton();

    }

    if(isHome || member){

      directPhoto();

    }

    if(member || isAdminPage){

      client.auth.onAuthStateChange(event=>{

        if(event==='SIGNED_OUT'){

          dirty = false;

          busy = false;

          close();

          opener?.remove();

        }

      });

    }

  }

  window.addEventListener('beforeunload',event=>{

    if(dirty || (busy && dialog?.open)){

      event.preventDefault();

      event.returnValue = '';

    }

  });

  init().catch(e=>{

    console.warn(

      'GCOG site manager:',

      e.message || e

    );

  });

})();
