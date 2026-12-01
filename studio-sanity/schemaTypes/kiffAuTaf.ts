// Singleton for the Kiff au Taf page (/kiff-au-taf-pause-midi-le-mans/).
// Page headings (H1, H2, title tag) stay in code: they follow the SEO sheet
// and must not drift with content edits.

const PAUSE_OPTIONS = [
  {title: 'Pause Yoga', value: 'yoga'},
  {title: 'Pause Hypnose', value: 'hypnose'},
  {title: 'Pause Coaching', value: 'coaching'},
]

const texte = (name: string, title: string, description?: string) => ({
  name,
  title,
  type: 'text',
  rows: 3,
  group: 'textes',
  description,
})

export default {
  name: 'kiffAuTaf',
  title: 'Kiff au Taf',
  type: 'document',
  groups: [
    {name: 'dates', title: 'Dates et réservation', default: true},
    {name: 'textes', title: 'Textes'},
    {name: 'pauses', title: 'Pauses'},
    {name: 'entreprises', title: 'Entreprises'},
    {name: 'intervenantes', title: 'Intervenantes'},
    {name: 'faq', title: 'FAQ'},
  ],
  fields: [
    {
      name: 'sessions',
      title: 'Prochaines dates',
      type: 'array',
      group: 'dates',
      description:
        "Les dates passées disparaissent toutes seules du site. Les trois prochaines sont affichées. Horaire : 12h20 – 13h20.",
      of: [
        {
          type: 'object',
          name: 'session',
          fields: [
            {name: 'date', title: 'Date', type: 'date', validation: (R: any) => R.required()},
            {
              name: 'pause',
              title: 'Pause',
              type: 'string',
              options: {list: PAUSE_OPTIONS, layout: 'radio', direction: 'horizontal'},
              validation: (R: any) => R.required(),
            },
          ],
          preview: {
            select: {date: 'date', pause: 'pause'},
            prepare: ({date, pause}: {date?: string; pause?: string}) => ({
              title: date ? new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', {dateStyle: 'full'}) : 'Date à choisir',
              subtitle: PAUSE_OPTIONS.find((p) => p.value === pause)?.title,
            }),
          },
        },
      ],
    },
    {
      name: 'eventbriteUrl',
      title: 'Lien Eventbrite',
      type: 'url',
      group: 'dates',
      description: 'Vide : les boutons de réservation mènent à la page Contact.',
    },
    {
      name: 'placesParPause',
      title: 'Nombre de places par pause',
      type: 'number',
      group: 'dates',
      description: 'Vide : le nombre de places n’est pas affiché.',
    },

    texte('heroIntro', 'Introduction (haut de page)'),
    texte('introConstat', 'Bandeau jaune : le constat'),
    texte('introReponse', 'Bandeau jaune : ce que propose Kiff au Taf'),
    texte('introAccroche', 'Bandeau jaune : phrase en gras'),

    {
      name: 'pauses',
      title: 'Les trois pauses',
      type: 'array',
      group: 'pauses',
      of: [
        {
          type: 'object',
          name: 'pause',
          fields: [
            {name: 'type', title: 'Type', type: 'string', options: {list: PAUSE_OPTIONS}, validation: (R: any) => R.required()},
            {name: 'titre', title: 'Titre', type: 'string', validation: (R: any) => R.required()},
            {name: 'rang', title: 'Rythme', type: 'string', description: 'Ex. « 1er jeudi du mois »'},
            {name: 'prix', title: 'Prix (€)', type: 'number'},
            {name: 'intervenante', title: 'Intervenante', type: 'string'},
            {name: 'texte', title: 'Description', type: 'text', rows: 3},
          ],
          preview: {select: {title: 'titre', subtitle: 'rang'}},
        },
      ],
    },

    {
      name: 'benefices',
      title: 'Bénéfices pour les entreprises',
      type: 'array',
      group: 'entreprises',
      of: [
        {
          type: 'object',
          name: 'benefice',
          fields: [
            {name: 'titre', title: 'Titre', type: 'string', validation: (R: any) => R.required()},
            {name: 'texte', title: 'Texte', type: 'text', rows: 2},
          ],
        },
      ],
    },
    {
      name: 'formules',
      title: 'Formules entreprises',
      type: 'array',
      group: 'entreprises',
      of: [
        {
          type: 'object',
          name: 'formule',
          fields: [
            {name: 'titre', title: 'Titre', type: 'string', validation: (R: any) => R.required()},
            {name: 'prix', title: 'Prix', type: 'string', description: 'Texte libre : « Sur devis », « 150 € la séance »…'},
            {name: 'texte', title: 'Description', type: 'text', rows: 3},
          ],
          preview: {select: {title: 'titre', subtitle: 'prix'}},
        },
      ],
    },

    {
      name: 'intervenantes',
      title: 'Intervenantes',
      type: 'array',
      group: 'intervenantes',
      of: [
        {
          type: 'object',
          name: 'intervenante',
          fields: [
            {name: 'nom', title: 'Nom', type: 'string', validation: (R: any) => R.required()},
            {name: 'discipline', title: 'Discipline', type: 'string'},
            {name: 'bio', title: 'Présentation (deux phrases)', type: 'text', rows: 3},
            {
              name: 'photo',
              title: 'Photo',
              type: 'image',
              options: {hotspot: true},
              description: 'Portrait, avec l’accord de la personne. Recadré en rond sur le site.',
            },
          ],
          preview: {select: {title: 'nom', subtitle: 'discipline', media: 'photo'}},
        },
      ],
    },

    {
      name: 'faq',
      title: 'Questions fréquentes',
      type: 'array',
      group: 'faq',
      of: [
        {
          type: 'object',
          name: 'question',
          fields: [
            {name: 'question', title: 'Question', type: 'string', validation: (R: any) => R.required()},
            {name: 'reponse', title: 'Réponse', type: 'text', rows: 3, validation: (R: any) => R.required()},
          ],
          preview: {select: {title: 'question'}},
        },
      ],
    },
  ],
  preview: {prepare: () => ({title: 'Kiff au Taf'})},
}
