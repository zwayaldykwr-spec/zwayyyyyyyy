import { useEffect, useRef, useState } from 'react';
import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { SITE_CONFIG, type Language } from '../data/siteConfig';
import type { SiteCopy } from '../data/translations';
import { buildWhatsAppUrl } from '../utils/consultation';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from './SocialIcons';

interface ContactSectionProps {
  lang: Language;
  copy: SiteCopy['contact'];
}

export function ContactSection({ lang, copy }: ContactSectionProps) {
  const whatsappLink = buildWhatsAppUrl(SITE_CONFIG.whatsappDefaultMessage[lang]);
  const mapWrapperRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoadMap, setShouldLoadMap] = useState(false);

  // Mount Google Maps iframe only when user scrolls within 450px so 1.5MB+ third-party assets never compete with initial paint
  useEffect(() => {
    if (shouldLoadMap) return;
    const node = mapWrapperRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldLoadMap(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoadMap(true);
          observer.disconnect();
        }
      },
      { rootMargin: '450px 0px', threshold: 0.01 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldLoadMap]);

  return (
    <section
      id="contact"
      className="zawaya-cv-section py-24 lg:py-32 bg-[#F8F7F3] text-[#292B29]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="max-w-3xl mb-14">
          <p className="text-xs sm:text-sm font-medium text-[#B49A72] mb-3 tracking-wide">
            {copy.eyebrow}
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#202A29] leading-[1.25] mb-4">
            {copy.heading}
          </h2>
          <p className="text-base leading-[1.85] text-[#85847E]">{copy.lead}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Contact Channels Column */}
          <div className="lg:col-span-5 bg-white border border-[#202A29]/10 rounded-sm p-7 sm:p-9 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              {/* Address */}
              <div className="pb-6 border-b border-[#202A29]/8">
                <div className="flex items-center gap-2.5 text-xs font-medium text-[#B49A72] mb-2">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.addressLabel}</span>
                </div>
                <p className="text-[15px] leading-[1.8] text-[#202A29] font-medium">
                  {SITE_CONFIG.contact.address[lang]}
                </p>
              </div>

              {/* Direct Call & WhatsApp */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pb-6 border-b border-[#202A29]/8">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-[#85847E] mb-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#B49A72]" aria-hidden="true" />
                    <span>{copy.phoneLabel}</span>
                  </div>
                  <a
                    href={`tel:${SITE_CONFIG.contact.phoneTel}`}
                    dir="ltr"
                    className="inline-block text-lg font-semibold text-[#202A29] hover:text-[#B49A72] transition-colors tabular-nums"
                  >
                    {SITE_CONFIG.contact.phoneDisplay}
                  </a>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-[#85847E] mb-1.5">
                    <WhatsAppIcon className="w-3.5 h-3.5 text-[#B49A72]" />
                    <span>{copy.whatsappLabel}</span>
                  </div>
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="inline-block text-lg font-semibold text-[#202A29] hover:text-[#B49A72] transition-colors tabular-nums"
                  >
                    {SITE_CONFIG.contact.whatsappDisplay}
                  </a>
                </div>
              </div>

              {/* Email & Working Hours */}
              <div className="space-y-5 pb-6 border-b border-[#202A29]/8">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-[#85847E] mb-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#B49A72]" aria-hidden="true" />
                    <span>{copy.emailLabel}</span>
                  </div>
                  <a
                    href={`mailto:${SITE_CONFIG.contact.email}`}
                    dir="ltr"
                    className="inline-block text-base font-medium text-[#202A29] hover:text-[#B49A72] transition-colors"
                  >
                    {SITE_CONFIG.contact.email}
                  </a>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-[#85847E] mb-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#B49A72]" aria-hidden="true" />
                    <span>{copy.hoursLabel}</span>
                  </div>
                  <p className="text-sm sm:text-[15px] font-medium text-[#202A29]">
                    {SITE_CONFIG.contact.hoursShort[lang]}
                  </p>
                </div>
              </div>

              {/* Social Links */}
              <div>
                <p className="text-xs font-medium text-[#85847E] mb-3">
                  {copy.socialLabel}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={SITE_CONFIG.contact.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram @zawaya_interior_"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium bg-[#F8F7F3] border border-[#202A29]/12 text-[#202A29] hover:border-[#B49A72] hover:text-[#B49A72] rounded-sm transition-colors"
                  >
                    <InstagramIcon className="w-4 h-4" />
                    <span dir="ltr">@{SITE_CONFIG.contact.instagramHandle}</span>
                  </a>

                  <a
                    href={SITE_CONFIG.contact.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook zawayayem"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium bg-[#F8F7F3] border border-[#202A29]/12 text-[#202A29] hover:border-[#B49A72] hover:text-[#B49A72] rounded-sm transition-colors"
                  >
                    <FacebookIcon className="w-4 h-4" />
                    <span dir="ltr">{SITE_CONFIG.contact.facebookHandle}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Direct Action Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <a
                href={`tel:${SITE_CONFIG.contact.phoneTel}`}
                className="inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium bg-[#202A29] text-[#F8F7F3] hover:bg-[#2c3a38] rounded-sm transition-colors"
              >
                <Phone className="w-4 h-4 text-[#B49A72]" aria-hidden="true" />
                <span>{copy.callNow}</span>
              </a>

              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium bg-[#F8F7F3] border border-[#202A29]/20 text-[#202A29] hover:border-[#B49A72] rounded-sm transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#202A29]" />
                <span>{copy.chatWhatsapp}</span>
              </a>
            </div>
          </div>

          {/* Google Map Panel + Official Google Maps Link */}
          <div className="lg:col-span-7 bg-white border border-[#202A29]/10 rounded-sm overflow-hidden flex flex-col">
            <div
              ref={mapWrapperRef}
              className="relative flex-1 min-h-[340px] lg:min-h-[460px] bg-[#EAE4D9]"
            >
              {shouldLoadMap && (
                <iframe
                  title={
                    lang === 'ar'
                      ? 'موقع مؤسسة زوايا في صنعاء على خرائط Google'
                      : "ZAWAYA Office Location in Sana'a on Google Maps"
                  }
                  src={`https://maps.google.com/maps?q=${SITE_CONFIG.contact.googleMapsEmbedQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full min-h-[340px] lg:min-h-[460px] border-0"
                />
              )}
            </div>

            <div className="p-5 sm:p-6 bg-[#202A29] text-[#F8F7F3] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <MapPin className="w-5 h-5 text-[#B49A72] shrink-0" aria-hidden="true" />
                <p className="text-xs sm:text-sm text-[#EAE4D9] leading-relaxed">
                  {SITE_CONFIG.contact.city[lang]} — {SITE_CONFIG.contact.country[lang]}
                </p>
              </div>

              <a
                href={SITE_CONFIG.contact.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold bg-[#B49A72] text-[#18201F] hover:bg-[#c6ae87] rounded-sm transition-colors whitespace-nowrap shrink-0"
              >
                <span>{copy.openMapCta}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
