import { lieu, pauseCourt } from "../data/kiffAuTaf.js"

/** schema.org Event block for one session, as specified by the SEO sheet. */
export function eventSchema(session, pause, pageUrl, bookingUrl) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `Kiff au Taf · ${pauseCourt(session.pause)}`,
    startDate: session.startDate,
    endDate: session.endDate,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "Place",
      name: lieu.nom,
      address: {
        "@type": "PostalAddress",
        streetAddress: lieu.rue,
        postalCode: lieu.codePostal,
        addressLocality: lieu.ville,
        addressCountry: "FR",
      },
    },
    organizer: { "@type": "Organization", name: "Kiff au Taf", url: pageUrl },
    ...(pause?.intervenante && { performer: { "@type": "Person", name: pause.intervenante } }),
    offers: {
      "@type": "Offer",
      ...(typeof pause?.prix === "number" && { price: String(pause.prix) }),
      priceCurrency: "EUR",
      url: bookingUrl,
      availability: "https://schema.org/InStock",
    },
  }
}

export function faqSchema(questions) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    // Google rejects a Question without an answer
    mainEntity: questions.filter((q) => q.question && q.reponse).map(({ question, reponse }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: reponse },
    })),
  }
}
