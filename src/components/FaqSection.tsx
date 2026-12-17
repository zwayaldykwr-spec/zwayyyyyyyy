import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Language } from '../data/siteConfig';
import { FAQ_ITEMS } from '../data/faq';
import type { SiteCopy } from '../data/translations';

interface FaqSectionProps {
  lang: Language;
  copy: SiteCopy['faq'];
}

export function FaqSection({ lang, copy }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  return (
    <section
      id="faq"
      className="zawaya-cv-section py-24 lg:py-32 bg-white border-t border-[#202A29]/8 text-[#292B29]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <p className="text-xs sm:text-sm font-medium text-[#B49A72] mb-3 tracking-wide">
              {copy.eyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#202A29] leading-[1.25] mb-4">
              {copy.heading}
            </h2>
            <p className="text-base leading-[1.85] text-[#85847E]">{copy.lead}</p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#202A29]/12 border-y border-[#202A29]/12">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="py-2">
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? '' : item.id)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${item.id}`}
                      className="w-full py-5 flex items-center justify-between gap-6 text-start cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#B49A72]"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="text-xs font-semibold text-[#B49A72] tabular-nums shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-base sm:text-lg font-semibold text-[#202A29] group-hover:text-[#B49A72] transition-colors">
                          {item.question[lang]}
                        </span>
                      </span>

                      <ChevronDown
                        className={`w-5 h-5 text-[#85847E] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#B49A72]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>

                  <div
                    id={`faq-panel-${item.id}`}
                    hidden={!isOpen}
                    className="pb-6 ps-8 pe-4 text-sm sm:text-[15px] leading-[1.9] text-[#85847E]"
                  >
                    {item.answer[lang]}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
