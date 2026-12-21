;(() => {
  if(window.gcogSilk)return;
  window.gcogSilk=window.gcogColorFix=true;
  const themes={
    original:"064638 f3d693 ✦",
    aurora:"392847 f2d9aa ✧",
    christmas:"630e27 f9daa0 ❄",
    easter:"ded2f3 493164 ❀",
    thanks:"542e20 f6c990 ❧",
    newyear:"f7eedf 720f27 ✦",
    love:"e1adba 621930 ♥",
    birthday:"492067 ffe2a8 ✶"
  };
  themes.thanksgiving=themes.thanks;
  const old={"073f45":"aurora","073d30":"christmas","544573":"easter",
    "683d29":"thanks","142447":"newyear","673949":"love","3b2c54":"birthday"};
  const date=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"America/New_York"}).format(new Date());
  const valid=x=>/^#[a-f0-9]{6}$/i.test(x);
  function bright(c){
    const [r,g,b]=c.slice(1).match(/../g).map(x=>parseInt(x,16));
    return .299*r+.587*g+.114*b>150;
  }
  function select(c){
    const day=date(),p={...c.home};
    const s=c.seasons?.find(x=>x?.from<=day&&day<=x.until);
    return s?{...p,theme:s.theme,bg:null,accent:null}:p;
  }
  const pages=[
    'index','dimanche','priere','membre','communaute','anniversaires','calendrier',
    'histoire','ministere','equipe','galerie','annonces','chants',
    'documents','inspiration','croissance','profil','connexion','presences',
    'repetitions','admin','gestion-site','tenues','programmes','notifications'
  ];
  const aliases={disponibilites:'presences',repetition:'repetitions',programme:'programmes',
    reglement:'documents',organisation:'dimanche','notifications-admin':'notifications'};
  function pattern(doc, target){
    const route=(doc.location?.pathname||'').split('/').pop().replace(/\.html?$/i,'').toLowerCase();
    const slug=target||(doc!==document?(doc.querySelector('#memberPage')?'membre':'index'):route||'index');
    let n=pages.indexOf(aliases[slug]||slug);
    if(n<0)n=1+Array.from(slug).reduce((hash,ch)=>(hash*31+ch.charCodeAt(0))%24,0);
    const home=n===0;
    const k=(n-1)%6;
    return {
      home,code:n,
      art:n?'gcog-motifs.png':'gcog-ivoire.png',
      size:n?'204% 308%':'112% 133%',
      pos:n?((k%2?'99%':'1%')+' '+['.65%','50%','99.35%'][Math.floor(k/2)]):'center 25%',
      transform:n?['none','scaleX(-1)','scaleY(-1)','scale(-1)'][Math.floor((n-1)/6)]:'none'
    };
  }
  const previews=new WeakMap();
  window.gcogFabricStudio={
    sample(slug,config){
      const r=pattern(document,slug);
      const p=select(config);
      const bg=valid(p.bg)?p.bg:"#"+(Object.hasOwn(themes,p.theme)?themes[p.theme]:themes.original).split(" ")[0];
      return {...r,bg,mode:bg.toLowerCase()==="#f7eedf"?"normal":bright(bg)?"multiply":"overlay",opacity:bg.toLowerCase()==="#f7eedf"?1:bright(bg)?.78:.86};
    },
    preview(doc, config){
      if(!doc?.body||doc===document)return;
      if(!previews.has(doc))previews.set(doc,install(doc));
      previews.get(doc)(select(config));
    }
  };
  function year(){
    const day=date();
    return +day.slice(0,4)+(day.slice(5,7)==='12'?1:0);
  }
  function install(doc){
    const win=doc.defaultView;
    const css=doc.createElement("style");
    doc.head.append(css);
    let route=pattern(doc);
    const layer=doc.createElement("div");
    layer.id="gcogFabric";
    layer.setAttribute("aria-hidden","true");
    doc.body.append(layer);
    const legacy=doc.getElementById("gcog-color-fix");if(legacy)legacy.disabled=true;
    const logo=route.home&&doc.querySelector(".hero-content .main-logo");
    const greeting=doc.createElement("div");
    greeting.id="gcogGreeting";
    const letter=doc.createElement("img");
    letter.alt="Bonne année 2027";
    const fallback=doc.createElement("span");
    letter.onerror=()=>{letter.hidden=true;fallback.hidden=false};
    greeting.append(letter,fallback);
    if(logo)logo.before(greeting);
    const hero=route.home&&doc.querySelector("main .hero");
    const align=()=>{
      if(!hero)return;
      const main=hero.closest("main");
      const top=hero.getBoundingClientRect().bottom-main.getBoundingClientRect().top;
      main.style.setProperty("--gcog-photo-top",Math.max(0,top-win.innerWidth*.66)+"px");
    };
    if(hero&&win.ResizeObserver){
      const observer=new win.ResizeObserver(align);
      observer.observe(hero);
      observer.observe(hero.closest("main"));
    }
    let p={};
    function draw(options){
      p=options;
      route=pattern(doc);
      const key=Object.hasOwn(themes,p.theme)?p.theme:"original";
      const [base,accent]=themes[key].split(" ");
      const bg=valid(p.bg)?p.bg:"#"+base;
      const a=valid(p.accent)?p.accent:"#"+accent;
      const light=bright(bg),ink=light?"#331823":"#fffaf0";
      const title=bright(a)===light?ink:a;
      const button=bright(a)?"#24151b":"#fff";
      const gold=light?"#af793b":"#efd093";
      const card=light?"#fffcf3e8":"#120917b8";
      const occasion=key==="newyear"&&!!logo;
      const en=/^en/i.test(doc.documentElement.lang);
      const target=year();
      const useArt=occasion&&target===2027&&!en&&light;
      greeting.hidden=!occasion;
      if(useArt&&!letter.getAttribute('src'))letter.src="gcog-2027.png";
      letter.hidden=!useArt||(letter.complete&&!letter.naturalWidth);
      fallback.hidden=!letter.hidden;
      fallback.textContent=(en?'Happy New Year ':'Bonne année ')+target;
      const clear=key==="newyear"&&bg.toLowerCase()==="#f7eedf";
      const crowd=key==="newyear"?a:(light?title:bg);
      css.textContent=`
        html:root,html body{
          --teal:${bg}!important;--dark:${bg}!important;
          --gold:${title}!important;--light-gold:${title}!important;
          --ivory:${ink}!important;--white:${ink}!important
        }
        html:root{background:${bg}!important}
        html body{isolation:isolate;background:transparent!important;color:${ink}!important}
        #gcogFabric,#gcogFabric::before{animation:none!important;transition:none!important}
        html body::before,html body::after,html body .background-photos,html body .background-overlay{display:none!important;animation:none!important}
        html body #gcogAurora,.gcog-theme-layer,.gs-sky{display:none!important}
        html body main,html body #memberPage,html body .dashboard,
        html body .hero,html body #memberPage .hero,html body .about{
          background:transparent!important
        }
        html body header,html body #navigation,html body footer{
          background:${light?"#fff9efed":bg+"ee"}!important;
          color:${ink}!important;border-color:${gold}!important
        }
        html body :is(header,footer,#navigation) :is(a,span,button,.brand,.brand-name,h3,p){
          color:${ink}!important
        }
        html body :is(.quick-card,.verse-card,.panel,.menu-item,.glass,.gs-party,
          .gs-banner,[id*="birthday" i][id*="banner" i],[class*="birthday" i][class*="card" i]){
          background:${card}!important;color:${ink}!important;
          border:1px solid ${gold}99!important;border-radius:18px;
          box-shadow:0 8px 24px #18091618
        }
        html body :is(.quick-card,.panel,.menu-item,.verse-card,.section-heading,.page-heading,.about,.glass)
        :is(h1,h2,h3,h4,p,small,span,.empty-state,.card-text,.verse-heading){
          color:${ink}!important;text-shadow:none!important
        }
        html body :is(.music-notes,.eyebrow,.motto,.reference,.icon-box,.card-link,.panel-heading a,.menu-item svg){
          color:${title}!important;text-shadow:none!important
        }
        html body :is(.gold-button,.admin-button,#gcog-photo-manage,.login,.logout,.gs-count){
          background:${a}!important;color:${button}!important;border:1px solid ${gold}!important
        }
        html body header :is(.login,.logout),html body #navigation a.login{color:${button}!important}
        html body .gold-line{background:${gold}!important}
        html body main .photo-container.gcog-managed::after,html body #memberPage .hero .overlay{
          background:linear-gradient(90deg,${bg}db,transparent 72%)!important;
          opacity:${Math.min(1,.4+(p.strength??40)/100)}!important
        }
        html body .hero-content{
          background:transparent!important;color:${ink}!important;
          padding:clamp(12px,2vw,30px);border-radius:25px;box-sizing:border-box;max-width:100%
        }
        html body .hero-content :is(p,h1,h2,.verse,.subtitle,.date,#dailyVerse){
          color:${ink}!important;text-shadow:none!important;background:transparent!important
        }
        #gcogFabric{
          position:fixed;inset:0;z-index:-22;pointer-events:none;overflow:hidden;
          background:${bg};isolation:isolate
        }
        #gcogFabric::before{
          content:"";position:absolute;inset:0;pointer-events:none
        }
        #gcogFabric::before{
          background:url("${route.art}") ${route.pos}/${route.size} no-repeat;
          transform:${route.transform};filter:${clear?"none":light?"grayscale(1)":"grayscale(1) brightness(.64) contrast(1.9)"};
          mix-blend-mode:${clear?"normal":light?"multiply":"overlay"};
          opacity:${clear?1:light?.78:.86}
        }
        html body #about::before,html body .about::before,html body .bottom-photo{
          background:linear-gradient(${crowd},${crowd}),url("worship-bottom.jpg") center bottom/cover no-repeat!important;
          background-blend-mode:color!important;opacity:1!important;filter:none!important;
          -webkit-mask-image:linear-gradient(transparent,#000 40%)!important;
          mask-image:linear-gradient(transparent,#000 40%)!important
        }
        html body #about::after,html body .about::after{
          background:linear-gradient(transparent,${crowd}b3 28%,${crowd}44 70%,transparent)!important
        }
        html body #about,html body .about{padding-top:clamp(72px,7vw,120px)!important}
        html body #about :is(.eyebrow,h2,p),html body .about :is(.eyebrow,h2,p){
          color:#fff9ec!important;text-shadow:0 1px 7px #220311,0 2px 14px #200011!important
        }
        html body #memberPage #dailyVerse{background:${card}!important;color:${ink}!important;border-color:${gold}!important}
        html body .gcog-event-banner{background:${bg}!important;color:${ink}!important}
        html body .gcog-event-countdown{color:${title}!important}
        html body :is(.page-heading,.section-heading,.dashboard,.hero-content) :is(h1,h2){font-family:"Cormorant Garamond",Georgia,serif}
        html body .background-overlay{background:${bg}80!important}
        html body :is(.glass,.menu-item) :is(.gold-button,.admin-button) *{color:${button}!important}
        html body #gcogBirthday [class*="balloon" i]:not([class*="balloons" i]){
          background:radial-gradient(ellipse at 30% 20%,#ffffffaa,transparent 17%),radial-gradient(ellipse at 35% 40%,${gold},${a} 90%)!important
        }
        html body #gcogBirthday [class*="balloon" i]:nth-child(even):not([class*="balloons" i]){
          background:radial-gradient(ellipse at 35% 35%,#fffdf3,#f4d899 45%,#a27632)!important
        }
        html body .about h2,html body .verse-heading{font-family:"Cormorant Garamond",Georgia,serif!important;font-style:italic}
        html body #memberPage .hero-content{background:radial-gradient(ellipse,${bg}ed 5%,${bg}be 55%,transparent 75%)!important}
        html body #memberPage .hero .overlay{background:linear-gradient(90deg,${bg}cc,transparent 75%)!important}
        html body header .login *,html body header .logout *,html body .gold-button *{color:${button}!important}
        html body .verse-card small{background:${a}!important;color:${button}!important}
        html body #gcogBirthday,html body .gcog-birthday{
          background:radial-gradient(ellipse,${bg}f7 0%,${bg}70 55%,transparent 75%)!important;
          color:${title}!important;border:none!important;border-radius:0!important;
          box-shadow:none!important;min-height:0!important;
          padding:clamp(16px,2vw,32px) 2%!important;margin:12px auto 24px!important
        }
        #gcogBirthday::before,#gcogBirthday::after{background:transparent!important}
        html body #gcogBirthday .gcog-birthday-content,
        html body #gcogBirthday .gcog-birthday-content *{
          color:${title}!important;text-shadow:none!important;-webkit-text-fill-color:currentColor!important
        }
        html body #gcogBirthday #gcogBirthdayTitle{
          font:italic 600 clamp(24px,3vw,52px)/1.1 "Cormorant Garamond",Georgia,serif!important;
          margin:4px auto!important
        }
        html body #gcogBirthday #gcogBirthdayClock{
          justify-content:center;gap:clamp(9px,1.25vw,20px)!important;
          margin:12px auto!important
        }
        html body #gcogBirthday #gcogBirthdayClock > :not([hidden]):not(:empty){
          background:linear-gradient(145deg,${a},${a}e8)!important;border-radius:50%!important;
          border:1px solid ${gold}!important;outline:1px solid ${gold};outline-offset:2px;
          display:flex;flex-direction:column;justify-content:center;align-items:center;
          width:clamp(52px,6.4vw,92px)!important;height:clamp(52px,6.4vw,92px)!important;
          min-width:0!important;padding:0!important;box-sizing:border-box
        }
        html body #gcogBirthday #gcogBirthdayClock > *,html body #gcogBirthday #gcogBirthdayClock > * *{
          color:${button}!important;-webkit-text-fill-color:currentColor!important;letter-spacing:0!important
        }
        #gcogBirthday #gcogBirthdayClock > * > :first-child{font-size:clamp(18px,2.1vw,32px)!important}
        #gcogBirthday #gcogBirthdayClock > * > :last-child{font-size:clamp(7px,.68vw,10px)!important}
        #gcogGreeting[hidden],#gcogGreeting [hidden]{display:none!important}
        #gcogGreeting img{width:100%;max-width:570px;display:block;margin:auto}
        #gcogGreeting span{font:italic 600 clamp(42px,6vw,105px)/1 "Cormorant Garamond",Georgia,serif;color:${title}}
        ${occasion?'html body .hero-content .main-logo{display:none!important}':''}
        ${route.home?`
          html body main .hero{min-height:clamp(425px,43vw,740px)!important;align-items:center!important;padding:2vw 3vw!important}
          html body main .hero .hero-content{width:40%!important;text-align:center;padding:0!important;background:none!important;box-shadow:none!important;margin:0!important}
          html body main .hero-content .main-logo{max-width:min(380px,100%)!important}
          html body main .hero .motto{color:${title}!important;letter-spacing:.23em!important;margin:1.5vw 0!important}
          html body main .hero .hero-description{font-size:clamp(17px,1.6vw,27px)!important}
          html body main .hero .cross{display:none!important}
          html body main .hero .gold-button{font:italic 600 clamp(19px,2vw,34px)/1.2 "Cormorant Garamond",Georgia,serif!important;
            border:2px solid ${gold}!important;box-shadow:0 2px 8px #38071922!important}
          html body main .photo-container,html body main .photo-container.gcog-managed{
            inset:0 0 auto auto!important;width:57%!important;height:clamp(425px,43vw,740px)!important;
            -webkit-mask-image:linear-gradient(90deg,transparent,#000 9%,#000 92%,transparent)!important;
            mask-image:linear-gradient(90deg,transparent,#000 9%,#000 92%,transparent)!important
          }
          html body main .photo-container img{
            -webkit-mask-image:linear-gradient(transparent,#000 7%,#000 80%,transparent)!important;
            mask-image:linear-gradient(transparent,#000 7%,#000 80%,transparent)!important;
            filter:none!important
          }
          html body main .photo-container::after,html body main .photo-container.gcog-managed::after{
            background:linear-gradient(90deg,${bg}66,transparent 32%)!important
          }
          html body main .photo-container .gcog-managed-photo.is-active{opacity:1!important}
          html body main .quick-links{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(130px,1fr))!important;gap:8px!important;margin:1vw auto 3vw!important}
          html body main .quick-links .quick-card{
            display:flex!important;flex-direction:column!important;align-items:center!important;
            justify-content:center!important;padding:10px 2px!important;min-height:100px!important;
            text-align:center!important;background:none!important;border:none!important;box-shadow:none!important
          }
          html body main .quick-links .quick-card:hover{background:${card}!important}
          html body main .quick-card .icon-box,html body main .quick-card .icon-box svg{
            width:44px!important;height:44px!important;color:${title}!important;
            background:transparent!important;border:0!important;box-shadow:none!important
          }
          html body main .quick-links .quick-card h2{
            font:700 clamp(14px,1.28vw,22px)/1.2 "Cormorant Garamond",Georgia,serif!important;
            text-transform:uppercase;color:${title}!important;letter-spacing:.03em!important
          }
          html body main .quick-card .card-text p,html body main .quick-card .card-link,html body main .music-decoration{display:none!important}
          html body main .dashboard :is(.verse-card,.panel){
            outline:1px solid ${gold}99;outline-offset:-5px;border-color:${gold}!important;
            background:${card}!important;text-align:center;padding:14px!important
          }
          html body main .dashboard :is(.verse-heading,.panel-heading h2){
            font:italic 600 clamp(23px,2.35vw,44px)/1.1 "Cormorant Garamond",Georgia,serif!important;
            color:${title}!important
          }
          html body main .dashboard .panel-heading{flex-wrap:wrap}
          html body main .dashboard .verse-card small{color:${button}!important}
          html body main .photo-container img.gcog-managed-photo{
            -webkit-mask-image:linear-gradient(transparent,#000 7%,#000 84%,transparent),linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)!important;
            -webkit-mask-composite:source-in!important;
            mask-image:linear-gradient(transparent,#000 7%,#000 84%,transparent),linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)!important;
            mask-composite:intersect!important
          }
          html body footer,html body footer span{background:${a}!important;color:${button}!important}
          @media(max-width:850px){
            html body main .hero{padding:24px 5% 68vw!important;min-height:0!important;justify-content:center!important}
            html body main .hero .hero-content{width:100%!important;max-width:490px!important}
            #gcogGreeting img{max-width:min(74vw,360px)}
            html body main .hero .hero-description{font-size:17px!important;margin:12px auto!important}
            html body main .hero .gold-button{margin:10px auto!important}
            html body main .photo-container,html body main .photo-container.gcog-managed{
              width:100%!important;height:66vw!important;top:var(--gcog-photo-top,310px)!important
            }
            html body main .quick-links{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:5px!important}
            html body main .quick-links .quick-card h2{font-size:12px!important;overflow-wrap:anywhere}
            html body main .quick-links .quick-card{min-height:88px!important}
            html body main .quick-card .icon-box svg{width:32px!important;height:32px!important}
          }
        `:''}
      `;
      align();
    }
    const redraw=()=>draw(p);
    doc.addEventListener("visibilitychange",redraw);
    win.addEventListener("resize",redraw);
    return draw;
  }
  function start(){
    const apply=install(document);
    let config={},revision=-1,day=date();
    async function load(){
      try{
        const res=await fetch("https://abijugtncrypyuqueoxw.supabase.co/rest/v1/gcog_design?slot=eq.live&select=config,revision",{
          headers:{apikey:"sb_publishable_Soze6IRzsi5XNKH42uLnJA_sLRPx_wq"},cache:"no-store"
        });
        if(!res.ok)throw Error(res.status);
        const [row]=await res.json();
        if(!row){if(revision===-1)apply({});return} if(row.revision<revision)return;
        revision=row.revision;
        config=row.config||{};
        apply(select(config));
      }catch(e){if(revision===-1) apply({});console.warn("Thème indisponible",e)}
    }
    apply({});
    load();
    document.addEventListener("close",e=>{
      if(e.target.matches?.("#gcogStudio,#gsStudio"))load();
    },true);
    window.addEventListener("pageshow",e=>{if(e.persisted)load()});
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)load()});
    setInterval(()=>{if(day!==date()){day=date();apply(select(config))}},60000);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);
  else start();
})();

