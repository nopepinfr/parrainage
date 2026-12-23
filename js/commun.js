// Petits outils partagés par toutes les pages.
(function () {
  NP.$ = (s, r = document) => r.querySelector(s);
  NP.$$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Crée un élément. Les textes sont toujours insérés comme texte, jamais comme HTML.
  NP.el = (tag, attrs = {}, ...enfants) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'value' || k === 'checked' || k === 'disabled') e[k] = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...enfants.flat(9).filter(x => x !== null && x !== undefined && x !== false));
    return e;
  };
  NP.icone = nom => { const i = document.createElement('i'); i.dataset.i = nom; peindre(i); return i; };
  const peindre = i => { i.setAttribute('aria-hidden', 'true'); i.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (NP.icones[i.dataset.i] || '') + '</svg>'; };
  NP.$$('i[data-i]').forEach(peindre);

  let minuteur;
  NP.annoncer = texte => {
    let t = NP.$('#annonce');
    if (!t) { t = NP.el('div', { id: 'annonce', role: 'status' }); document.body.append(t); }
    t.textContent = texte; t.classList.add('visible');
    clearTimeout(minuteur); minuteur = setTimeout(() => t.classList.remove('visible'), 4200);
  };
  NP.copier = async (texte, succes) => {
    try { await navigator.clipboard.writeText(texte); } catch {
      const z = NP.el('textarea', { value: texte, style: 'position:fixed;opacity:0' }); document.body.append(z); z.select();
      const ok = document.execCommand('copy'); z.remove();
      if (!ok) { NP.annoncer('Copie impossible : sélectionnez le texte et copiez-le.'); return false; }
    }
    NP.annoncer(succes); return true;
  };

  // Validation : affiche l'erreur sous le champ concerné. Renvoie les données ou null.
  NP.lireFormulaire = f => {
    const d = {}; let premier = null;
    NP.$$('input,select,textarea', f).forEach(c => {
      if (!c.name) return;
      d[c.name] = c.type === 'checkbox' ? c.checked : c.value.trim();
      let m = '';
      if (c.required && !d[c.name]) m = c.dataset.vide || 'Ce champ est obligatoire.';
      else if (c.type === 'tel' && d[c.name] && !NP.normTel(d[c.name])) m = 'Ce numéro de téléphone n’est pas valide. Exemple : 06 12 34 56 78.';
      else if (c.type === 'email' && d[c.name] && !/^\S+@\S+\.\S{2,}$/.test(d[c.name])) m = 'Cette adresse e-mail n’est pas valide.';
      else if (c.dataset.nombre !== undefined && d[c.name] !== '' && NP.nombre(d[c.name]) === null) m = 'Indiquez un nombre positif.';
      NP.erreurChamp(c, m);
      if (m && !premier) premier = c;
    });
    if (premier) { premier.focus(); return null; }
    return d;
  };
  NP.erreurChamp = (c, m) => {
    const p = c.closest('.champ,.reglage') || c.parentElement; let e = NP.$('.erreur', p);
    if (!e && m) { e = NP.el('p', { class: 'erreur', id: (c.id || c.name) + '-err' }); p.append(e); }
    if (e) e.textContent = m;
    if (m) { c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', e.id); } else c.removeAttribute('aria-invalid');
  };
  // Plaquette : les boutons ne s'activent que si le PDF existe vraiment.
  NP.plaquette = async () => {
    if (!/^https?:/.test(location.protocol)) return false;
    try { const r = await fetch(NP.config.plaquette, { method: 'HEAD' }); return r.ok && /pdf/.test(r.headers.get('content-type') || ''); } catch { return false; }
  };

  NP.metiers = [['plombier', 'Plombier'], ['assainisseur', 'Assainisseur'], ['chauffagiste', 'Chauffagiste'], ['electricien', 'Électricien'],
    ['peintre', 'Peintre'], ['couvreur', 'Couvreur'], ['serrurier', 'Serrurier'], ['macon', 'Maçon'],
    ['renovation', 'Entreprise de rénovation'], ['batiment', 'Autre professionnel du bâtiment']];
  NP.normTel = t => {
    let d = String(t || '').replace(/\D/g, '');
    if (d.startsWith('0033')) d = d.slice(2);
    if (d.startsWith('330') && d.length === 12) d = d.slice(2);
    else if (d.startsWith('33') && d.length === 11) d = '0' + d.slice(2);
    return /^0[1-9]\d{8}$/.test(d) || (d.length >= 11 && d.length <= 15) ? d : null;
  };
  NP.whatsapp = (texte, numero) => 'https://wa.me/' + (numero || '') + '?text=' + encodeURIComponent(texte);

  // Ouvre WhatsApp avec le message prêt. Le site n'enregistre rien : c'est la personne qui appuie sur Envoyer.
  NP.envoyerWhatsapp = (form, zone, texte, recommencer) => {
    const href = NP.whatsapp(texte, NP.config.whatsapp);
    const lien = NP.el('a', { class: 'btn citron', target: '_blank', rel: 'noopener', href }, NP.icone('message'), 'Ouvrir WhatsApp');
    zone.replaceChildren(NP.el('h3', {}, 'Dernière étape : appuyez sur Envoyer dans WhatsApp'),
      NP.el('p', {}, 'Votre message est prêt dans WhatsApp. NoPépin prend le relais dès que vous l’avez envoyé. Si WhatsApp ne s’est pas ouvert, utilisez ce bouton.'),
      lien, NP.el('button', { type: 'button', class: 'btn contour', onclick: () => { if (recommencer) form.reset(); form.hidden = false; zone.hidden = true; } }, recommencer || 'Modifier ma demande'));
    form.hidden = true; zone.hidden = false; zone.focus(); lien.click();
  };

  NP.remplirMetiers = s => NP.metiers.forEach(([, n]) => s.append(NP.el('option', { value: n }, n)));

})();
