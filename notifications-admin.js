(() => {
  'use strict';

  if (
    !location.pathname.endsWith('/admin.html') ||
    window.gcogNotificationsInstalled
  ) return;

  window.gcogNotificationsInstalled = true;

  const el = (tag, text, cls) => {
    const node = document.createElement(tag);

    if (text != null) node.textContent = text;
    if (cls) node.className = cls;

    return node;
  };

  const btn = (text, fn) => {
    const node = el('button', text);
    node.type = 'button';
    node.addEventListener('click', fn);
    return node;
  };

  async function rpc(name, args) {
    const {data, error} = await db.rpc(name, args);

    if (error) throw error;

    return data;
  }

  const style = el('style');

  style.textContent = `
    #gcogNotifDialog {
      width: min(760px,94vw);
      max-height: 90dvh;
      margin: auto;
      padding: 24px;
      overflow: auto;
      background: linear-gradient(
        145deg,#123c42,#09252f
      );
      color: #fff8ea;
      border: 1px solid #c6a86e;
      border-radius: 22px;
      box-shadow: 0 24px 80px #0008;
      font: 14px/1.5 Arial,sans-serif;
      text-align: left;
    }

    #gcogNotifDialog * {
      box-sizing: border-box;
    }

    #gcogNotifDialog::backdrop {
      background: #061b23c9;
      backdrop-filter: blur(5px);
    }

    #gcogNotifDialog h2,
    #gcogNotifDialog h3 {
      color: #efcf92;
      margin: 10px 0;
    }

    #gcogNotifDialog label {
      display: block;
      margin: 12px 0 4px;
      color: #f7e8cc;
      font-weight: 600;
    }

    #gcogNotifDialog input:not([type=checkbox]),
    #gcogNotifDialog select,
    #gcogNotifDialog textarea {
      width: 100%;
      padding: 12px;
      background: #ffffff0c;
      color: #fff;
      border: 1px solid #c6a86e66;
      border-radius: 10px;
      font: inherit;
    }

    #gcogNotifDialog select option {
      background: #123c42;
      color: white;
    }

    #gcogNotifDialog button {
      padding: 10px 15px;
      border: 1px solid #c6a86e;
      border-radius: 10px;
      background: #d9bd83;
      color: #102e32;
      font-weight: bold;
      cursor: pointer;
    }

    #gcogNotifDialog button:disabled {
      opacity: .5;
      cursor: wait;
    }

    #gcogNotifDialog .gn-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    #gcogNotifDialog .gn-card {
      padding: 15px;
      border: 1px solid #c6a86e44;
      border-radius: 13px;
      margin: 12px 0;
      background: #ffffff0a;
      overflow-wrap: anywhere;
    }

    #gcogNotifDialog .gn-list {
      max-height: 200px;
      overflow: auto;
    }

    #gcogNotifDialog .gn-list label {
      display: flex;
      gap: 10px;
      align-items: center;
    }

    #gcogNotifDialog [hidden] {
      display: none !important;
    }
  `;

  document.head.append(style);

  let busy = false;

  async function open() {

    if (
      busy ||
      document.getElementById('gcogNotifDialog')
    ) return;

    busy = true;

    try {

      if (
        await rpc('gcog_notification_admin') !== true
      ) {
        throw Error('Accès refusé.');
      }

      const members =
        await rpc('gcog_notification_members') || [];

      const d = el('dialog');
      d.id = 'gcogNotifDialog';

      const title = el('h2','Centre de notifications');
      title.id = 'gcogNotifTitle';

      d.setAttribute('aria-labelledby',title.id);

      const dismiss = () => {
        if (
          !busy &&
          (
            !pendingPayload ||
            confirm('Envoi non confirmé. Fermer sans réessayer ?')
          )
        ) d.close();
      };

      const head = el('div',null,'gn-row');

      head.append(
        title,
        btn('Fermer',dismiss)
      );

      const form = el('form');

      function field(label, tag, max) {

        const node = el(tag);
        const l = el('label',label);

        node.id = 'gn-' + form.children.length;
        l.htmlFor = node.id;

        if(max) node.maxLength = max;

        form.append(l,node);

        return node;
      }

      const scope = field('Destinataires','select');

      for (const [v,n] of [
        ['self','Moi uniquement (test)'],
        ['all','Tous les membres approuvés'],
        ['selected','Membres sélectionnés']
      ]) {

        const opt = el('option',n);
        opt.value = v;
        scope.append(opt);
      }

      const list = el('div',null,'gn-list');
      list.hidden = true;

      const checks = members.map(m => {

        const label = el('label');
        const input = el('input');

        input.type = 'checkbox';
        input.value = m.id;

        label.append(
          input,
          document.createTextNode(m.name)
        );

        list.append(label);

        return input;
      });

      form.append(list);

      scope.onchange = () => {
        list.hidden = scope.value !== 'selected';
      };

      const tf = field(
        'Titre français','input',100
      );

      tf.required = true;

      const mf = field(
        'Message français','textarea',500
      );

      mf.rows = 4;
      mf.required = true;

      const te = field(
        'Titre anglais (facultatif)','input',100
      );

      const me = field(
        'Message anglais (facultatif)','textarea',500
      );

      me.rows = 3;

      const link = field('Page à ouvrir','select');

      for (const [page,name] of [

        ['membre.html','Espace membre'],
        ['dimanche.html','Organisation du dimanche'],
        ['annonces.html','Annonces'],
        ['calendrier.html','Calendrier'],
        ['chants.html','Chants'],
        ['documents.html','Documents'],
        ['galerie.html','Galerie'],
        ['communaute.html','Communauté'],
        ['inspiration.html','Inspiration']

      ]) {

        const opt = el('option',name);
        opt.value = page;
        link.append(opt);
      }

      const preview = el('div',null,'gn-card');

      function update() {

        preview.replaceChildren(

          el('small','Worship Team of GCOG'),

          el(
            'h3',
            tf.value || 'Titre de votre notification'
          ),

          el(
            'p',
            mf.value || 'Votre message'
          )
        );
      }

      update();

      form.addEventListener('input',update);
      form.append(preview);

      const send = el(
        'button','Envoyer la notification'
      );

      send.type = 'submit';

      form.append(send);

      const status = el('p');

      status.setAttribute('role','status');

      form.append(status);

      const history = el('div');

      const historyTitle = el(
        'h3','Historique des envois'
      );

      async function refresh() {

        history.replaceChildren(
          el('p','Chargement…')
        );

        try {

          const rows =
            await rpc('gcog_notification_history') || [];

          history.replaceChildren();

          if (!rows.length) {
            history.append(
              el('p','Aucun envoi pour le moment.')
            );
          }

          for (const r of rows) {

            const card = el('div',null,'gn-card');

            const missing = Math.max(
              0,
              Number(r.recipients)
              - Number(r.sent)
              - Number(r.pending)
              - Number(r.failed)
              - Number(r.skipped)
            );

            card.append(

              el('strong',r.title),

              el(
                'p',
                new Date(r.created_at)
                  .toLocaleString('fr-FR')
              ),

              el(
                'p',
                r.recipients + ' destinataire(s) · ' +
                r.sent + ' accepté(s) par OneSignal · ' +
                r.pending + ' en attente · ' +
                r.failed + ' échec(s) · ' +
                r.skipped + ' ignoré(s)' +
                (
                  missing
                    ? ' · '+missing+' sans statut push'
                    : ''
                )
              )
            );

            history.append(card);
          }

        } catch (e) {

          history.replaceChildren(
            el(
              'p',
              'Historique indisponible : '+e.message
            )
          );
        }
      }

      let batch = crypto.randomUUID();
      let pendingPayload = null;

      form.onsubmit = async e => {

        e.preventDefault();

        if (busy) return;

        const ids = checks
          .filter(c => c.checked)
          .map(c => c.value);

        const count =
          scope.value === 'self'
            ? 1
            : scope.value === 'all'
              ? members.length
              : ids.length;

        if (
          !count ||
          !tf.value.trim() ||
          !mf.value.trim()
        ) {
          status.textContent =
            'Complétez les champs et choisissez les destinataires.';

          return;
        }

        const payload = pendingPayload || {

          p_batch: batch,
          p_scope: scope.value,
          p_members: ids,
          p_title_fr: tf.value.trim(),
          p_message_fr: mf.value.trim(),
          p_title_en: te.value.trim(),
          p_message_en: me.value.trim(),
          p_link: link.value
        };

        if (!confirm(
          pendingPayload
            ? 'Réessayer exactement le même envoi ?'
            : 'Envoyer cette notification à ' +
              count + ' destinataire(s) ?'
        )) return;

        pendingPayload = payload;
        busy = true;

        form.querySelectorAll(
          'input,textarea,select,button'
        ).forEach(n => n.disabled = true);

        status.textContent = 'Envoi en cours…';

        try {

          const n = await rpc(
            'gcog_send_notification',
            payload
          );

          status.textContent =
            n + ' notification(s) enregistrée(s). ' +
            'Vérifiez le statut push dans l’historique.';

          pendingPayload = null;
          batch = crypto.randomUUID();

          tf.value = '';
          mf.value = '';
          te.value = '';
          me.value = '';

          update();

          await refresh();

        } catch (error) {

          status.textContent =
            'Envoi non confirmé : ' +
            error.message +
            '. Réessayez sans modifier le message.';

        } finally {

          busy = false;

          form.querySelectorAll(
            'input,textarea,select,button'
          ).forEach(n => {
            n.disabled =
              !!pendingPayload && n !== send;
          });
        }
      };

      d.append(
        head,
        form,
        historyTitle,
        btn('Actualiser les statuts',refresh),
        history
      );

      d.addEventListener('cancel',e => {
        e.preventDefault();
        dismiss();
      });

      d.addEventListener('close',() => d.remove());

      document.body.append(d);

      d.showModal();

      await refresh();

    } catch (error) {

      alert(error.message || String(error));

    } finally {

      busy = false;
    }
  }

  async function init() {

    try {

      if (
        await rpc('gcog_notification_admin') !== true
      ) return;

      const modules = document.querySelector('.modules');

      if (!modules) return;

      const launch = btn('',open);

      launch.className = 'module glass';

      const icon = el('i');

      icon.setAttribute('data-lucide','bell-ring');

      launch.append(

        icon,

        el('h3','Centre de notifications'),

        el(
          'p',
          'Envoyez des messages et suivez les statuts de livraison.'
        )
      );

      modules.prepend(launch);

      window.lucide?.createIcons();

    } catch (e) {

      console.warn(
        'Centre de notifications:',
        e.message
      );
    }
  }

  const page = document.getElementById('adminPage');

  if (!page) return;

  if (!page.hidden) {

    init();

  } else {

    const observer = new MutationObserver(() => {

      if (!page.hidden) {

        observer.disconnect();

        init();
      }
    });

    observer.observe(page,{
      attributes:true,
      attributeFilter:['hidden']
    });
  }

})();
