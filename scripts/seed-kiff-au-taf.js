/**
 * Creates the « Kiff au Taf » Sanity document pre-filled with the mockup
 * content, so Cécile starts from a complete page instead of an empty form.
 * Run once:
 *
 *   SANITY_TOKEN=… npm run kiff:seed
 *
 * Needs a Sanity API token with Editor rights (not a deploy key).
 *
 * createIfNotExists: run again later, it never touches what Cécile entered.
 */
import { createClient } from "@sanity/client"
import { randomUUID } from "node:crypto"
import { createReadStream } from "node:fs"
import { defaults } from "../src/data/kiffAuTafDefaults.js"
import { upcomingSessions } from "../src/utils/kiffAuTafDates.js"

const token = process.env.SANITY_TOKEN
if (!token) {
  console.error("SANITY_TOKEN manquant : token d'API Sanity avec le droit Editor (sanity.io/manage > API > Tokens), pas une clé de déploiement.")
  process.exit(1)
}

const client = createClient({
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || "j41wv78y",
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  apiVersion: "2024-01-01",
  token,
  useCdn: false,
})

// Sanity requires a unique key on every array item
const withKeys = (items) => items.map((item) => ({ _key: randomUUID().slice(0, 12), ...item }))

async function uploadPhoto(path) {
  // Path relative to public/, whatever directory the script is run from
  const file = new URL(`../public${path}`, import.meta.url)
  const asset = await client.assets.upload("image", createReadStream(file), {
    filename: path.split("/").pop(),
  })
  return { _type: "image", asset: { _type: "reference", _ref: asset._id } }
}

async function intervenantes() {
  return Promise.all(
    defaults.intervenantes.map(async ({ photo, ...rest }) =>
      photo ? { ...rest, photo: await uploadPhoto(photo) } : rest
    )
  )
}

function document(people) {
  const { eventbriteUrl, placesParPause, ...textes } = defaults
  return {
    _id: "kiffAuTaf",
    _type: "kiffAuTaf",
    ...textes,
    sessions: withKeys(upcomingSessions(new Date(), 6).map((s) => ({ date: s.startDate.slice(0, 10), pause: s.pause }))),
    pauses: withKeys(defaults.pauses),
    benefices: withKeys(defaults.benefices),
    formules: withKeys(defaults.formules),
    intervenantes: withKeys(people),
    faq: withKeys(defaults.faq),
  }
}

const existing = await client.getDocument("kiffAuTaf")
if (existing) {
  console.log("Le document Kiff au Taf existe déjà : rien n'est modifié.")
} else {
  await client.createIfNotExists(document(await intervenantes()))
  console.log("Document Kiff au Taf créé. À relire et compléter dans le Studio.")
}
