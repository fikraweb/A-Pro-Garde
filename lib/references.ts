type Reference = {
  id: string;
  name: string;
  illustration: { src: string; alt: { fr: string; ar: string } };
  photos?: { src: string; alt: { fr: string; ar: string } }[];
};

type ClientReview = {
  author: string;
  quote: { fr: string; ar: string };
  rating?: 1 | 2 | 3 | 4 | 5;
};

export const references: Reference[] = [
  {
    id: 'tayssir', name: 'Résidence Tayssir',
    illustration: { src: '/images/reference-tayssir.webp', alt: { fr: 'Illustration d’une résidence urbaine', ar: 'رسم توضيحي لإقامة سكنية حضرية' } },
  },
  {
    id: 'val-d-or', name: 'Résidence Val d’or Harhoura',
    photos: [{ src: '/images/reference-val-d-or-harhoura.avif', alt: { fr: 'Résidence Val d’or à Harhoura', ar: 'إقامة فال دور في الهرهورة' } }],
    illustration: { src: '/images/reference-val-d-or.webp', alt: { fr: 'Illustration d’une résidence côtière', ar: 'رسم توضيحي لإقامة سكنية ساحلية' } },
  },
  {
    id: 'ibn-al-khatib', name: 'Les classes préparatoires Ibn Al Khatib Rabat',
    illustration: { src: '/images/reference-ibn-al-khatib.webp', alt: { fr: 'Illustration d’un campus scolaire', ar: 'رسم توضيحي لحرم تعليمي' } },
  },
];

// Publish reviews supplied and approved by the client.
export const clientReviews: ClientReview[] = [];
