export const company = {
  name: 'A PRO GARDE',
  logo: '/logo-officiel.webp',
  site: process.env.SITE_URL || '',
  phone: '0667775010',
  phoneSecondary: '0670736284',
  whatsapp: process.env.COMPANY_WHATSAPP || '',
  email: process.env.COMPANY_EMAIL || '',
  address: process.env.COMPANY_ADDRESS || '',
  hours: process.env.COMPANY_HOURS || '',
  map: process.env.COMPANY_MAP_URL || '',
  mapEmbed: process.env.COMPANY_MAP_EMBED_URL || '',
  social: process.env.COMPANY_SOCIAL_URL || '',
  legal: process.env.COMPANY_LEGAL_DETAILS || '',
  privacy: process.env.COMPANY_PRIVACY_DETAILS || '',
};

export const services = [
  {
    seoTitle: 'Service de gardiennage et sécurité au Maroc',
    seoDescription: 'A PRO GARDE propose un service de gardiennage au Maroc pour les entreprises, administrations et immeubles : agents de sécurité, contrôle des accès et rondes.',
    slug: 'gardiennage', number: '01', short: 'Gardiennage', title: 'Gardiennage & sécurité', image: '/images/securite.webp',
    alt: 'Agent de sécurité de dos dans un bâtiment contemporain', headline: 'Protéger vos espaces, garantir votre tranquillité.',
    description: 'Contrôle des accès, surveillance et gardiennage professionnel adaptés aux usages de votre site.',
    prestations: ['Contrôle des entrées et sorties', 'Rondes et surveillance des zones sensibles', 'Accueil et orientation des visiteurs', 'Signalement des incidents et transmission des consignes'],
    benefits: ['Des accès mieux maîtrisés', 'Une présence adaptée aux horaires du site', 'Une meilleure continuité des consignes'],
    clients: 'Entreprises, administrations, immeubles de bureaux et sites logistiques.',
    faq: [['Peut-on définir des horaires spécifiques ?', 'Oui. Les horaires, les zones à surveiller et les consignes sont définis avec vous lors de l’analyse du site.'], ['Les missions incluent-elles des rondes ?', 'Les rondes peuvent être intégrées à la prestation selon les besoins, les accès et les procédures du site.']],
    question: 'Quels accès ou horaires faut-il couvrir ?',
  },
  {
    seoTitle: 'Nettoyage professionnel au Maroc',
    seoDescription: 'A PRO GARDE assure le nettoyage professionnel des bureaux, locaux commerciaux et parties communes au Maroc, selon la fréquence adaptée à votre site.',
    slug: 'nettoyage', number: '02', short: 'Nettoyage', title: 'Nettoyage professionnel', image: '/images/nettoyage.webp',
    alt: 'Agent utilisant une autolaveuse dans un atrium lumineux', headline: 'La propreté comme signature de votre environnement.',
    description: 'Entretien de bureaux, locaux commerciaux, immeubles et parties communes, en tenant compte de leur fréquentation.',
    prestations: ['Entretien des sols et surfaces', 'Nettoyage des bureaux et espaces partagés', 'Entretien des sanitaires', 'Interventions ponctuelles de remise en état'],
    benefits: ['Des lieux accueillants au quotidien', 'Des créneaux compatibles avec votre activité', 'Un programme adapté aux surfaces et aux usages'],
    clients: 'Bureaux, commerces, administrations, syndics et gestionnaires d’immeubles.',
    faq: [['Intervenez-vous en dehors des heures d’ouverture ?', 'Les créneaux peuvent être ajustés à l’occupation du site et aux conditions d’accès convenues.'], ['Peut-on demander un nettoyage ponctuel ?', 'Oui. Indiquez les surfaces, leur état et la date souhaitée dans votre demande.']],
    question: 'Quelles surfaces et zones faut-il nettoyer ?',
  },
  {
    seoTitle: 'Entretien des espaces verts au Maroc',
    seoDescription: 'Jardinage et entretien des espaces verts au Maroc avec A PRO GARDE : taille, entretien paysager et soins des plantations adaptés à votre site.',
    slug: 'jardinage', number: '03', short: 'Jardinage', title: 'Jardinage & espaces verts', image: '/images/jardinage.webp',
    alt: 'Jardin contemporain planté d’oliviers et de graminées', headline: 'Des espaces verts entretenus avec exigence.',
    description: 'Jardinage, taille et entretien paysager adaptés aux végétaux, aux saisons et à l’usage de vos extérieurs.',
    prestations: ['Tonte et entretien des pelouses', 'Taille de haies et arbustes', 'Entretien des massifs et des plantations', 'Remise en état et aménagement paysager'],
    benefits: ['Des extérieurs soignés au fil des saisons', 'Un entretien adapté aux végétaux', 'Des espaces accueillants pour leurs usagers'],
    clients: 'Entreprises, administrations, résidences et gestionnaires de sites.',
    faq: [['La fréquence change-t-elle selon la saison ?', 'Le planning peut évoluer selon la croissance des végétaux et les besoins du jardin.'], ['Peut-on demander la remise en état d’un espace ?', 'Oui. Décrivez la végétation en place, l’accès au site et le résultat souhaité.']],
    question: 'Quel type de végétation ou de terrain faut-il entretenir ?',
  },
] as const;

export const steps = ['Expression du besoin', 'Analyse de votre demande', 'Proposition personnalisée', 'Mise en place de la prestation'];
export const commitments = ['Accompagnement personnalisé', 'Solutions adaptées aux besoins', 'Professionnalisme', 'Qualité des prestations', 'Réactivité', 'Suivi des demandes'];
