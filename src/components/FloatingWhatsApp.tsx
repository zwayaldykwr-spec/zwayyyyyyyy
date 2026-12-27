import { SITE_CONFIG } from '../data/siteConfig';
import { useSiteContent } from '../context/SiteContentContext';
import { WhatsAppIcon } from './SocialIcons';

interface FloatingWhatsAppProps {
  lang?: 'ar' | 'en';
  copy?: {
    ariaLabel?: string;
    tooltip?: string;
  };
}

/**
 * Floating WhatsApp quick-contact button positioned cleanly in the corner
 * without cluttering content or exceeding mobile sticky-height limits.
 */
export function FloatingWhatsApp({ lang = 'ar', copy }: FloatingWhatsAppProps = {}) {
  const { getWhatsAppUrl } = useSiteContent();
  const whatsappUrl =
    lang === 'en'
      ? getWhatsAppUrl(SITE_CONFIG.whatsappDefaultMessage.en)
      : getWhatsAppUrl();

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={copy?.ariaLabel || 'تواصل معنا مباشرة عبر واتساب'}
      title={copy?.tooltip || 'تواصل عبر واتساب'}
      className="fixed bottom-4 right-4 z-40 inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-[0_10px_24px_-6px_rgba(37,211,102,0.5)] ring-2 ring-white/80 dark:ring-[#0B0B0D]/80 transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
    >
      <WhatsAppIcon className="w-7 h-7 shrink-0" />
    </a>
  );
}
