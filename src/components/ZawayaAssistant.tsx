import { Suspense, lazy, useState } from 'react';
import { MessageSquareText, X } from 'lucide-react';
import type { Language } from '../data/siteConfig';
import type { SiteCopy } from '../data/translations';
import { FloatingWhatsApp } from './FloatingWhatsApp';

const loadAssistantPanel = () =>
  import('./ZawayaAssistantPanel').then((m) => ({
    default: m.ZawayaAssistantPanel,
  }));

const ZawayaAssistantPanel = lazy(loadAssistantPanel);

interface ZawayaAssistantProps {
  lang: Language;
  copy: SiteCopy['assistant'];
  whatsappCopy: SiteCopy['floatingWhatsapp'];
}

export function ZawayaAssistant({
  lang,
  copy,
  whatsappCopy,
}: ZawayaAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);

  const warmPanelChunk = () => {
    void loadAssistantPanel();
  };

  return (
    <div
      dir="ltr"
      className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-50 flex flex-col items-start"
    >
      {/* Lazy-Loaded Chat Panel (keeps ~33KB localAssistant knowledge base off initial paint) */}
      {isOpen && (
        <Suspense fallback={null}>
          <ZawayaAssistantPanel
            lang={lang}
            copy={copy}
            onClose={() => setIsOpen(false)}
          />
        </Suspense>
      )}

      {/* Official Green WhatsApp Icon Stacked Directly Above Assistant */}
      {!isOpen && (
        <div className="mb-3">
          <FloatingWhatsApp lang={lang} copy={whatsappCopy} />
        </div>
      )}

      {/* Floating Assistant Toggle Pill matching the reference layout */}
      <button
        type="button"
        dir="ltr"
        onMouseEnter={warmPanelChunk}
        onFocus={warmPanelChunk}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? copy.minimizeAria : copy.openAria}
        className="zawaya-ai-breathe group inline-flex items-center gap-3 bg-[#202A29]/95 hover:bg-[#18201F] backdrop-blur-md text-white border border-[#B49A72]/75 rounded-full pl-1.5 pr-5 py-1.5 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B49A72]"
      >
        <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#B49A72] group-hover:bg-[#C2A880] flex items-center justify-center shrink-0 transition-colors shadow-sm">
          {isOpen ? (
            <X className="w-4.5 h-4.5 text-white shrink-0" aria-hidden="true" />
          ) : (
            <MessageSquareText
              className="w-4.5 h-4.5 text-white shrink-0"
              aria-hidden="true"
            />
          )}
        </span>
        <span
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="text-sm font-semibold text-[#F8F7F3] whitespace-nowrap"
        >
          {copy.name}
        </span>
      </button>
    </div>
  );
}
