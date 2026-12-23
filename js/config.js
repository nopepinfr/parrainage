// Réglages du site : le seul fichier à modifier.
window.NP = window.NP || {};
NP.config = {
  // Coordonnées NoPépin
  whatsapp: '33629589334',

  // Lien placé à la fin du message que l'artisan envoie à son contact.
  lienMessage: 'https://wa.link/selt9y',

  // Montant de la récompense (à changer aussi dans les textes des pages).
  montant: 250,

  // Agenda en ligne (Calendly, Google Agenda…). Vide = le bouton ouvre WhatsApp.
  lienRendezVous: '',

  // Plaquette : déposez simplement le PDF à cet emplacement, les boutons s'activent tout seuls.
  plaquette: 'documents/plaquette-nopepin.pdf',

  // Études de cas RÉELLES affichées sur la page du nouvel artisan. Vide = la section n'apparaît pas.
  // Exemple de format :
  // { titre: 'Nom de l’entreprise, métier, ville', budget: '…', appels: '…', clients: '…', ca: '…', periode: '…', texte: '…' }
  etudesDeCas: [],

  // Informe le nouvel artisan que son confrère peut être récompensé (transparence).
  mentionRecompense: true
};
