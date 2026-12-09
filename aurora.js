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

        document.head.append(style);

        const background = document.createElement("div");

        background.id = "gcogAurora";

        background.setAttribute("aria-hidden", "true");

        ["one", "two", "three"].forEach(name => {

            const light = document.createElement("div");

            light.className =
                "gcog-aurora-light gcog-aurora-" + name;

            background.append(light);
        });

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
