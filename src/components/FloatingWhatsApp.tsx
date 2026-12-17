import { SITE_CONFIG, type Language } from '../data/siteConfig';
import type { SiteCopy } from '../data/translations';
import { buildWhatsAppUrl } from '../utils/consultation';
import { WhatsAppIcon } from './SocialIcons';

interface FloatingWhatsAppProps {
  lang: Language;
  copy: SiteCopy['floatingWhatsapp'];
}

/**
 * Official green WhatsApp floating button designed to sit cleanly
 * above the ZAWAYA Smart Assistant button in the corner action stack.
 */
export function FloatingWhatsApp({ lang, copy }: FloatingWhatsAppProps) {
  const whatsappUrl = buildWhatsAppUrl(SITE_CONFIG.whatsappDefaultMessage[lang]);

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={copy.ariaLabel}
      title={copy.tooltip}
      className="group inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-[0_10px_24px_-6px_rgba(37,211,102,0.55)] transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
    >
      <WhatsAppIcon className="w-7 h-7 shrink-0" />
    </a>
  );
}
