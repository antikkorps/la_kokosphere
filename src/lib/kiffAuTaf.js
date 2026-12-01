import { client } from "./sanity"

/**
 * The « Kiff au Taf » singleton Cécile edits in the Studio. The Sanity →
 * Netlify webhook rebuilds the site on every publish.
 */
const QUERY = `*[_type == "kiffAuTaf" && _id == "kiffAuTaf"][0] {
  eventbriteUrl,
  placesParPause,
  heroIntro,
  introConstat,
  introReponse,
  introAccroche,
  sessions[]{ date, pause },
  pauses[]{ type, rang, prix, titre, texte, intervenante },
  benefices[]{ titre, texte },
  formules[]{ titre, prix, texte },
  intervenantes[]{ nom, discipline, bio, photo },
  faq[]{ question, reponse }
}`

export async function getKiffAuTaf() {
  // No silent fallback: if Sanity is unreachable at build time, the mockup
  // texts would replace Cécile's. A failed build is better, Netlify then
  // keeps the current version online.
  return client.fetch(QUERY)
}
