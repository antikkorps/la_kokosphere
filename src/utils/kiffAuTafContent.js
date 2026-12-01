import { sessionOn, upcomingSessions } from "./kiffAuTafDates.js"

// Shape of an empty document: an array emptied in Sanity comes back missing
const EMPTY = { pauses: [], benefices: [], formules: [], intervenantes: [], faq: [] }

/**
 * Displayed content. Without a Sanity document, the mockup's; once the
 * document exists it is authoritative: a field Cécile emptied stays empty
 * instead of bringing the mockup text back.
 */
export function mergeContent(defaults, doc, imageUrl) {
  const content = doc ? { ...EMPTY, ...withoutNulls(doc) } : { ...defaults }
  content.intervenantes = content.intervenantes.map((p) => ({ ...p, photo: photoUrl(p.photo, imageUrl) }))
  return content
}

function withoutNulls(doc) {
  return Object.fromEntries(Object.entries(doc).filter(([, value]) => value !== null && value !== undefined))
}

/** Sanity photo (image object) or local path from the defaults. */
function photoUrl(photo, imageUrl) {
  if (!photo) return undefined
  if (typeof photo === "string") return photo
  return photo.asset?._ref ? imageUrl(photo) : undefined
}

/**
 * CDN parameters reproducing the crop and hotspot chosen in the Studio. The
 * original dimensions are encoded in the asset reference:
 * image-<id>-<width>x<height>-<format>.
 */
export function sanityImageParams(photo) {
  const params = []
  const [, w, h] = photo.asset?._ref?.match(/-(\d+)x(\d+)-/) ?? []
  if (photo.crop && w) {
    const { top = 0, bottom = 0, left = 0, right = 0 } = photo.crop
    const rect = [left * w, top * h, w * (1 - left - right), h * (1 - top - bottom)].map(Math.round)
    params.push(`rect=${rect.join(",")}`)
  }
  if (photo.hotspot) params.push(`crop=focalpoint&fp-x=${photo.hotspot.x}&fp-y=${photo.hotspot.y}`)
  return params.join("&")
}

/**
 * Upcoming sessions: those entered in Sanity, sorted, past ones dropped.
 * With no document at all we fall back to the usual calendar; a document
 * without dates, however, means no session is scheduled.
 */
export function sessionsFor(doc, now = new Date()) {
  if (!doc) return upcomingSessions(now)
  return (doc.sessions ?? [])
    .filter((s) => s?.date && s?.pause)
    .map((s) => sessionOn(s.date, s.pause))
    .filter((s) => new Date(s.endDate) > now)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
}

/** « 15 à 20 € », from the session prices. */
export function fourchettePrix(pauses) {
  const prix = pauses.map((p) => p.prix).filter((p) => typeof p === "number")
  if (prix.length === 0) return null
  const [min, max] = [Math.min(...prix), Math.max(...prix)]
  return min === max ? `${min} €` : `${min} à ${max} €`
}

/** « yoga 15 €, hypnose 20 €, coaching 20 € » */
export function tarifsTexte(pauses) {
  return pauses
    .filter((p) => typeof p.prix === "number")
    .map((p) => `${p.type} ${p.prix} €`)
    .join(", ")
}
