import { ContactForm } from '../../components/forms';
import { CTA, Eyebrow, Intro } from '../../components/shared';
import { company } from '../../lib/company';
import { pageMeta } from '../../lib/seo';
export const metadata = pageMeta('Contact', 'Contactez A PRO GARDE au sujet de vos besoins ou d’une prestation en cours.', '/contact');

export default function Contact() {
  return <><Intro label="Contact" title="Restons en contact."><p>Une question sur nos prestations ou une demande en cours ? Écrivez-nous.</p></Intro>
    <section className="wrap contact-layout"><aside><Eyebrow>A PRO GARDE</Eyebrow><h2>Échangeons sur vos besoins.</h2><dl>
      {company.phone && <><dt>Téléphone</dt><dd><a href={'tel:' + company.phone.replace(/\s/g, '')}>{company.phone}</a></dd></>}
      {company.email && <><dt>Email</dt><dd><a href={'mailto:' + company.email}>{company.email}</a></dd></>}
      {company.address && <><dt>Adresse</dt><dd>{company.address}</dd></>}
      {company.hours && <><dt>Horaires</dt><dd>{company.hours}</dd></>}
      {company.whatsapp && <><dt>WhatsApp</dt><dd><a href={'https://wa.me/' + company.whatsapp.replace(/\D/g, '')}>Écrire sur WhatsApp</a></dd></>}
      {company.address && company.map && <><dt>Localisation</dt><dd><a href={company.map}>Voir sur la carte</a></dd></>}
    </dl>{company.address && company.mapEmbed.startsWith('https://') && <iframe className="contact-map" title="Localisation d’A PRO GARDE" src={company.mapEmbed} loading="lazy" referrerPolicy="no-referrer" />}
      <CTA muted /></aside><ContactForm /></section>
  </>;
}
