(() => {
    "use strict";

    const page = location.pathname.split("/").pop();

    const themes = {
        "membre.html": ["#54c5b9", "#357b94", "#d4b477"],
        "dimanche.html": ["#65bdb3", "#347a82", "#e4c58e"],
        "chants.html": ["#49b8bd", "#497d9d", "#d4b477"],
        "priere.html": ["#83c9c0", "#568caa", "#ead5a5"],
        "inspiration.html": ["#69b8ac", "#d4b477", "#e6c99c"],
        "anniversaires.html": ["#4ba6a0", "#c9a365", "#f3dba6"],
        "equipe.html": ["#55b9b3", "#367d92", "#9fcfc5"],
        "communaute.html": ["#43bdb1", "#347d89", "#d4b477"],
        "galerie.html": ["#397e94", "#69b9bc", "#d4b477"],
        "croissance.html": ["#69c4b4", "#538f9f", "#e6cf9d"],
        "calendrier.html": ["#397e86", "#326d80", "#bda575"],
        "documents.html": ["#397c80", "#315e72", "#bda575"],
        "profil.html": ["#5aaba5", "#376d82", "#cbb582"],
        "annonces.html": ["#4b9b99", "#a68c60", "#d4b477"],
        "admin.html": ["#285d65", "#284d60", "#9d885c"]
    };

    const colors = themes[page];
    const modes = {chants:'music', priere:'rays', inspiration:'rays', anniversaires:'particles', calendrier:'waves', documents:'waves', admin:'waves', equipe:'circles', communaute:'circles', galerie:'cinema', croissance:'rays', profil:'calm', annonces:'reflections'};
    const mode = modes[page.replace('.html','')] || 'aurora';

    if (!colors) return;

    function initializeAurora() {

        if (document.getElementById("gcogAurora")) return;

        const style = document.createElement("style");

        style.textContent = `
            body {
                isolation: isolate;
                background-color: #08292e !important;
                background-image: none !important;
            }

            #gcogAurora {
                position: fixed;
                inset: 0;
                z-index: -1;
                overflow: hidden;
                pointer-events: none;
                background: linear-gradient(
                    145deg,
                    #061e29,
                    #103b40,
                    #08292e
                );
            }

            .gcog-aurora-light {
                position: absolute;
                width: 125%;
                height: 60%;
                border-radius: 50%;
                filter: blur(65px);
                will-change: transform;
                pointer-events: none;
                animation: gcogAuroraFlow
                    14s ease-in-out infinite alternate;
            }

            .gcog-aurora-one {
                top: -10%;
                left: -35%;
                opacity: .55;
                background: linear-gradient(
                    90deg,
                    transparent,
                    ${colors[0]},
                    transparent
                );
            }

            .gcog-aurora-two {
                top: 25%;
                left: 15%;
                opacity: .45;
                background: linear-gradient(
                    90deg,
                    transparent,
                    ${colors[1]},
                    transparent
                );
                animation-duration: 19s;
                animation-delay: -7s;
            }

            .gcog-aurora-three {
                bottom: -25%;
                left: -10%;
                opacity: .25;
                background: ${colors[2]};
                animation-duration: 24s;
                animation-delay: -12s;
            }

            @keyframes gcogAuroraFlow {
                0% {
                    transform:
                        translate(-12%, -10%)
                        rotate(-28deg)
                        scaleY(.65);
                }

                50% {
                    transform:
                        translate(5%, 8%)
                        rotate(-8deg)
                        scaleY(1.1);
                }

                100% {
                    transform:
                        translate(15%, 18%)
                        rotate(15deg)
                        scaleY(.85);
                }
            }

            @media(max-width: 800px) {
                .gcog-aurora-light {
                    width: 160%;
                    filter: blur(45px);
                }
            }

            @media(prefers-reduced-motion: reduce) {
                .gcog-aurora-light {
                    animation: none;
                }
            }
        `;

        style.textContent += `
        body.gcog-themed main, body.gcog-themed .dashboard { background: transparent !important; }
        body.gcog-themed main::before { opacity: .15; }
        #gcogAurora svg {position:absolute; inset:0; width:100%; height:100%; overflow:hidden;}
        #gcogAurora .gcog-art {animation: gcogDrift 18s ease-in-out infinite alternate; transform-origin:center;}
        #gcogAurora .gcog-orb {position:absolute;border-radius:50%;animation:gcogFloat var(--duration) ease-in-out infinite alternate; animation-delay:var(--delay);}
        @keyframes gcogDrift {from{transform:translate(-3%,2%) scale(1.04)}to{transform:translate(3%,-3%) scale(1.12)}}
        @keyframes gcogFloat {from{transform:translate(0,20px)}to{transform:translate(25px,-65px)}}
        @media(prefers-reduced-motion:reduce){#gcogAurora *{animation:none!important}}
        `;
        document.head.append(style);
        document.body.classList.add('gcog-themed');

        const background = document.createElement("div");

        background.id = "gcogAurora";

        background.setAttribute("aria-hidden", "true");

        ["one", "two", "three"].forEach(name => {

            const light = document.createElement("div");

            light.className =
                "gcog-aurora-light gcog-aurora-" + name;

            background.append(light);
        });

        // Decorative patterns are independent of the content and its controls.
        const svg = (content) => {
            const layer = document.createElement('div');
            layer.innerHTML = `<svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${content}</svg>`;
            background.append(layer);
        };
        if (mode === 'music') {
            svg(`<defs><linearGradient id="gcogGold"><stop stop-color="#d4b477" stop-opacity=".12"/><stop offset=".5" stop-color="#ffe2a1"/><stop offset="1" stop-color="#d4b477" stop-opacity=".25"/></linearGradient></defs><g class="gcog-art" fill="none" stroke="url(#gcogGold)" stroke-width="1.6" opacity=".8">${Array.from({length:9},(_,i)=>`<path transform="translate(0 ${i*7})" d="M 380 -120 C 600 60 -170 170 120 430 S 650 870 880 500 S 1150 270 1350 110"/>`).join('')}</g>`);
        } else if (mode === 'waves') {
            svg(`<defs><linearGradient id="gcogWave" x2="0" y2="1"><stop stop-color="#397e89"/><stop offset=".22" stop-color="#16424c"/><stop offset="1" stop-color="#061e29"/></linearGradient></defs><g class="gcog-art" opacity=".85">${Array.from({length:6},(_,i)=>`<path transform="translate(0 ${i*49})" d="M-150 530 C 100 710 250 720 440 470 S 930 490 1350 90 V1000 H-150Z" fill="url(#gcogWave)" stroke="#78b9c2" stroke-opacity=".45" stroke-width="1.4"/>`).join('')}</g>`);
        } else if (mode === 'rays') {
            svg(`<defs><linearGradient id="gcogRay" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffe3a8" stop-opacity=".65"/><stop offset="1" stop-color="#ffe3a8" stop-opacity="0"/></linearGradient><filter id="gcogSoft"><feGaussianBlur stdDeviation="13"/></filter></defs><g class="gcog-art" filter="url(#gcogSoft)">${Array.from({length:8},(_,i)=>`<path d="M ${480+i*24} -50 L ${-350+i*245} 820 L ${-240+i*245} 820 Z" fill="url(#gcogRay)"/>`).join('')}</g>`);
            background.style.backgroundImage='radial-gradient(ellipse at 52% -10%, #bfa56b 0%, #24565e 28%, #061e29 72%)';
        } else if (mode === 'particles' || mode === 'circles' || mode === 'reflections') {
            const circles = mode === 'circles';
            const count = circles ? 13 : mode === 'particles' ? 48 : 12;
            for(let i=0;i<count;i++){
                const orb=document.createElement('span'); orb.className='gcog-orb';
                const size=circles ? 100+(i*71)%260 : 3+(i*17)%42;
                Object.assign(orb.style,{width:size+'px',height:size+'px',left:((i*37+8)%100)+'%',top:((i*61+9)%100)+'%',opacity:circles?'.48':'.65',background:circles?'radial-gradient(circle at 30% 25%, #58d9d4aa, #0c606c66 40%, #092e3400 74%)':'radial-gradient(circle at 35% 30%, #fff1b8, #d4a44c99 45%, transparent 75%)',boxShadow:circles?'inset 1px 2px 8px #70d9df44':'0 0 12px #d4b47733'});
                orb.style.setProperty('--duration',(9+i%8)+'s'); orb.style.setProperty('--delay',(-i%11)+'s'); background.append(orb);
            }
        } else if(mode==='cinema') {
            background.style.backgroundImage='radial-gradient(ellipse at 20% 20%, #286a7d, transparent 55%), linear-gradient(135deg,#061e29,#103b40)';
        } else if(mode==='calm') {
            background.querySelectorAll('.gcog-aurora-light').forEach(l=>l.style.animationDuration='30s');
        }
        document.body.prepend(background);
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initializeAurora
        );
    } else {
        initializeAurora();
    }

})();
