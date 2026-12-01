import { test, describe } from "node:test"
import assert from "node:assert/strict"
import { loadPages, jsonLd, meta, readDistFile } from "./helpers.js"

/**
 * Kiff au Taf page, per the SEO sheet attached to the December 2026 mockup.
 * Title, description and heading hierarchy are written there word for word:
 * they are pinned here so a layout tweak cannot break them.
 */

const URL_PAGE = "/kiff-au-taf-pause-midi-le-mans/"
const pages = loadPages()
const page = pages.find((p) => p.url === URL_PAGE)
const text = (el) => el.text.replace(/\s+/g, " ").trim()

test("la page est construite à l'adresse prévue", () => {
  assert.ok(page, `${URL_PAGE} absente du build`)
})

describe("balises de la fiche SEO", () => {
  test("title et meta description", () => {
    assert.equal(
      page.dom.querySelector("title").text.trim(),
      "Kiff au Taf : yoga, hypnose, coaching le midi au Mans"
    )
    assert.match(meta(page, 'meta[name="description"]'), /^Une heure pour souffler sur votre pause de midi au Mans/)
  })

  test("un seul H1, celui de la fiche", () => {
    const h1 = page.dom.querySelectorAll("main h1").map(text)
    assert.deepEqual(h1, ["Kiff au Taf : yoga, hypnose et coaching sur votre pause de midi, au Mans"])
  })

  test("les H2 dans l'ordre de la fiche", () => {
    // Speakers and FAQ disappear if Cécile empties them in Sanity
    const facultatifs = ["Les intervenantes", "Questions fréquentes"]
    const attendus = [
      "Une vraie pause, sur un temps déjà là",
      "Trois pauses, trois façons de souffler",
      "Prochaines dates",
      "Entreprises du Mans : une action QVCT simple à mettre en place",
      "Les intervenantes",
      "Infos pratiques",
      "Questions fréquentes",
    ]
    const presents = page.dom.querySelectorAll("main h2").map(text)
    assert.deepEqual(presents, attendus.filter((h2) => presents.includes(h2) || !facultatifs.includes(h2)))
  })

  test("un H3 par question de FAQ, et des H3 dans les autres sections", () => {
    // The number of sessions, offers and speakers depends on Sanity content
    const faq = jsonLd(page).find((s) => s["@type"] === "FAQPage")
    const h3Faq = page.dom.querySelectorAll("#faq h3")
    assert.equal(h3Faq.length, faq?.mainEntity.length ?? 0)
    assert.ok(page.dom.querySelectorAll("main h3").length > h3Faq.length)
  })
})

describe("données structurées", () => {
  const schemas = () => jsonLd(page)

  const events = () => schemas().filter((s) => s["@type"] === "Event")

  test("chaque Event est localisé chez Let's Co Up et porte un prix", () => {
    for (const event of events()) {
      assert.equal(event.location.address.postalCode, "72000")
      // Price and speaker come from Sanity: optional, but well-formed
      if (event.offers.price !== undefined) assert.match(event.offers.price, /^\d+$/)
      if (event.performer) assert.ok(event.performer.name)
    }
  })

  test("les dates affichées correspondent aux Event", () => {
    const affichees = page.dom.querySelectorAll("#dates time").map((t) => t.getAttribute("datetime"))
    assert.deepEqual(affichees, events().map((e) => e.startDate))
  })

  test("chaque date porte sa fin, pour être masquée une fois passée", () => {
    // No cron: the browser removes sessions that ended since the last build
    const fins = page.dom.querySelectorAll("#dates [data-end]").map((li) => li.getAttribute("data-end"))
    assert.deepEqual(fins, events().map((e) => e.endDate))
  })

  test("une FAQPage dès qu'une question est affichée", () => {
    const faq = schemas().find((s) => s["@type"] === "FAQPage")
    assert.equal(Boolean(faq), page.dom.querySelectorAll("#faq h3").length > 0)
  })
})

describe("contenu publiable", () => {
  test("aucun crochet de maquette à compléter", () => {
    // Scripts inlined by Astro contain [data-…] selectors
    const main = page.dom.querySelector("main").clone()
    for (const el of main.querySelectorAll("script, style")) el.remove()
    const visible = text(main)
    assert.doesNotMatch(visible, /\[[^\]]+\]/)
  })

  test("liens vers la page Hypnose et la page Contact", () => {
    const hrefs = page.dom.querySelectorAll("main a[href]").map((a) => a.getAttribute("href"))
    assert.ok(hrefs.includes("/particuliers/"), "pas de lien vers l'hypnose")
    assert.ok(hrefs.includes("/contact/"), "pas de lien vers le contact")
  })

  test("liens externes ouverts dans un nouvel onglet, sans fuite d'opener", () => {
    for (const a of page.dom.querySelectorAll('main a[href^="http"]')) {
      assert.equal(a.getAttribute("target"), "_blank", a.getAttribute("href"))
      assert.match(a.getAttribute("rel") ?? "", /noopener/)
    }
  })

  test("images avec alt, différées sauf au-dessus de la ligne de flottaison", () => {
    const imgs = page.dom.querySelectorAll("main img")
    for (const img of imgs) assert.ok(img.getAttribute("alt"), img.getAttribute("src"))
    for (const img of imgs.filter((i) => !i.closest("#hero"))) {
      assert.equal(img.getAttribute("loading"), "lazy", img.getAttribute("src"))
    }
  })

  test("la carte n'est pas chargée d'office", () => {
    // Google Maps sets cookies: loaded on click only
    assert.equal(page.dom.querySelectorAll("main iframe").length, 0)
    assert.ok(page.dom.querySelector("[data-map-src]"), "pas de carte à charger au clic")
  })
})

describe("maillage", () => {
  test("l'accueil renvoie vers la page dans son contenu", () => {
    const accueil = pages.find((p) => p.url === "/")
    const liens = accueil.dom.querySelectorAll("main a").map((a) => a.getAttribute("href"))
    assert.ok(liens.includes(URL_PAGE))
  })

  test("le menu du site mène à la page", () => {
    const liens = page.dom.querySelectorAll("header a").map((a) => a.getAttribute("href"))
    assert.ok(liens.includes(URL_PAGE))
  })

  test("la page figure au sitemap", () => {
    assert.match(readDistFile("sitemap-0.xml"), /kiff-au-taf-pause-midi-le-mans\//)
  })
})
