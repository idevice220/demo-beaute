import { requireSession } from '@/lib/auth'
import { getSettings } from '@/lib/settings'
import { SettingsForm, type SettingsGroup } from '@/components/admin/SettingsForm'
import { PageHeader } from '@/components/admin/ui'

export const dynamic = 'force-dynamic'

const GROUPS: SettingsGroup[] = [
  {
    title: 'Identité & contact',
    description: 'En-tête, pied de page, section infos, boutons d’appel et d’itinéraire.',
    fields: [
      { key: 'name', label: 'Nom de l’institut', type: 'text', required: true, half: true },
      { key: 'tagline', label: 'Sous-titre', type: 'text', half: true, placeholder: 'Institut de beauté' },
      { key: 'city', label: 'Ville', type: 'text', half: true },
      { key: 'since', label: 'Depuis (année)', type: 'text', half: true, placeholder: '2015' },
      { key: 'phone', label: 'Téléphone', type: 'text', required: true, half: true },
      { key: 'email', label: 'E-mail', type: 'text', half: true },
      { key: 'address', label: 'Adresse', type: 'text' },
      { key: 'maps', label: 'Lien Google Maps (itinéraire)', type: 'text' },
      { key: 'instagram', label: 'Lien Instagram', type: 'text', half: true, placeholder: 'https://instagram.com/…' },
      { key: 'instagram_handle', label: 'Pseudo Instagram affiché', type: 'text', half: true, placeholder: '@lecrin.paris' },
    ],
  },
  {
    title: 'Page d’accueil & nuancier',
    description: 'La grande phrase et les teintes de vernis que les clientes essaient sur la main. Tout le site prend la couleur choisie.',
    fields: [
      { key: 'hero_title', label: 'Début de la phrase', type: 'text', half: true, placeholder: 'Repartez en' },
      { key: 'hero_accent', label: 'Fin de la phrase', type: 'text', half: true, placeholder: '{teinte}.', help: '{teinte} est remplacé par le nom du vernis choisi.' },
      { key: 'hero_text', label: 'Texte d’accroche', type: 'textarea', rows: 3 },
      { key: 'teintes', label: 'Teintes (une par ligne : nom | couleur)', type: 'lines', rows: 16, placeholder: 'Grenadine | #D7263D', help: 'La première est celle de l’ouverture du site.' },
    ],
  },
  {
    title: 'Rituels & fidélité',
    fields: [
      { key: 'offer_on', label: 'Afficher la phrase au-dessus des rituels', type: 'toggle' },
      { key: 'offer_text', label: 'Phrase', type: 'text', placeholder: 'Jusqu’à 20 % de moins que les soins pris un par un' },
      { key: 'fidelity_on', label: 'Afficher la section fidélité', type: 'toggle' },
      { key: 'fidelity_title', label: 'Titre fidélité', type: 'text' },
      { key: 'fidelity_text', label: 'Texte fidélité', type: 'textarea', rows: 3 },
    ],
  },
  {
    title: 'Cartes cadeaux, accès, pied de page',
    fields: [
      { key: 'gift_amounts', label: 'Montants proposés (€, séparés par des virgules)', type: 'text', placeholder: '50,80,120,150' },
      { key: 'access_train', label: 'Accès transports', type: 'text' },
      { key: 'access_parking', label: 'Stationnement', type: 'text' },
      { key: 'newsletter_title', label: 'Titre de la newsletter', type: 'text' },
      { key: 'footer_text', label: 'Texte du pied de page', type: 'textarea', rows: 2 },
    ],
  },
]

export default async function ReglagesPage() {
  const { tenant } = await requireSession()
  const settings = await getSettings(tenant)
  return (
    <div>
      <PageHeader title="Réglages & textes" description="Coordonnées, titres, teintes : tout ce qui n’est pas une liste se modifie ici." />
      <SettingsForm groups={GROUPS} initial={settings} />
    </div>
  )
}
