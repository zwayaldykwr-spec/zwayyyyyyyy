import { useEffect, useRef, useState } from 'react';
import { MessageSquareText, RotateCcw, Send, X } from 'lucide-react';
import { SITE_CONFIG, type Language } from '../data/siteConfig';
import type { SiteCopy } from '../data/translations';
import { buildWhatsAppUrl } from '../utils/consultation';
import { getLocalAssistantReply } from '../utils/localAssistant';
import { WhatsAppIcon } from './SocialIcons';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  suggestedPrompts?: string[];
}

interface ZawayaAssistantPanelProps {
  lang: Language;
  copy: SiteCopy['assistant'];
  onClose: () => void;
}

export function ZawayaAssistantPanel({
  lang,
  copy,
  onClose,
}: ZawayaAssistantPanelProps) {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: copy.welcomeMessage,
      suggestedPrompts: copy.quickPrompts,
    },
  ]);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replyTimerRef = useRef<number | null>(null);

  // Sync initial welcome message if user switches language before chatting
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [
          {
            id: 'welcome',
            role: 'assistant',
            text: copy.welcomeMessage,
            suggestedPrompts: copy.quickPrompts,
          },
        ];
      }
      return prev;
    });
  }, [copy.welcomeMessage, copy.quickPrompts]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop =
        scrollContainerRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  useEffect(() => {
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => window.clearTimeout(focusTimer);
  }, []);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const sendMessage = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const result = getLocalAssistantReply(trimmed, lang);

    replyTimerRef.current = window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: result.text,
          suggestedPrompts: result.suggestedPrompts,
        },
      ]);
      setIsTyping(false);
      replyTimerRef.current = null;
    }, 240);
  };

  const handleReset = () => {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
    setIsTyping(false);
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: copy.welcomeMessage,
        suggestedPrompts: copy.quickPrompts,
      },
    ]);
    setInput('');
  };

  const whatsappUrl = buildWhatsAppUrl(SITE_CONFIG.whatsappDefaultMessage[lang]);
  const lastAssistantMsg = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant');

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      role="dialog"
      aria-label={copy.name}
      className="mb-3 w-[calc(100vw-2rem)] sm:w-[390px] h-[min(560px,76vh)] bg-[#F8F7F3] border border-[#202A29]/18 rounded-sm shadow-[0_24px_60px_-15px_rgba(24,32,31,0.38)] flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="bg-[#202A29] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#B49A72] flex items-center justify-center shrink-0 shadow-sm">
            <MessageSquareText className="w-4.5 h-4.5 text-white" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-white truncate">
              {copy.name}
            </h2>
            <p className="text-[11px] text-[#EAE4D9]/75 truncate">
              {copy.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            aria-label={copy.resetChat}
            title={copy.resetChat}
            className="w-8 h-8 rounded-sm text-[#EAE4D9]/75 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeAria}
            className="w-8 h-8 rounded-sm text-[#EAE4D9]/75 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Messages Stream */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${
              msg.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-[88%] px-4 py-3 text-sm leading-[1.8] rounded-sm whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-[#202A29] text-[#F8F7F3]'
                  : 'bg-white border border-[#202A29]/10 text-[#292B29]'
              }`}
            >
              {msg.text.replace(/\*\*/g, '')}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="px-4 py-2.5 bg-white border border-[#202A29]/10 rounded-sm text-xs text-[#85847E]">
              {copy.typingLabel}
            </div>
          </div>
        )}

        {/* Contextual Quick Prompts */}
        {!isTyping &&
          lastAssistantMsg?.suggestedPrompts &&
          lastAssistantMsg.suggestedPrompts.length > 0 && (
            <div className="pt-1.5 flex flex-wrap gap-2">
              {lastAssistantMsg.suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="text-start px-3 py-2 text-xs bg-white border border-[#202A29]/14 hover:border-[#B49A72] text-[#202A29] rounded-sm transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}
      </div>

      {/* WhatsApp Handoff Strip */}
      <div className="px-4 py-2 bg-[#EAE4D9]/60 border-t border-[#202A29]/8 flex items-center justify-between gap-2 text-[11px]">
        <span className="text-[#85847E] truncate">
          {SITE_CONFIG.brand.combined}
        </span>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-[#202A29] hover:text-[#B49A72] whitespace-nowrap shrink-0 transition-colors"
        >
          <WhatsAppIcon className="w-3.5 h-3.5" />
          <span>{copy.whatsappHandoff}</span>
        </a>
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="p-3 bg-white border-t border-[#202A29]/12 flex items-center gap-2 shrink-0"
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={copy.inputPlaceholder}
          disabled={isTyping}
          className="flex-1 min-w-0 bg-[#F8F7F3] border border-[#202A29]/12 focus:border-[#202A29] focus:bg-white focus:outline-none rounded-sm px-3.5 py-2.5 text-sm text-[#292B29] placeholder:text-[#85847E] disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isTyping || !input.trim()}
          aria-label={copy.sendAria}
          className="w-10 h-10 rounded-sm bg-[#202A29] text-[#F8F7F3] hover:bg-[#2c3a38] disabled:opacity-45 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
        >
          <Send className="w-4 h-4 text-[#B49A72]" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
