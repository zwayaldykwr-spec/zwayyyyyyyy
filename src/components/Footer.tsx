import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { SITE_CONFIG, type Language } from '../data/siteConfig';
import { SERVICE_CATEGORIES } from '../data/services';
import type { SiteCopy } from '../data/translations';
import { buildWhatsAppUrl } from '../utils/consultation';
import { ZawayaLogo } from './ZawayaLogo';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from './SocialIcons';

interface FooterProps {
  lang: Language;
  copy: SiteCopy['footer'];
  navCopy: SiteCopy['nav'];
  onNavigateHome: (sectionId?: string) => void;
  onOpenPortfolioPage: () => void;
}

export function Footer({
  lang,
  copy,
  navCopy,
  onNavigateHome,
  onOpenPortfolioPage,
}: FooterProps) {
  const whatsappLink = buildWhatsAppUrl(SITE_CONFIG.whatsappDefaultMessage[lang]);

  const quickLinks = [
    { id: 'hero', label: navCopy.home },
    { id: 'about', label: navCopy.about },
    { id: 'services', label: navCopy.services },
    { id: 'portfolio', label: navCopy.portfolio },
    { id: 'why-zawaya', label: navCopy.why },
    { id: 'process', label: navCopy.process },
    { id: 'consultation', label: navCopy.consultCta },
    { id: 'contact', label: navCopy.contact },
  ];

  return (
    <footer className="zawaya-cv-section bg-[#202A29] text-[#EAE4D9] border-t border-white/10">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-16 pb-12 lg:pt-20 lg:pb-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-10 pb-14 border-b border-white/12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome('hero');
              }}
              aria-label="ZAWAYA | زوايا"
              className="inline-block"
            >
              <ZawayaLogo variant="light" size="lg" />
            </a>

            <p className="text-sm leading-[1.9] text-[#EAE4D9]/78 max-w-sm">
              {copy.description}
            </p>

            <div className="flex items-center gap-3 pt-2">
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-10 h-10 rounded-sm border border-white/18 hover:border-[#B49A72] hover:text-[#B49A72] flex items-center justify-center transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
              </a>
              <a
                href={SITE_CONFIG.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-sm border border-white/18 hover:border-[#B49A72] hover:text-[#B49A72] flex items-center justify-center transition-colors"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href={SITE_CONFIG.contact.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 rounded-sm border border-white/18 hover:border-[#B49A72] hover:text-[#B49A72] flex items-center justify-center transition-colors"
              >
                <FacebookIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white mb-5">
              {copy.quickLinksTitle}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#EAE4D9]/75">
              {quickLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome(link.id);
                    }}
                    className="hover:text-[#B49A72] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenPortfolioPage}
                  className="text-[#CBB694] hover:text-white transition-colors cursor-pointer"
                >
                  {copy.allProjectsLink}
                </button>
              </li>
            </ul>
          </div>

          {/* Core Services */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-5">
              {copy.servicesTitle}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#EAE4D9]/75">
              {SERVICE_CATEGORIES.map((category) => (
                <li key={category.id}>
                  <a
                    href="#services"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome('services');
                    }}
                    className="hover:text-[#B49A72] transition-colors"
                  >
                    {category.title[lang]}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Contact Details */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-5">
              {copy.contactTitle}
            </h3>
            <ul className="space-y-3.5 text-sm text-[#EAE4D9]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#B49A72] shrink-0 mt-1" aria-hidden="true" />
                <a
                  href={SITE_CONFIG.contact.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="leading-relaxed hover:text-[#B49A72] transition-colors"
                >
                  {SITE_CONFIG.contact.address[lang]}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#B49A72] shrink-0" aria-hidden="true" />
                <a
                  href={`tel:${SITE_CONFIG.contact.phoneTel}`}
                  dir="ltr"
                  className="hover:text-[#B49A72] transition-colors tabular-nums"
                >
                  {SITE_CONFIG.contact.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <WhatsAppIcon className="w-4 h-4 text-[#B49A72] shrink-0" />
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="hover:text-[#B49A72] transition-colors tabular-nums"
                >
                  {SITE_CONFIG.contact.whatsappDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#B49A72] shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  dir="ltr"
                  className="hover:text-[#B49A72] transition-colors"
                >
                  {SITE_CONFIG.contact.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#B49A72] shrink-0" aria-hidden="true" />
                <span>{SITE_CONFIG.contact.hours[lang]}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EAE4D9]/60">
          <p>{copy.copyright}</p>
          <p>
            {SITE_CONFIG.brand.combined} — {SITE_CONFIG.contact.city[lang]},{' '}
            {SITE_CONFIG.contact.country[lang]}
          </p>
        </div>
      </div>
    </footer>
  );
}
