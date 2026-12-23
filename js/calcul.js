// Calculs du simulateur. Aucune dépendance : testé par tests/calcul.test.js
(function (g) {
  const NP = g.NP = g.NP || {};

  // « 1 250,50 € » devient 1250.5 ; saisie invalide, vide ou négative : null
  NP.nombre = v => {
    if (typeof v === 'number') return isFinite(v) && v >= 0 ? v : null;
    const t = String(v ?? '').replace(/[\s\u00a0\u202f€%]/g, '').replace(',', '.');
    return /^\d+(\.\d*)?$|^\.\d+$/.test(t) ? parseFloat(t) : null;
  };

  // Budget = parrainages × montant ; appels = budget ÷ coût ; clients = appels × taux ; CA = clients × panier ; ROAS = CA ÷ budget
  NP.calculer = ({ parrainages, cout, taux, panier, montant = 250 }) => {
    const n = Math.max(0, Math.floor(NP.nombre(parrainages) ?? 0));
    const c = NP.nombre(cout), t = NP.nombre(taux), p = NP.nombre(panier);
    const erreurs = {};
    if (c === null || c <= 0) erreurs.cout = 'Indiquez un coût par appel supérieur à 0 €.';
    if (t === null || t > 100) erreurs.taux = 'Indiquez un taux entre 0 et 100 %.';
    if (p === null) erreurs.panier = 'Indiquez un panier moyen en euros.';
    const budget = n * montant;
    const appels = erreurs.cout ? null : budget / c;
    const clients = appels === null || erreurs.taux ? null : appels * t / 100;
    const ca = clients === null || erreurs.panier ? null : clients * p;
    return { parrainages: n, budget, appels, clients, ca, roas: ca === null || !budget ? null : ca / budget, erreurs };
  };

  const nf = (v, d) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: d }).format(v).replace(/\u202f/g, '\u00a0');
  NP.fmt = {
    nb: v => (v === null || v === undefined ? '–' : nf(v, 1)),
    euro: v => (v === null || v === undefined ? '–' : nf(v, Math.abs(v) < 100 && v % 1 ? 2 : 0) + '\u00a0€'),
    pct: v => (v === null || v === undefined ? '–' : nf(v, 1) + '\u00a0%'),
    roas: v => (v === null || v === undefined ? '–' : 'x' + nf(v, 1))
  };
  if (typeof module !== 'undefined') module.exports = NP;
})(typeof window !== 'undefined' ? window : globalThis);
