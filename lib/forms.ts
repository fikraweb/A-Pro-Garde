export const serviceSlugs = ['gardiennage', 'nettoyage', 'jardinage'] as const;
export const clientTypes = ['Entreprise', 'Administration', 'Particulier'];
export const frequencies = ['Ponctuelle', 'Quotidienne', 'Hebdomadaire', 'Mensuelle', 'À définir'];
export const contactMethods = ['Téléphone', 'Email'];
export const statuses = ['Nouvelle demande', 'En cours', 'Devis envoyé', 'Acceptée', 'Refusée'] as const;

export const labels: Record<string, string> = {
  clientType: 'Type de client', organization: 'Entreprise ou organisme', property: 'Type de bâtiment ou de terrain',
  city: 'Ville', address: 'Adresse du site', surface: 'Surface approximative (m²)', frequency: 'Fréquence souhaitée',
  startDate: 'Date de début souhaitée', description: 'Description détaillée du projet', name: 'Nom complet',
  phone: 'Téléphone', email: 'Email', method: 'Mode de contact préféré', message: 'Votre message',
};
export const projectFields = ['clientType', 'organization', 'property', 'city', 'address', 'surface', 'frequency', 'startDate', 'description'];
export const contactFields = ['name', 'phone', 'email', 'method'];
export type Fields = Record<string, string>;
export type Errors = Record<string, string>;

export function cleanFields(input: unknown, keys: string[]): Fields {
  if (!input || typeof input !== 'object') return {};
  const record = input as Record<string, unknown>;
  return Object.fromEntries(keys.map(key => {
    const value = typeof record[key] === 'string' ? record[key].trim() : '';
    if (key !== 'phone' && key !== 'surface') return [key, value];
    const digits = value.replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 0xf));
    return [key, key === 'surface' ? digits.replace(/[٫,]/g, '.') : digits];
  }));
}
export function validateFields(fields: Fields, keys: string[]): Errors {
  const errors: Errors = {};
  for (const key of keys) {
    const value = fields[key] || '';
    const required = ['clientType', 'property', 'city', 'frequency', 'description', 'name', 'email', 'method', 'message'].includes(key)
      || (key === 'organization' && ['Entreprise', 'Administration'].includes(fields.clientType))
      || (key === 'phone' && fields.method === 'Téléphone');
    const limit = ['description', 'message'].includes(key) ? 4000 : 250;
    if (required && !value) errors[key] = 'Ce champ est requis.';
    else if (value.length > limit) errors[key] = `Limite de ${limit} caractères.`;
    else if (key === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) errors[key] = 'Saisissez une adresse email valide.';
    else if (key === 'phone' && value && (!/^\+?[\d ().-]+$/.test(value) || !/^\d{7,15}$/.test(value.replace(/\D/g, '')))) errors[key] = 'Saisissez un numéro valide.';
    else if (key === 'surface' && value && (!/^\d+(\.\d{1,2})?$/.test(value) || Number(value) <= 0)) errors[key] = 'Saisissez une surface positive.';
    else if (key === 'startDate' && value && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || new Date(value).toString() === 'Invalid Date' || !new Date(value).toISOString().startsWith(value))) errors[key] = 'Saisissez une date valide.';
    else if (key === 'clientType' && value && !clientTypes.includes(value)) errors[key] = 'Choisissez un type de client.';
    else if (key === 'frequency' && value && !frequencies.includes(value)) errors[key] = 'Choisissez une fréquence.';
    else if (key === 'method' && value && !contactMethods.includes(value)) errors[key] = 'Choisissez un mode de contact.';
  }
  return errors;
}
