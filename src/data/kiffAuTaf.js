/**
 * What stays fixed in code for Kiff au Taf: address, time slot and session
 * types. Texts Cécile can edit live in Sanity (« Kiff au Taf » document),
 * with kiffAuTafDefaults.js as fallback.
 */

export const PAGE_PATH = "/kiff-au-taf-pause-midi-le-mans/"

export const lieu = {
  nom: "Let’s Co Up",
  rue: "10 rue du Docteur Leroy",
  codePostal: "72000",
  ville: "Le Mans",
}

export const mapEmbedUrl =
  "https://www.google.com/maps?q=Let%27s+Co+Up,+10+rue+du+Docteur+Leroy,+72000+Le+Mans&output=embed"
export const mapLinkUrl =
  "https://www.google.com/maps/search/?api=1&query=Let%27s+Co+Up+10+rue+du+Docteur+Leroy+72000+Le+Mans"

// ISO times: kiffAuTafDates.js builds the JSON-LD dates from them
export const horaire = { debut: "12:20", fin: "13:20" }
const enFrancais = (heure) => heure.replace(":", "h")
export const plageHoraire = `${enFrancais(horaire.debut)} – ${enFrancais(horaire.fin)}`
export const plageHoraireTexte = `de ${enFrancais(horaire.debut)} à ${enFrancais(horaire.fin)}`

/** Session types, in Thursday order. The short label is used in the date list. */
export const PAUSE_TYPES = [
  { value: "yoga", court: "Pause Yoga" },
  { value: "hypnose", court: "Pause Hypnose" },
  { value: "coaching", court: "Pause Coaching" },
]

export const pauseCourt = (type) => PAUSE_TYPES.find((p) => p.value === type)?.court ?? type

// Internal linking required by the SEO sheet: fixed here, not left to editing
export const PAUSE_LINKS = {
  hypnose: { href: "/particuliers/", texte: "L’hypnose avec La Kokosphère" },
}
