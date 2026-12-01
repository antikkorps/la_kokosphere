/**
 * Kiff au Taf content taken from Cécile's mockup (Dec 2026), shaped like the
 * « kiffAuTaf » Sanity document. Used twice:
 * - page fallback while the document does not exist in Sanity;
 * - initial content of the document, created by `npm run kiff:seed`.
 *
 * Missing fields (Eventbrite link, seats, company price, Laure's and
 * Maryline's bios) were "to be completed" in the mockup: the page hides what
 * depends on them instead of showing a bracketed placeholder.
 */

export const defaults = {
  eventbriteUrl: null,
  placesParPause: null,
  heroIntro:
    "Une heure pour souffler, se recentrer et repartir du bon pied. Trois jeudis par mois, trois professionnelles vous proposent une vraie coupure au cœur de la journée de travail, avec des outils à réutiliser au quotidien.",
  introConstat:
    "Charge mentale, rythme soutenu, écrans du matin au soir : on avale souvent son déjeuner devant l’ordinateur, et la fatigue s’installe sans bruit. Kiff au Taf propose d’agir en amont, sur la pause de midi.",
  introReponse:
    "Des séances en groupe d’une heure, animées par des professionnelles, ouvertes à tous les salariés, indépendants et télétravailleurs du Mans. Pas de prérequis, pas de matériel : vous venez comme vous êtes, et vous repartez avec des ressources concrètes.",
  introAccroche: "Plus qu’un moment de détente : de vrais outils pour mieux traverser vos journées.",
  pauses: [
    {
      type: "yoga",
      rang: "1er jeudi du mois",
      prix: 15,
      titre: "Pause Yoga avec Laure Bouvier",
      texte: "Respirer, bouger, relâcher les tensions et retrouver de l’ancrage dans son corps, puis repartir plus léger.",
      intervenante: "Laure Bouvier",
    },
    {
      type: "hypnose",
      rang: "2e jeudi du mois",
      prix: 20,
      titre: "Pause Hypnose avec Cécile Pascual del Riquelme",
      texte: "Lâcher prise, apaiser le mental, retrouver de la confiance et mieux vivre ses émotions au quotidien.",
      intervenante: "Cécile Pascual del Riquelme",
    },
    {
      type: "coaching",
      rang: "3e jeudi du mois",
      prix: 20,
      titre: "Pause Coaching avec Maryline Guillet",
      texte: "Prendre du recul, clarifier ses priorités, explorer ses ressources et avancer autrement.",
      intervenante: "Maryline Guillet",
    },
  ],
  benefices: [
    { titre: "Prévention de l’épuisement", texte: "Des outils concrets pour relâcher la pression avant qu’elle ne pèse trop." },
    { titre: "Énergie l’après-midi", texte: "Une vraie coupure pour revenir à son poste plus disponible." },
    { titre: "Cohésion d’équipe", texte: "Un moment partagé hors des réunions, qui crée du lien." },
    { titre: "Démarche QVCT visible", texte: "Une action qui montre que l’humain compte chez vous." },
  ],
  formules: [
    {
      titre: "Des places dans nos pauses",
      prix: "15 à 20 € par personne",
      texte: "Vos salariés rejoignent nos pauses ouvertes chez Let’s Co Up. Vous réservez des places ou un pack.",
    },
    {
      titre: "Une pause dans vos locaux",
      texte: "Nous venons à vous, à la date de votre choix, pour une séance de yoga, d’hypnose ou de coaching.",
    },
    {
      titre: "Le cycle Kiff au Taf",
      prix: "Sur devis",
      texte: "Un programme sur plusieurs mois, ou un temps fort (semaine QVCT, séminaire), construit avec vous.",
    },
  ],
  intervenantes: [
    { nom: "Laure Bouvier", discipline: "Yoga" },
    {
      nom: "Cécile Pascual del Riquelme",
      discipline: "Hypnose",
      bio: "Hypnothérapeute ericksonienne, fondatrice de La Kokosphère.",
      photo: "/images/kiff-au-taf/hypnose-cecile-pascual-del-riquelme.webp",
    },
    { nom: "Maryline Guillet", discipline: "Coaching" },
  ],
  faq: [
    {
      question: "Faut-il avoir déjà pratiqué le yoga, l’hypnose ou le coaching ?",
      reponse: "Non. Les pauses sont ouvertes à tous, débutants compris, sans prérequis ni matériel.",
    },
    {
      question: "Une heure, est-ce compatible avec ma pause déjeuner ?",
      reponse: "Oui : la pause dure de 12h20 à 13h20, au centre du Mans.",
    },
    {
      question: "Comment réserver ?",
      reponse: "Contactez-nous par téléphone ou par e-mail en indiquant la pause qui vous intéresse.",
    },
    {
      question: "Mon entreprise peut-elle prendre en charge la pause ?",
      reponse: "Oui. Elle peut réserver des places, un pack, ou une séance dans ses locaux. Contactez-nous pour un devis.",
    },
    {
      question: "Est-ce que l’hypnose remplace un suivi médical ?",
      reponse: "Non. La pause hypnose est un temps collectif de détente et de ressources. Elle ne remplace pas un suivi médical ou psychologique.",
    },
  ],
}
