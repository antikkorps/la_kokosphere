import { test } from "node:test"
import assert from "node:assert/strict"
import { upcomingSessions } from "../src/utils/kiffAuTafDates.js"

/**
 * Fallback Kiff au Taf dates: one session on each of the first three
 * Thursdays of the month, always in the same order. Pure logic, so tested
 * at source like the Netlify functions.
 */

const at = (iso) => new Date(iso)
const starts = (sessions) => sessions.map((s) => `${s.startDate} ${s.pause}`)

test("en début de mois, les trois pauses du mois", () => {
  assert.deepEqual(starts(upcomingSessions(at("2026-12-01T08:00:00Z"))), [
    "2026-12-03T12:20:00+01:00 yoga",
    "2026-12-10T12:20:00+01:00 hypnose",
    "2026-12-17T12:20:00+01:00 coaching",
  ])
})

test("une pause terminée laisse la place à celle du mois suivant", () => {
  // 3 December 2026, 13:30 in Paris: the yoga session has just ended
  assert.deepEqual(starts(upcomingSessions(at("2026-12-03T12:30:00Z"))), [
    "2026-12-10T12:20:00+01:00 hypnose",
    "2026-12-17T12:20:00+01:00 coaching",
    "2027-01-07T12:20:00+01:00 yoga",
  ])
})

test("une pause en cours reste affichée", () => {
  const [first] = upcomingSessions(at("2026-12-03T11:45:00Z"))
  assert.equal(first.startDate, "2026-12-03T12:20:00+01:00")
})

test("l'heure d'été donne un décalage +02:00", () => {
  const [first] = upcomingSessions(at("2027-06-01T08:00:00Z"))
  assert.equal(first.startDate, "2027-06-03T12:20:00+02:00")
  assert.equal(first.endDate, "2027-06-03T13:20:00+02:00")
})

test("le libellé est en français, jour capitalisé", () => {
  const [first] = upcomingSessions(at("2026-12-01T08:00:00Z"))
  assert.equal(first.label, "Jeudi 3 décembre 2026")
})
