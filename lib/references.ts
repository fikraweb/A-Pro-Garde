type Reference = {
  id: string;
  name: string;
  photos?: { src: string; alt: { fr: string; ar: string } }[];
};

type ClientReview = {
  author: string;
  quote: { fr: string; ar: string };
  rating?: 1 | 2 | 3 | 4 | 5;
};

export const references: Reference[] = [
  { id: 'tayssir', name: 'Résidence Tayssir' },
  { id: 'val-d-or', name: 'Résidence Val d’or Harhoura' },
  { id: 'ibn-al-khatib', name: 'Les classes préparatoires Ibn Al Khatib Rabat' },
];

// Publish reviews supplied and approved by the client.
export const clientReviews: ClientReview[] = [];
