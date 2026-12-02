(() => {

    let installPrompt = null;

    const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true;

    if ('serviceWorker' in navigator) {

        navigator.serviceWorker.register('./sw.js')
            .catch(error => console.error('PWA:', error));

    }

    if (standalone) return;

    const button = document.createElement('button');

    button.type = 'button';

    button.textContent = "Installer l'application";

    button.style.cssText = `
        position:fixed;
        bottom:20px;
        right:20px;
        z-index:999;
        padding:13px 18px;
        border:1px solid #d4b477;
        border-radius:30px;
        background:#103b40;
        color:#d4b477;
        font:600 11px Montserrat,sans-serif;
        box-shadow:0 5px 25px #0003;
        cursor:pointer;
    `;

    button.hidden = true;

    document.body.append(button);

    const isIOS = /iPad|iPhone|iPod/.test(
        navigator.userAgent
    ) || (
        navigator.platform === 'MacIntel' &&
        navigator.maxTouchPoints > 1
    );

    if (isIOS) button.hidden = false;

    window.addEventListener('beforeinstallprompt', event => {

        event.preventDefault();

        installPrompt = event;

        button.hidden = false;

    });

    button.addEventListener('click', async () => {

        if (installPrompt) {

            await installPrompt.prompt();

            const result = await installPrompt.userChoice;

            installPrompt = null;

            button.hidden = true;

        } else if (isIOS) {

            alert(
                "Pour installer l'application :\n\n" +
                "1. Ouvrez le site dans Safari.\n" +
                "2. Appuyez sur Partager.\n" +
                "3. Choisissez Sur l'écran d'accueil.\n" +
                "4. Appuyez sur Ajouter."
            );

        }

    });

    window.addEventListener('appinstalled', () => {

        button.hidden = true;

        installPrompt = null;

    });

})();
