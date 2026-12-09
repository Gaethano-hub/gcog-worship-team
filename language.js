(() => {
    "use strict";

    const STORAGE_KEY = "gcog_language";

    let language = "fr";

    try {
        language = localStorage.getItem(STORAGE_KEY) === "en"
            ? "en"
            : "fr";
    } catch (_) {}

    const translations = {
        "Espace Membre": "Member Space",
        "Déconnexion": "Log out",
        "Bienvenue,": "Welcome,",
        "Une famille • Une voix • Une foi":
            "One family • One voice • One faith",

        "Heureux de vous retrouver dans votre espace. Continuons à grandir ensemble dans la foi, l'amour et la louange.":
            "Welcome back to your member space. Let us continue growing together in faith, love and worship.",

        "✦ Inspiration du jour": "✦ Daily Inspiration",
        "Votre communauté": "Your community",
        "Mon espace": "My Dashboard",

        "Retrouvez tout ce qui nous unit dans notre ministère.":
            "Discover everything that brings our ministry together.",

        "Notre équipe": "Our Team",
        "Découvrez les membres de notre famille musicale.":
            "Meet the members of our musical family.",

        "Calendrier": "Calendar",
        "Répétitions, services et événements à venir.":
            "Upcoming rehearsals, services and events.",

        "Chants & Louanges": "Songs & Worship",
        "Paroles, chants et ressources musicales.":
            "Lyrics, songs and musical resources.",

        "Annonces": "Announcements",
        "Les dernières nouvelles de notre ministère.":
            "The latest news from our ministry.",

        "Anniversaires": "Birthdays",
        "Célébrons ensemble les moments précieux.":
            "Celebrate special moments together.",

        "Documents": "Documents",
        "Accédez aux documents de notre équipe.":
            "Access our team documents.",

        "Galerie": "Gallery",
        "Revivez nos plus beaux souvenirs.":
            "Relive our most beautiful memories.",

        "Mon profil": "My Profile",
        "Gérez vos informations personnelles.":
            "Manage your personal information.",

        "Espace prière": "Prayer Space",
        "Prions les uns pour les autres.":
            "Let us pray for one another.",

        "Organisation du dimanche": "Sunday Planning",

        "Tenues, inspirations vestimentaires, équipe de backup et préparation du prochain culte.":
            "Outfits, fashion inspiration, backup team and preparation for the next service.",

        "Notre communauté": "Our Community",

        "Sondages, boîte à idées et mur de reconnaissance. Grandissons ensemble.":
            "Polls, suggestion box and appreciation wall. Let us grow together.",

        "Foi & Croissance": "Faith & Growth",

        "Bible, Worship Academy et rétrospective annuelle.":
            "Bible, Worship Academy and annual recap.",

        "Espace Administration": "Administration",
        "Prochain culte": "Upcoming Service",
        "Tenue du prochain culte": "Upcoming Service Outfit",
        "Voir les inspirations →": "View outfit inspiration →",
        "Consulter les cultes →": "View services →",

        "La prochaine tenue sera affichée dès la publication du programme.":
            "The next outfit will appear when the schedule is published.",

        "Les informations du prochain culte sont temporairement indisponibles.":
            "Upcoming service information is temporarily unavailable.",

        "Consultez le programme pour les détails de la tenue.":
            "Check the schedule for outfit details.",

        "Découvrir les inspirations →":
            "Explore daily inspiration →",

        "Tout marquer comme lu": "Mark all as read",
        "Centre de notifications": "Notification Center",
        "Fermer les notifications": "Close notifications",
        "Chargement de vos notifications...":
            "Loading your notifications...",

        "Worship Team of GCOG • Notifications récentes":
            "Worship Team of GCOG • Recent notifications",

        "Unis dans la foi, élevés par la louange.":
            "United in faith, uplifted through worship.",

        "CHARGEMENT DE VOTRE ESPACE":
            "LOADING YOUR MEMBER SPACE",

        "Impossible de charger votre espace. Veuillez réessayer.":
            "Unable to load your member space. Please try again.",

        "Cette section sera bientôt disponible.":
            "This section will be available soon.",

        "Fermer": "Close",
        "Retour": "Back",
        "Accueil": "Home",
        "Enregistrer": "Save",
        "Annuler": "Cancel",
        "Modifier": "Edit",
        "Supprimer": "Delete",
        "Rechercher": "Search",
        "Connexion": "Sign in",
        "Inscription": "Register"
    };

    function translate(value) {
        if (language !== "en") return value;

        const key = String(value)
            .replace(/\s+/g, " ")
            .trim();

        if (key.startsWith("Arrivée :")) {
            return key.replace("Arrivée :", "Arrival:");
        }

        return translations[key] || value;
    }

    function applyLanguage() {
        document.documentElement.lang = language;

        document.title = language === "en"
            ? "Member Space | Worship Team of GCOG"
            : "Espace Membre | Worship Team of GCOG";

        const selectors = [
            ".brand span",
            "#logoutButton",
            ".hero-content .eyebrow",
            ".hero-content h1",
            ".hero-content .subtitle",
            ".section-heading .eyebrow",
            ".section-heading h2",
            ".section-heading p",
            ".menu-item h3",
            ".menu-item p",
            ".admin-button",
            ".sunday-preview-label span",
            ".sunday-preview h3",
            ".sunday-empty",
            ".sunday-preview-link",
            ".sunday-preview-time span",
            "#dailyInspirationLink",
            ".notification-heading h3",
            ".notification-mark-all",
            ".notification-footer",
            ".notification-empty",
            "footer p",
            "#loading span",
            "#notice p",
            "#notice button"
        ];

        document.querySelectorAll(selectors.join(","))
            .forEach(element => {
                const walker = document.createTreeWalker(
                    element,
                    NodeFilter.SHOW_TEXT
                );

                let node;

                while ((node = walker.nextNode())) {
                    const parent = node.parentElement;

                    if (
                        parent.closest(
                            "svg, #memberName, #year"
                        )
                    ) continue;

                    const original = node.nodeValue;
                    const translated = translate(original);

                    if (original !== translated) {
                        node.nodeValue = translated;
                    }
                }
            });

        const today = document.getElementById("todayDate");

        if (today && today.textContent.trim()) {
            const formatted = new Date().toLocaleDateString(
                language === "en" ? "en-US" : "fr-FR",
                {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                }
            );

            if (today.textContent !== formatted) {
                today.textContent = formatted;
            }
        }
    }

    function createSelector() {
        if (document.getElementById("gcogLanguage")) return;

        const header = document.querySelector("header");

        if (!header) return;

        const container = document.createElement("div");

        container.id = "gcogLanguage";

        container.setAttribute(
            "aria-label",
            "Language / Langue"
        );

        container.style.cssText = `
            display:flex;
            align-items:center;
            gap:3px;
            padding:3px;
            border:1px solid rgba(16,59,64,.25);
            border-radius:7px;
            flex-shrink:0;
        `;

        ["fr", "en"].forEach(code => {
            const button = document.createElement("button");

            button.type = "button";
            button.textContent = code.toUpperCase();

            button.setAttribute(
                "aria-pressed",
                String(language === code)
            );

            button.style.cssText = `
                border:none;
                border-radius:4px;
                padding:7px 9px;
                font-size:10px;
                font-weight:700;
                background:${language === code
                    ? "#103b40"
                    : "transparent"};
                color:${language === code
                    ? "#f7f3e9"
                    : "#103b40"};
            `;

            button.addEventListener("click", () => {
                try {
                    localStorage.setItem(STORAGE_KEY, code);
                } catch (_) {
                    return;
                }

                location.reload();
            });

            container.append(button);
        });

        const brand = header.querySelector(".brand");

        if (brand) {
            brand.after(container);
        } else {
            header.append(container);
        }

        const style = document.createElement("style");

        style.textContent = `
            @media(max-width:600px) {
                #memberPage > header {
                    flex-wrap:wrap;
                    gap:8px;
                }

                #memberPage > header .brand {
                    flex:1 1 100%;
                }

                #memberPage > header .notification-actions {
                    margin-left:auto;
                }
            }
        `;

        document.head.append(style);
    }

    window.GCOGLanguage = {
        get current() {
            return language;
        },
        translate,
        apply: applyLanguage
    };

    function initialize() {
        createSelector();
        applyLanguage();

        let scheduled = false;

        const observer = new MutationObserver(() => {
            if (scheduled) return;

            scheduled = true;

            requestAnimationFrame(() => {
                scheduled = false;
                applyLanguage();
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initialize
        );
    } else {
        initialize();
    }
})();
(() => {
    const aurora = document.createElement("script");
    aurora.src = "./aurora.js";
    document.head.append(aurora);
})();
