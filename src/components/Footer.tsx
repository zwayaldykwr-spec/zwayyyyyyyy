import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import footerLuxuryBg from '../assets/images/footer_luxury_interior_1797837228918.jpg';
import { ZawayaLogo } from './ZawayaLogo';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from './SocialIcons';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
}

/**
 * Section 7B: Luxury Footer with Official Golden Logo, Sana'a Yemen Branch Details,
 * and a full-bleed cinematic architectural background image with dark gradient overlay.
 */
export function Footer({ onNavigateSection }: FooterProps) {
  const { cms, getWhatsAppUrl } = useSiteContent();
  const whatsappUrl = getWhatsAppUrl();
  const quickLinks = cms.footer.quickLinks.filter((item) => item.visible);

  return (
    <footer
      id="contact"
      aria-label="تذييل الموقع وبيانات التواصل — فرع صنعاء، اليمن"
      className="relative overflow-hidden bg-[#0B0B0D] text-white transition-colors duration-300"
    >
      {/* Subtle faded gold hairline divider above footer only */}
      <div
        aria-hidden="true"
        data-testid="footer-top-divider"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 bg-gradient-to-r from-transparent via-amber-500/25 to-transparent h-px"
      />

      {/* Full-Width Cinematic Architectural Background Image + Black Gradient Overlay */}
      <div
        aria-hidden="true"
        data-testid="footer-bg-layer"
        className="pointer-events-none absolute inset-0 z-0 select-none"
      >
        <img
          src={cms.footer.backgroundImage || footerLuxuryBg}
          alt=""
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-center"
        />
        {/* Layered black gradient darkening scrim ensuring crisp contrast across all screen sizes */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0B0D]/92 via-black/74 to-black/92" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 35%, rgba(0, 0, 0, 0.14) 0%, rgba(0, 0, 0, 0.48) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10 sm:pt-20 sm:pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-12 border-b border-white/15">
          {/* Column 1: Official Golden Logo & Brand Narrative */}
          <div className="lg:col-span-5 flex flex-col items-start">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('hero');
              }}
              aria-label="العودة إلى أعلى الصفحة — زوايا"
              className="inline-flex items-center mb-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37] rounded-sm"
            >
              <ZawayaLogo size="lg" showWordmark={false} priority="low" />
            </a>

            <p className="text-sm sm:text-[15px] text-white/88 leading-[1.85] max-w-md mb-6">
              {cms.footer.description}
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="واتساب زوايا"
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#D4AF37]/40 bg-black/45 backdrop-blur-sm text-white hover:bg-[#D4AF37] hover:text-[#0B0B0D] hover:border-[#D4AF37] transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
              </a>
              {cms.contact.instagramUrl && (
                <a
                  href={cms.contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="إنستغرام زوايا"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#D4AF37]/40 bg-black/45 backdrop-blur-sm text-white hover:bg-[#D4AF37] hover:text-[#0B0B0D] hover:border-[#D4AF37] transition-colors"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
              )}
              {cms.contact.facebookUrl && (
                <a
                  href={cms.contact.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="فيسبوك زوايا"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#D4AF37]/40 bg-black/45 backdrop-blur-sm text-white hover:bg-[#D4AF37] hover:text-[#0B0B0D] hover:border-[#D4AF37] transition-colors"
                >
                  <FacebookIcon className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Column 2: Quick Navigation */}
          <div className="lg:col-span-3">
            <h3 className="text-base font-bold text-white mb-5">
              {cms.footer.quickLinksTitle}
            </h3>
            <ul className="space-y-3">
              {quickLinks.map((item) => {
                const isHash = item.href.startsWith('#');
                const targetSection = isHash ? item.href.slice(1) : item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href || `#${item.id}`}
                      target={isHash ? undefined : '_blank'}
                      rel={isHash ? undefined : 'noopener noreferrer'}
                      onClick={(e) => {
                        if (isHash) {
                          e.preventDefault();
                          onNavigateSection(targetSection);
                        }
                      }}
                      className="text-sm text-white/85 hover:text-[#F3E5AB] transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 3: Sana'a, Yemen Branch Details */}
          <div className="lg:col-span-4">
            <h3 className="text-base font-bold text-white mb-5">
              {cms.footer.branchTitle}
            </h3>

            <ul className="space-y-3.5 text-sm text-white/88">
              <li className="flex items-start gap-3">
                <MapPin
                  className="w-4 h-4 text-[#D4AF37] mt-1 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="leading-relaxed">{cms.contact.addressAr}</p>
                  {cms.contact.googleMapsUrl && (
                    <a
                      href={cms.contact.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-1.5 text-xs font-semibold text-[#F3E5AB] hover:text-[#D4AF37] hover:underline"
                    >
                      عرض الموقع على خرائط Google
                    </a>
                  )}
                </div>
              </li>

              <li className="flex items-center gap-3">
                <Phone
                  className="w-4 h-4 text-[#D4AF37] shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={`tel:${cms.contact.phoneTel}`}
                  dir="ltr"
                  className="hover:text-[#F3E5AB] transition-colors font-medium tabular-nums"
                >
                  {cms.contact.phoneDisplay}
                </a>
                <span aria-hidden="true" className="text-[#D4AF37]/70">
                  ·
                </span>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="hover:text-[#F3E5AB] transition-colors font-medium tabular-nums"
                >
                  {cms.contact.whatsappDisplay}
                </a>
              </li>

              <li className="flex items-center gap-3">
                <Mail
                  className="w-4 h-4 text-[#D4AF37] shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${cms.contact.email}`}
                  className="hover:text-[#F3E5AB] transition-colors"
                >
                  {cms.contact.email}
                </a>
              </li>

              {cms.contact.showWorkingHours && cms.contact.workingHoursAr && (
                <li className="flex items-center gap-3">
                  <Clock
                    className="w-4 h-4 text-[#D4AF37] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{cms.contact.workingHoursAr}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Quiet Copyright Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/75">
          <p>
            © {new Date().getFullYear()} {cms.footer.copyrightText}
          </p>
          <p>{cms.footer.locationLine}</p>
        </div>
      </div>
    </footer>
  );
}
