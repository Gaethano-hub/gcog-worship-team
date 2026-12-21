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
      const deep=key==="newyear"?"#49091f":light?title:bg;
      const rich=key==="newyear"?"#841d3b":"color-mix(in srgb,"+deep+" 86%,#fff)";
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
        html body :where(header,footer,#navigation) :is(a,span,button,.brand,.brand-name,h3,p){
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
          /* Keep the full slideshow frame and each positioned photo feathered. */
          html body main .photo-container,
          html body main .photo-container.gcog-managed,
          html body main .photo-container img:is(.team-photo,.gcog-managed-photo){
            --fade-x:linear-gradient(90deg,transparent,#0004 3%,#000c 7%,#000 12%,#000 89%,#000c 94%,#0004 98%,transparent);
            --fade-y:linear-gradient(180deg,transparent,#0008 4%,#000 10%,#000 78%,#000d 84%,#0005 94%,transparent 100%);
            -webkit-mask-image:var(--fade-x),var(--fade-y)!important;
            -webkit-mask-composite:source-in!important;
            mask-image:var(--fade-x),var(--fade-y)!important;
            mask-composite:intersect!important;
            mask-repeat:no-repeat!important;
            mask-size:100% 100%!important;
            box-shadow:none!important;border:0!important;outline:0!important
          }
          html body main .photo-container.gcog-managed {background:transparent!important}
          html body main .photo-container.gcog-managed::after {background:none!important}
          html body main .photo-container img:is(.team-photo,.gcog-managed-photo){
            --fade-x:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);
            --fade-y:linear-gradient(transparent,#000 5%,#000 90%,transparent)
          }
          html body footer{
            background:${deep}!important;border-top:1px solid #d9b676!important;
            font-size:clamp(12px,1vw,15px)!important;letter-spacing:.055em!important;
            line-height:1.7!important;padding:20px 14px!important
          }
          html body footer,html body footer :is(.footer-text,span,a,p,small){
            color:#fff9ec!important;-webkit-text-fill-color:currentColor!important;opacity:1!important
          }
          html body footer :is(.footer-text,span,a,p,small){background:none!important}
          html body footer span.footer-divider{color:#f7d997!important}
          html body header a.login,html body header a.login *{
            color:${button}!important;-webkit-text-fill-color:currentColor!important
          }
          html body #gcogBirthday.gcog-birthday{
            background:linear-gradient(115deg,${deep},${rich} 52%,${deep})!important;
            border:1px solid #dbb773!important;border-radius:20px!important;
            outline:1px solid #e3c18066!important;outline-offset:-7px;
            box-shadow:0 10px 26px #37081926!important;
            width:min(92%,1300px)!important;box-sizing:border-box;
            margin:20px auto 32px!important;padding:clamp(24px,2.5vw,38px) 12px!important
          }
          html body #gcogBirthday.gcog-birthday .gcog-birthday-content,
          html body #gcogBirthday.gcog-birthday .gcog-birthday-content *{
            color:#fff9ec!important;-webkit-text-fill-color:currentColor!important
          }
          html body #gcogBirthday.gcog-birthday .gcog-birthday-content :is(.gcog-birthday-label,#gcogBirthdayTitle,#gcogBirthdayDate){
            color:#ffe1a7!important
          }
          html body #gcogBirthday.gcog-birthday #gcogBirthdayClock>.gcog-birthday-unit:not([hidden]):not(:empty),
          html body #gcogBirthday.gcog-birthday #gcogBirthdayReplay{
            background:linear-gradient(145deg,#fff9ec,#f8deb0)!important;
            outline-color:#e5c07b!important;color:#561026!important
          }
          html body #gcogBirthday.gcog-birthday #gcogBirthdayClock>.gcog-birthday-unit *{
            color:#561026!important
          }
          html body #gcogBirthday .gcog-birthday-message{margin:15px auto 0!important}
          html body main .quick-links .quick-card .icon-box{
            width:clamp(54px,5vw,72px)!important;height:clamp(54px,5vw,72px)!important;
            display:grid!important;place-items:center;border-radius:50%!important;
            margin:0 auto 10px!important;box-sizing:border-box;
            background:linear-gradient(145deg,${rich},${deep})!important;
            color:#ffe5b0!important;border:1px solid #d5ac61!important;
            box-shadow:0 4px 12px #350a1b22,inset 0 0 0 3px ${deep},inset 0 0 0 4px #f5d59c55!important
          }
          html body main .quick-links .quick-card .icon-box svg{
            width:52%!important;height:52%!important;color:#ffe5b0!important;stroke:currentColor!important
          }
          @media(max-width:600px){
            html body #gcogBirthday.gcog-birthday{width:94%!important;padding-inline:8px!important}
            html body #gcogBirthday.gcog-birthday #gcogBirthdayClock{gap:10px!important}
            html body #gcogBirthday.gcog-birthday .gcog-balloon{opacity:.3;width:26px;height:34px}
            html body main .quick-links .quick-card{justify-content:flex-start!important}
          }
        `:''}
        html:root,html body{
          --muted:${light?"#503744":"#f0e2d4"}!important;
          --read-panel:${light?"#fffbf4":"#211922"};
          --read-field:${light?"#fffefa":"#17141c"};
          --read-fg:${ink};
          --read-accent:${light?"#62152d":"#ffe2a6"};
        }
        html body header :is(.brand,.brand-name,a) small,html body header small{color:${ink}!important}
        html body #about.about::after{
          background:linear-gradient(transparent 0%,${deep}cc 23%,${deep}c9 73%,${deep}66 91%,transparent)!important
        }
        ${!route.home?`
        html body :is(.auth-container,.admin,.celebration,.notification-panel,.notifications-panel,.modal-content,
           .form-card,.welcome,.glass,.panel,.profile-card,.event-card,.content-card,.album-card,
           .announcement-card,.prayer-card,.song-card,.document-card,.member-card,.notification-item,
           .resource-card,.upcoming-card,.empty-state,.history-ending,.history-origin,.history-chapter,.faq,
           dialog:not(#gcogStudio,#gsStudio,#gcogBirthdayPopup):not(:has(video,.viewer-image))) {
          background:var(--read-panel)!important;color:var(--read-fg)!important;border-color:${gold}88!important
        }
        html body :is(.page-heading,.intro,.hero,.welcome,.subtitle,.section-heading,.empty-state,
          .auth-container,.admin,.celebration,.panel,.glass,.form-card,.content-card,.faq,.history-origin,
          .history-chapter,.upcoming-card,.history-ending,.privacy-note,.upload-box,.notification-panel,
          dialog:not(#gcogStudio,#gsStudio,#gcogBirthdayPopup):not(:has(video,.viewer-image)))
          :is(h1,h2,h3,h4,p,label,small,summary,.eyebrow,.subtitle,.verse,.otp-divider,.forgot,.dialog-description),
        html body :is(.subtitle,.session-info,.session-info span,.announcement-content,.card-content,.content-card p,
          .event-description,.file-name,.history-editorial p,.next-info p,.privacy-note p,.prayer-content,
          .stat p,.stat span,.sunday-preview-date,.badge.draft,.badge.information,.badge.urgent,.empty,.status,.legend-item,.event-meta,.date,.author,.voice,.profile-email,
          .file-meta,.description,.privacy-note,.notification-message,.notification-footer,.notification-empty,
          .push-settings-status,.sunday-empty,.sunday-color-english,.daily-reflection,.reflection,.photo-help,
          .field,.form-group,.checkbox-row,.checkbox-option,.card-date,.admin h2,.error,.message.error,
          .otp-button,.tab,.action.secondary,.outline-button,.close-button,.small-button,.history-kicker,
          .history-chapter-number,.history-member-count,.history-member-label){
          color:var(--read-fg)!important;text-shadow:none!important
        }
        html body :is(.intro,.hero,.page-heading,.auth-container,.welcome) :is(h1,h2,.eyebrow){
          color:var(--read-accent)!important
        }
        html body :is(.tab,.outline-button,.small-button,.action.secondary,.close-button,.otp-button,
          .status,.language button,.notification-bell,.menu-button,.gcog-home-button){
          color:var(--read-fg)!important;background:var(--read-panel)!important;border-color:${gold}!important
        }
        html body :is(.tab.active,.btn.primary,.primary,.admin-button,.gold-button,.day.today .day-number,
          .media-filter.active,.support-button.supported,.language button.active,.logout,.login,
          .approve,.video-play,.push-settings-button,.reject,.btn.danger,.delete-button),
        html body :is(.tab.active,.btn.primary,.primary,.admin-button,.gold-button,.day.today .day-number,
          .media-filter.active,.support-button.supported,.language button.active,.logout,.login,
          .approve,.video-play,.push-settings-button,.reject,.btn.danger,.delete-button) :is(span,small,strong){
          color:${button}!important;background:${a}!important;-webkit-text-fill-color:currentColor!important
        }
        html body #notice button{background:${a}!important;color:${button}!important}
        html body :is(.badge.urgent,.badge.draft,.badge.information,.badge.success,.message.error,.message.success){
          background:var(--read-panel)!important;color:var(--read-fg)!important
        }
        html body .message.error{border-left:4px solid #c64756!important}
        html body .message.success{border-left:4px solid #3f9871!important}
        html body :is(.reject,.btn.danger,.delete-button),html body :is(.reject,.btn.danger,.delete-button) :is(span,strong,small){background:#821c32!important;color:#fff!important}
        html body :is(.approved,.published,.status.approved){color:#114f33!important;background:#e5faeb!important}
        html body :is(.pending,.status.pending){color:#5d3507!important;background:#fff0cb!important}
        html body :is(.rejected,.status.rejected){color:#74122a!important;background:#ffe9ec!important}
        html body :is(.initials,#initials,.viewer-loading,#viewerLoading,.history-portrait figcaption,.history-portrait figcaption span,.history-portrait figcaption strong){
          color:#fffaf0!important;background:#41132a!important
        }
        html body :is(input:not([type=checkbox],[type=radio],[type=range],[type=color],[type=hidden],[type=submit],[type=button],[type=image]),textarea,select,option){
          color:var(--read-fg)!important;background:var(--read-field)!important;
          -webkit-text-fill-color:currentColor!important;caret-color:currentColor;
          border-color:${light?"#896c76":"#c5a9ab"}!important;color-scheme:${light?"light":"dark"}
        }
        html body :is(input,textarea)::placeholder{
          color:${light?"#654d56":"#d6c9d0"}!important;opacity:1!important;-webkit-text-fill-color:currentColor!important
        }
        html body :is(button,a,input,select,textarea):focus-visible{outline:3px solid var(--read-accent);outline-offset:3px}
        ${doc.location.pathname.endsWith("/presences.html")?"html body h1,html body h2{color:var(--read-accent)!important}":""}
        html body footer,html body footer :is(span,p,small,a){color:var(--read-fg)!important}
        `:''}
        html body #memberPage header,html body #cinematicNav{
          background:var(--read-panel)!important;color:var(--read-fg)!important
        }
        html body #memberPage header .brand :is(h2,span),html body #memberPage header a,
        html body #memberPage header button,html body #memberPage header svg,
        html body #cinematicNav :is(a,button,span,svg){
          color:var(--read-fg)!important;opacity:1!important
        }
        html body #memberPage header :is(#logoutButton,button[aria-pressed=true]),
        html body #memberPage header :is(#logoutButton,button[aria-pressed=true]) :is(span,svg){
          background:${a}!important;color:${button}!important;-webkit-text-fill-color:currentColor!important
        }
        html body #memberPage :is(.sunday-preview,.cinematic-inspiration,.menu-item){
          background:var(--read-panel)!important;color:var(--read-fg)!important
        }
        html body #memberPage :is(.sunday-preview,.cinematic-inspiration,.menu-item)
        :is(.eyebrow,.verse,.reference,h2,h3,p,a,small,.sunday-empty,.sunday-preview-date,.sunday-color-english){
          color:var(--read-fg)!important;text-shadow:none!important
        }
        html body #memberPage .menu-item h3{font-size:clamp(11px,1.2vw,17px);font-weight:600}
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
