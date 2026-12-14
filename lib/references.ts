type Reference = {
  id: string;
  name: string;
  illustration: { src: string; alt: { fr: string; ar: string } };
  showIllustration?: boolean;
  photos?: { src: string; alt: { fr: string; ar: string } }[];
};

export const references: Reference[] = [
  {
    id: 'ipiab-kenitra', name: 'IPIAB Kénitra',
    illustration: { src: '/images/reference-ipiab-kenitra.webp', alt: { fr: 'Vue de l’institut informatique IPIAB à Kénitra', ar: 'واجهة معهد المعلوميات IPIAB بالقنيطرة' } },
    showIllustration: true,
    photos: Array.from({ length: 27 }, (_, index) => ({
      src: '/images/ipiab-kenitra/photo-' + String(index + 1).padStart(2, '0') + '.webp',
      alt: {
        fr: 'Vue intérieure de l’institut IPIAB à Kénitra (' + (index + 1) + ')',
        ar: 'صورة داخلية لمعهد IPIAB بالقنيطرة (' + (index + 1) + ')',
      },
    })),
  },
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
    photos: [
      { src: '/images/reference-ibn-al-khatib-photo-1.webp', alt: { fr: 'Façade des classes préparatoires Ibn Al Khatib à Rabat', ar: 'واجهة الأقسام التحضيرية ابن الخطيب في الرباط' } },
      { src: '/images/reference-ibn-al-khatib-photo-2.webp', alt: { fr: 'Façade Ibn Al Khatib vue depuis la rue', ar: 'واجهة ابن الخطيب من الشارع' } },
      { src: '/images/reference-ibn-al-khatib-photo-3.webp', alt: { fr: 'Enseigne lumineuse CPGE sur la façade', ar: 'اللافتة المضيئة للأقسام التحضيرية على الواجهة' } },
      { src: '/images/reference-ibn-al-khatib-photo-4.webp', alt: { fr: 'Entrée des classes préparatoires Ibn Al Khatib', ar: 'مدخل الأقسام التحضيرية ابن الخطيب' } },
    ],
    illustration: { src: '/images/reference-ibn-al-khatib.webp', alt: { fr: 'Illustration d’un campus scolaire', ar: 'رسم توضيحي لحرم تعليمي' } },
  },
];
