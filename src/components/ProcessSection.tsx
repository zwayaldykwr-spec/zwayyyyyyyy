import { motion } from 'framer-motion';
import type { SiteCopy } from '../data/translations';

interface ProcessSectionProps {
  copy: SiteCopy['process'];
}

export function ProcessSection({ copy }: ProcessSectionProps) {
  return (
    <section
      id="process"
      className="py-24 lg:py-32 bg-[#202A29] text-[#F8F7F3]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="max-w-3xl mb-16 lg:mb-20">
          <p className="text-xs sm:text-sm font-medium text-[#B49A72] mb-3 tracking-wide">
            {copy.eyebrow}
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold text-white leading-[1.25] mb-4">
            {copy.heading}
          </h2>
          <p className="text-base text-[#EAE4D9]/78 leading-[1.85]">
            {copy.lead}
          </p>
        </div>

        {/* Architectural Connected 5-Step Timeline */}
        <div className="relative">
          {/* Desktop horizontal connecting architectural line */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-6 inset-x-0 h-[1px] bg-white/15"
          />

          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-6">
            {copy.steps.map((step, idx) => (
              <motion.li
                key={step.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative flex flex-col"
              >
                {/* Node Marker */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative z-10 w-12 h-12 rounded-sm bg-[#18201F] border border-[#B49A72]/70 flex items-center justify-center shrink-0">
                    <span className="text-sm font-semibold text-[#CBB694] tabular-nums">
                      {step.number}
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="lg:hidden flex-1 h-[1px] bg-white/15"
                  />
                </div>

                <h3 className="text-lg font-semibold text-white mb-3 leading-snug">
                  {step.title}
                </h3>
                <p className="text-sm leading-[1.85] text-[#EAE4D9]/75">
                  {step.description}
                </p>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
