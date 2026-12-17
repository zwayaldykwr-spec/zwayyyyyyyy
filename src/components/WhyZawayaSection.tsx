import { motion } from 'framer-motion';
import type { SiteCopy } from '../data/translations';

interface WhyZawayaSectionProps {
  copy: SiteCopy['why'];
}

export function WhyZawayaSection({ copy }: WhyZawayaSectionProps) {
  return (
    <section
      id="why-zawaya"
      className="py-24 lg:py-32 bg-white border-y border-[#202A29]/8 text-[#292B29]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14 lg:mb-18">
          <div className="lg:col-span-6">
            <p className="text-xs sm:text-sm font-medium text-[#B49A72] mb-3 tracking-wide">
              {copy.eyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#202A29] leading-[1.25]">
              {copy.heading}
            </h2>
          </div>
          <div className="lg:col-span-6">
            <p className="text-base sm:text-lg leading-[1.85] text-[#85847E]">
              {copy.lead}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {copy.items.map((item, idx) => (
            <motion.article
              key={item.number}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{
                duration: 0.45,
                delay: idx * 0.05,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="p-8 bg-[#F8F7F3] border border-[#202A29]/10 rounded-sm flex flex-col justify-between transition-colors duration-200 hover:border-[#B49A72]/70"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-sm font-semibold text-[#B49A72] tabular-nums tracking-widest">
                    {item.number}
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-8 h-[1px] bg-[#202A29]/20"
                  />
                </div>
                <h3 className="text-xl font-semibold text-[#202A29] mb-3 leading-snug">
                  {item.title}
                </h3>
                <p className="text-[15px] leading-[1.85] text-[#85847E]">
                  {item.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
