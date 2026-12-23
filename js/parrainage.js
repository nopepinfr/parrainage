// Page de l'artisan partenaire.
(function () {
  const { $, $$, el, icone, fmt, config: C } = NP;
  const EXEMPLE = { cout: 25, taux: 60, panier: 500 };
  const montant = C.montant;
  const etat = { parrainages: 1, ...EXEMPLE };

  // ---------- Simulateur ----------
  const champs = { cout: $('#sim-cout'), taux: $('#sim-taux'), panier: $('#sim-panier') };
  const curseurs = { cout: $('#cur-cout'), taux: $('#cur-taux'), panier: $('#cur-panier') };
  const texteChamp = v => String(Math.round(v * 100) / 100).replace('.', ',');
  const poserCurseur = k => {
    const c = curseurs[k], v = NP.nombre(etat[k]);
    if (v !== null) { if (k !== 'taux' && v > +c.max) c.max = Math.ceil(v * 1.5); c.value = v; }
    c.style.setProperty('--p', 100 * (c.value - c.min) / (c.max - c.min) + '%');
  };
  for (const k in champs) {
    champs[k].addEventListener('input', () => { etat[k] = champs[k].value; poserCurseur(k); dessiner(); });
    curseurs[k].addEventListener('input', () => { etat[k] = +curseurs[k].value; champs[k].value = texteChamp(etat[k]); poserCurseur(k); dessiner(); });
  }
  const regler = v => { Object.assign(etat, v); for (const k in champs) { champs[k].value = texteChamp(etat[k]); poserCurseur(k); } dessiner(); };
  const parrainages = n => { etat.parrainages = Math.min(50, Math.max(1, n)); dessiner(); };
  $('#moins').onclick = () => parrainages(etat.parrainages - 1);
  $('#plus').onclick = () => parrainages(etat.parrainages + 1);
  $('#sim-reset').onclick = () => regler(EXEMPLE);

  // Le chiffre d'affaires défile légèrement jusqu'à sa nouvelle valeur.
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  let affiche = null, anim;
  function defiler(noeud, cible) {
    cancelAnimationFrame(anim);
    if (cible === null || affiche === null || calme.matches || document.hidden) { affiche = cible; noeud.textContent = fmt.euro(cible); return; }
    const de = affiche, t0 = performance.now();
    const pas = t => { const x = Math.min(1, (t - t0) / 380), y = 1 - (1 - x) ** 3; affiche = x < 1 ? de + (cible - de) * y : cible; noeud.textContent = fmt.euro(x < 1 ? Math.round(affiche) : cible); if (x < 1) anim = requestAnimationFrame(pas); };
    anim = requestAnimationFrame(pas);
  }
  const pepins = n => el('span', { class: 'pepins', 'aria-hidden': 'true' }, Array.from({ length: n }, () => el('span', { class: 'pepin' })));

  function dessiner() {
    const r = NP.calculer({ ...etat, montant });
    $('#nb').textContent = r.parrainages;
    $('#moins').disabled = r.parrainages <= 1; $('#plus').disabled = r.parrainages >= 50;
    $('#sim-budget').textContent = fmt.euro(r.budget);
    for (const k in champs) NP.erreurChamp(champs[k], r.erreurs[k] || '');
    $('#r-budget').textContent = fmt.euro(r.budget);
    $('#r-appels').textContent = fmt.nb(r.appels);
    $('#r-clients').textContent = fmt.nb(r.clients);
    $('#r-cout').textContent = r.erreurs.cout ? 'coût par appel à préciser' : 'à ' + fmt.euro(NP.nombre(etat.cout)) + ' l’appel';
    $('#r-taux').textContent = r.erreurs.taux ? 'taux à préciser' : fmt.pct(NP.nombre(etat.taux)) + ' des appels';
    $('#r-panier').textContent = r.erreurs.panier ? 'panier moyen à préciser' : 'pour un panier moyen de ' + fmt.euro(NP.nombre(etat.panier));
    defiler($('#r-ca'), r.ca); $('#r-roas').textContent = fmt.roas(r.roas);
    const n = r.parrainages;
    $('#phrase').textContent = r.ca === null ? 'Complétez les paramètres pour afficher votre estimation.'
      : `En recommandant ${n} artisan${n > 1 ? 's qui deviennent clients' : ' qui devient client'}, vous pourriez générer ${fmt.euro(r.ca)} de chiffre d’affaires supplémentaire, sans financer vous-même ce budget publicitaire.`;
    const max = Math.max(r.budget, r.ca || 0, 1);
    $('#b-direct').style.width = 100 * r.budget / max + '%'; $('#b-ca').style.width = 100 * (r.ca || 0) / max + '%';
    $('#v-direct').textContent = fmt.euro(r.budget); $('#v-ca').textContent = fmt.euro(r.ca);
    $('#projections').replaceChildren(...[1, 2, 3, 5, 10].map(k => {
      const p = NP.calculer({ ...etat, parrainages: k, montant });
      return el('button', { type: 'button', class: 'projection', 'aria-pressed': String(k === n), 'data-n': k, onclick: () => { parrainages(k); $(`.projection[data-n="${k}"]`).focus({ preventScroll: true }); } },
        pepins(k), el('span', { class: 'proj-titre' }, `${k} artisan${k > 1 ? 's parrainés' : ' parrainé'}`),
        el('span', { class: 'proj-ca' }, fmt.euro(p.ca)), el('span', { class: 'proj-note' }, 'de chiffre d’affaires potentiel'),
        el('span', { class: 'proj-lignes' }, [['Budget pub offert', fmt.euro(p.budget)], ['Appels', fmt.nb(p.appels)], ['Clients', fmt.nb(p.clients)]].map(([a, b]) => el('span', {}, el('span', {}, a), el('b', {}, b)))));
    }));
  }

  // ---------- Partage ----------
  const z = $('#message');
  z.value = `Salut ! Je travaille actuellement avec NoPépin pour développer mon activité grâce à la publicité. Je me suis dit que ça pourrait aussi t’intéresser pour développer la tienne. Je te laisse leur lien si tu veux en discuter directement avec eux, dis-leur que tu viens de ma part : ${C.lienMessage}`;
  const maj = () => { $('#wa').href = NP.whatsapp(z.value); }; z.oninput = maj; maj();
  $('#copier').onclick = () => NP.copier(z.value, 'Message copié');
  NP.plaquette().then(ok => {
    $('#plaq-ok').hidden = !ok; $('#plaq-non').hidden = ok; if (!ok) return;
    const url = new URL(C.plaquette, location.href).href;
    $('#plaq-voir').href = url; $('#plaq-dl').href = url;
    $('#plaq-partage').onclick = async () => {
      const t = 'La plaquette de présentation NoPépin : ' + url;
      if (navigator.share) { try { await navigator.share({ title: 'NoPépin', text: 'La plaquette de présentation NoPépin', url }); } catch { /* partage annulé */ } } else NP.copier(t, 'Lien de la plaquette copié');
    };
  });

  // ---------- Formulaire ----------
  const f = $('#form-reco'); NP.remplirMetiers(f.metier);
  $('#metiers').append(...NP.metiers.map(([i, n]) => el('button', { type: 'button', onclick: () => { f.metier.value = n; NP.erreurChamp(f.metier, ''); $('#mise-en-relation').scrollIntoView({ behavior: calme.matches ? 'auto' : 'smooth' }); f.parrain.focus({ preventScroll: true }); } }, icone(i), el('span', {}, n))));
  f.addEventListener('submit', ev => {
    ev.preventDefault(); const d = NP.lireFormulaire(f); if (!d) return;
    NP.envoyerWhatsapp(f, $('#reco-ok'), `Bonjour NoPépin, je vous recommande un artisan qui est d’accord pour être contacté.\nPrénom : ${d.prenom}\nEntreprise : ${d.entreprise}\nMétier : ${d.metier}\nTéléphone : ${d.telephone}${d.infos ? '\nInfos : ' + d.infos : ''}\nRecommandé par : ${d.parrain}`, 'Recommander un autre artisan');
  });

  regler(EXEMPLE);

  // Barre d'action mobile : visible après l'accueil, masquée près du formulaire et du pied de page.
  const vus = new Set();
  new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vus.add(e.target) : vus.delete(e.target)); $('#barre').classList.toggle('visible', !vus.size); }).observe($('#accueil'));
  const o2 = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vus.add(e.target) : vus.delete(e.target)); $('#barre').classList.toggle('visible', !vus.size); });
  ['#recommander', '#final'].forEach(s => o2.observe($(s)));
})();
