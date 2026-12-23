// Page du nouvel artisan recommandé.
(function () {
  const { $, el, icone, config: C } = NP;
  $('#transparence').hidden = !C.mentionRecompense;

  // Rendez-vous : agenda en ligne s'il est configuré, sinon WhatsApp.
  NP.$$('.rdv').forEach(a => {
    if (C.lienRendezVous) { const u = new URL(C.lienRendezVous); u.searchParams.set('utm_source', 'parrainage'); a.href = u.href; }
    else a.href = NP.whatsapp(`Bonjour NoPépin, je suis artisan et je souhaite prendre rendez-vous pour développer mon activité.`, C.whatsapp);
  });
  if (!C.lienRendezVous) $('#rdv-note').textContent = 'Le bouton ouvre WhatsApp : nous convenons ensemble d’un créneau.';

  if (C.etudesDeCas.length) {
    $('#cas').hidden = false;
    $('#cas-liste').append(...C.etudesDeCas.map(c => el('article', { class: 'carte' }, el('h3', {}, c.titre), c.periode ? el('p', { class: 'note' }, c.periode) : null,
      el('dl', { class: 'lignes' }, [['Budget publicitaire', c.budget], ['Appels', c.appels], ['Nouveaux clients', c.clients], ['Chiffre d’affaires', c.ca]].filter(x => x[1]).map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, String(b))))), c.texte ? el('p', {}, c.texte) : null)));
  }
  NP.plaquette().then(ok => { if (ok) { $('#plaq').href = C.plaquette; $('#plaq').hidden = false; } });

  const f = $('#form-contact'); NP.remplirMetiers(f.metier);
  f.addEventListener('submit', ev => {
    ev.preventDefault();
    if (f.site.value) return; // champ piège : seuls les robots le remplissent
    const d = NP.lireFormulaire(f); if (!d) return;
    NP.envoyerWhatsapp(f, $('#contact-ok'), `Bonjour NoPépin, je souhaite être contacté.\nPrénom : ${d.prenom}\nEntreprise : ${d.entreprise}\nMétier : ${d.metier}\nTéléphone : ${d.telephone}${d.email ? '\nE-mail : ' + d.email : ''}${d.message ? '\nBesoin : ' + d.message : ''}${d.parrain ? '\nRecommandé par : ' + d.parrain : ''}`);
  });
})();
