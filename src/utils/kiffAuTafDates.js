/**
 * Kiff au Taf session dates in Paris time. The usual rhythm (1st Thursday
 * yoga, 2nd hypnosis, 3rd coaching) is the fallback when Sanity has none.
 */

import { horaire, PAUSE_TYPES } from "../data/kiffAuTaf.js"

const TIME_ZONE = "Europe/Paris"
const THURSDAY = 4
const PAUSES = PAUSE_TYPES.map((p) => p.value)
const START = horaire.debut
const END = horaire.fin

const pad = (n) => String(n).padStart(2, "0")

/** Paris UTC offset on that day (+01:00 or +02:00), DST included. */
function parisOffset(year, month, day) {
  const noonUtc = new Date(Date.UTC(year, month, day, 12))
  const name = new Intl.DateTimeFormat("en", { timeZone: TIME_ZONE, timeZoneName: "longOffset" })
    .formatToParts(noonUtc)
    .find((part) => part.type === "timeZoneName").value
  return name.replace("GMT", "") || "+00:00"
}

function nthThursday(year, month, n) {
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay()
  return 1 + ((THURSDAY - firstWeekday + 7) % 7) + (n - 1) * 7
}

function frenchLabel(year, month, day) {
  const label = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month, day)))
  return label.charAt(0).toUpperCase() + label.slice(1)
}

/** A session on a given day ("YYYY-MM-DD"), at Paris time. */
export function sessionOn(isoDay, pause) {
  const [year, month, day] = isoDay.split("-").map(Number)
  const offset = parisOffset(year, month - 1, day)
  return {
    pause,
    label: frenchLabel(year, month - 1, day),
    startDate: `${isoDay}T${START}:00${offset}`,
    endDate: `${isoDay}T${END}:00${offset}`,
  }
}

function sessionOf(year, month, index) {
  const day = nthThursday(year, month, index + 1)
  return sessionOn(`${year}-${pad(month + 1)}-${pad(day)}`, PAUSES[index])
}

/**
 * The next `count` sessions not finished at `now`, on the usual rhythm
 * (1st Thursday yoga, 2nd hypnosis, 3rd coaching). Fallback when Sanity has nothing.
 */
export function upcomingSessions(now = new Date(), count = 3) {
  const sessions = []
  let year = now.getUTCFullYear()
  let month = now.getUTCMonth()
  while (sessions.length < count) {
    for (let i = 0; i < PAUSES.length && sessions.length < count; i++) {
      const session = sessionOf(year, month, i)
      if (new Date(session.endDate) > now) sessions.push(session)
    }
    month = (month + 1) % 12
    if (month === 0) year++
  }
  return sessions
}
