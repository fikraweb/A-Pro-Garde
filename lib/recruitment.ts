export const maxCvSize = 10 * 1024 * 1024;
export const pdfMediaType = 'application/pdf';

export const applicationStatuses = [
  ['nouveau', 'Nouveau CV'],
  ['en-cours', 'En cours'],
  ['retenu', 'Retenu'],
  ['non-retenu', 'Non retenu'],
] as const;

export const applicationRoles = [
  ['gardiennage', 'Gardiennage'],
  ['nettoyage', 'Nettoyage'],
  ['jardinage', 'Jardinage'],
  ['autre', 'Autre poste'],
] as const;

export const applicationReference = /^CV-[A-F0-9]{16}$/;
