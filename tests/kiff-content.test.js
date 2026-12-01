import { test, describe } from "node:test"
import assert from "node:assert/strict"
import { mergeContent, sessionsFor, sanityImageParams } from "../src/utils/kiffAuTafContent.js"
import { faqSchema } from "../src/utils/kiffAuTafSchemas.js"
import { visibleDates } from "../src/utils/kiffAuTafVisibility.js"
import { defaults } from "../src/data/kiffAuTafDefaults.js"

/**
 * Kiff au Taf content comes from Sanity, falling back to the mockup texts
 * while the document does not exist. Pure logic, tested at source.
 */

const fakeImageUrl = (photo) => `https://cdn.example/${photo.asset._ref}`
const at = (iso) => new Date(iso)

test("sans document Sanity, le contenu de la maquette", () => {
  const content = mergeContent(defaults, null, fakeImageUrl)
  assert.deepEqual(content.faq, defaults.faq)
  assert.equal(content.heroIntro, defaults.heroIntro)
})

test("un document Sanity fait foi, champ vidé compris", () => {
  // Sanity drops an emptied field or array: it comes back missing, not []
  const content = mergeContent(defaults, { eventbriteUrl: "https://eventbrite.fr/x", formules: defaults.formules }, fakeImageUrl)
  assert.equal(content.eventbriteUrl, "https://eventbrite.fr/x")
  assert.deepEqual(content.faq, [])
  assert.equal(content.heroIntro, undefined)
  assert.deepEqual(content.formules, defaults.formules)
})

test("les photos Sanity deviennent des URLs, les chemins locaux restent", () => {
  const doc = {
    intervenantes: [
      { nom: "A", discipline: "Yoga", photo: { asset: { _ref: "image-abc-320x320-webp" } } },
      { nom: "B", discipline: "Coaching", photo: "/images/b.webp" },
      { nom: "C", discipline: "Hypnose" },
    ],
  }
  const photos = mergeContent(defaults, doc, fakeImageUrl).intervenantes.map((p) => p.photo ?? null)
  assert.deepEqual(photos, ["https://cdn.example/image-abc-320x320-webp", "/images/b.webp", null])
})

test("dates saisies : triées, passées écartées, heure de Paris", () => {
  const doc = {
    sessions: [
      { date: "2026-12-10", pause: "hypnose" },
      { date: "2026-11-26", pause: "yoga" },
      { date: "2027-07-01", pause: "coaching" },
    ],
  }
  const sessions = sessionsFor(doc, at("2026-12-01T08:00:00Z"))
  assert.deepEqual(
    sessions.map((s) => `${s.startDate} ${s.pause}`),
    ["2026-12-10T12:20:00+01:00 hypnose", "2027-07-01T12:20:00+02:00 coaching"]
  )
  assert.equal(sessions[0].label, "Jeudi 10 décembre 2026")
})

test("document sans dates : aucune date, pas de calcul de repli", () => {
  assert.deepEqual(sessionsFor({ faq: [] }, at("2026-12-01T08:00:00Z")), [])
})

test("sans document : les trois premiers jeudis calculés", () => {
  const sessions = sessionsFor(null, at("2026-12-01T08:00:00Z"))
  assert.deepEqual(sessions.map((s) => s.pause), ["yoga", "hypnose", "coaching"])
})

test("le recadrage et le point d'intérêt saisis dans Sanity sont appliqués", () => {
  const photo = {
    asset: { _ref: "image-abc-1000x2000-jpg" },
    crop: { top: 0.1, bottom: 0.2, left: 0.25, right: 0.25 },
    hotspot: { x: 0.5, y: 0.3 },
  }
  // rect in pixels: left 250, top 200, width 500, height 1400
  assert.equal(sanityImageParams(photo), "rect=250,200,500,1400&crop=focalpoint&fp-x=0.5&fp-y=0.3")
  assert.equal(sanityImageParams({ asset: { _ref: "image-abc-1000x2000-jpg" } }), "")
})

test("la FAQPage écarte les questions sans réponse", () => {
  const schema = faqSchema([{ question: "A ?", reponse: "Oui." }, { question: "B ?" }])
  assert.deepEqual(schema.mainEntity.map((q) => q.name), ["A ?"])
})

describe("dates masquées par le navigateur", () => {
  const now = Date.parse("2026-12-10T12:00:00Z")
  const ends = ["2026-12-03T13:20:00+01:00", "2026-12-10T13:20:00+01:00", "", "2026-12-17T13:20:00+01:00", "2027-01-07T13:20:00+01:00", "2027-01-14T13:20:00+01:00"]

  test("passées et illisibles retirées, trois visibles, la suite cachée", () => {
    assert.deepEqual(visibleDates(ends, now, 3), ["remove", "show", "remove", "show", "show", "hide"])
  })
})
