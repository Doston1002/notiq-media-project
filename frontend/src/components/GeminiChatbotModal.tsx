'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Send, 
  User as UserIcon, 
  Sparkles, 
  X, 
  RotateCcw, 
  Zap, 
  BrainCircuit, 
  MessageSquare,
  ChevronDown
} from 'lucide-react';
import { saveChatMessageToFirestore } from '../firebase/service';
import { auth } from '../firebase/config';
import { AudioButton } from './AudioButton';
import { resolveApiUrl } from '../utils/apiBase';
import { useAppLanguage } from '../i18n';
import { AiApiError, parseAiErrorResponse } from '../utils/aiError';
import type { AppLanguage } from '../i18n/types';

const CHAT_COPY: Record<AppLanguage, {
  multiTurn: string;
  clear: string;
  clearTitle: string;
  close: string;
  modelLabel: string;
  fastModel: string;
  standardModel: string;
  listen: string;
  thinking: string;
  newChatWelcome: string;
  fallbackReply: string;
  errorReply: string;
  serverError: string;
}> = {
  uz: {
    multiTurn: "Ko'p bosqichli",
    clear: 'Tozalash',
    clearTitle: 'Suhbatni tozalash',
    close: 'Yopish',
    modelLabel: 'AI Modeli:',
    fastModel: 'Tezkor (3.1 Lite)',
    standardModel: 'Standart (4 Hydrogen)',
    listen: "Tinglash",
    thinking: "Aqlli Logoped o'ylamoqda...",
    newChatWelcome: 'Yangi suhbat boshlandi. Qanday logopedik maslahat yoki mashq kerak?',
    fallbackReply: 'Ajoyib savol! Davom etamiz.',
    errorReply: "Kechirasiz, javob olishda uzilish bo'ldi. Iltimos qaytadan urinib ko'ring yoki boshqa rejimni tanlang.",
    serverError: 'Chat serverida xatolik yuz berdi',
  },
  ru: {
    multiTurn: 'Диалог',
    clear: 'Очистить',
    clearTitle: 'Очистить чат',
    close: 'Закрыть',
    modelLabel: 'Модель ИИ:',
    fastModel: 'Быстрая (3.1 Lite)',
    standardModel: 'Стандарт (4 Hydrogen)',
    listen: 'Прослушать',
    thinking: 'ИИ-логопед думает...',
    newChatWelcome: 'Новый диалог начат. Какой логопедический совет или упражнение вам нужны?',
    fallbackReply: 'Отличный вопрос! Продолжаем.',
    errorReply: 'Извините, произошла ошибка при получении ответа. Попробуйте ещё раз или выберите другую модель.',
    serverError: 'Ошибка сервера чата',
  },
  en: {
    multiTurn: 'Multi-turn',
    clear: 'Clear',
    clearTitle: 'Clear conversation',
    close: 'Close',
    modelLabel: 'AI Model:',
    fastModel: 'Fast (3.1 Lite)',
    standardModel: 'Standard (4 Hydrogen)',
    listen: 'Listen',
    thinking: 'AI Speech Coach is thinking...',
    newChatWelcome: 'New conversation started. What speech therapy tip or exercise would you like?',
    fallbackReply: 'Great question! Let us continue.',
    errorReply: 'Sorry, there was an error getting a response. Please try again or switch models.',
    serverError: 'Chat server error',
  },
  kaa: {
    multiTurn: 'Көп басқышлы',
    clear: 'Тазалаў',
    clearTitle: 'Сәўбетти тазалаў',
    close: 'Жабыў',
    modelLabel: 'AI Модели:',
    fastModel: 'Тезкор (3.1 Lite)',
    standardModel: 'Стандарт (4 Hydrogen)',
    listen: 'Тыңлаў',
    thinking: 'Ақыллы Логопед ойланбақта...',
    newChatWelcome: 'Жаңа сәўбет басланды. Қандай логопедиялық кеңес ямаса шынығыў керек?',
    fallbackReply: 'Әжайып сораў! Даўам етемиз.',
    errorReply: 'Кешириңиз, жуўап алыўда үзилис болды. Қайтадан урынып көриң ямаса басқа режимди таңлаң.',
    serverError: 'Чат серверинде қәтелик жүз берди',
  },
};

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  model?: string;
}

interface GeminiChatbotModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GeminiChatbotModal: React.FC<GeminiChatbotModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { lang, t } = useAppLanguage();
  const copy = CHAT_COPY[lang];
  const suggestions = t('ai.chatSuggestions', { returnObjects: true }) as string[];

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: `welcome-${lang}`,
      role: 'model',
      content: t('ai.chatWelcome'),
      timestamp: '',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<'gemini-4-hydrogen' | 'gemini-3.1-flash-lite'>('gemini-4-hydrogen');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages([
      {
        id: `welcome-${lang}`,
        role: 'model',
        content: t('ai.chatWelcome'),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  }, [lang, t]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    // Save to Firestore asynchronously
    const currentUid = auth.currentUser?.uid || 'guest';
    try {
      await saveChatMessageToFirestore(currentUid, 'user', text, selectedModel);
    } catch {}

    try {
      // Build conversation history for multi-turn chat
      const historyPayload = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await fetch(resolveApiUrl('/api/gemini/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyPayload,
          message: text,
          model: selectedModel,
          lang,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new AiApiError(
          parseAiErrorResponse({ httpStatus: response.status, data }, lang)
        );
      }

      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: data.reply || copy.fallbackReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        model: data.modelUsed || selectedModel,
      };

      setMessages((prev) => [...prev, botMessage]);

      try {
        await saveChatMessageToFirestore(currentUid, 'model', botMessage.content, botMessage.model || selectedModel);
      } catch {}
    } catch (err: any) {
      console.error('Chat error:', err);
      const parsedErr = parseAiErrorResponse({ rawError: err }, lang);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: `${parsedErr.title}: ${parsedErr.message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    handleSendMessage(prompt);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `welcome-new-${Date.now()}`,
        role: 'model',
        content: copy.newChatWelcome,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full h-[90dvh] sm:h-[85dvh] shadow-2xl border-2 sm:border-4 border-indigo-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 p-3.5 sm:p-4 text-white flex items-center justify-between gap-2 shadow-md shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h3 className="text-base sm:text-lg font-bold font-comfortaa truncate">{t('ai.chatTitle')}</h3>
                <span className="hidden sm:inline-block text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded-full whitespace-nowrap">
                  {copy.multiTurn}
                </span>
              </div>
              <p className="text-xs text-indigo-100 truncate">
                {t('ai.chatSubtitle')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleClearChat}
              title={copy.clearTitle}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors text-xs flex items-center gap-1 font-medium cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">{copy.clear}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.close}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Model Switcher Toolbar */}
        <div className="bg-slate-50 border-b border-slate-200 px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <span className="text-slate-500 font-bold uppercase tracking-wider text-[11px] flex items-center gap-1 whitespace-nowrap">
            <BrainCircuit className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            {copy.modelLabel}
          </span>
          <div className="flex items-center gap-1 bg-slate-200/60 p-0.5 rounded-xl overflow-x-auto no-scrollbar max-w-full">
            <button
              type="button"
              onClick={() => setSelectedModel('gemini-3.1-flash-lite')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all flex items-center gap-1 cursor-pointer ${
                selectedModel === 'gemini-3.1-flash-lite'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <Zap className="w-3 h-3 text-amber-500" />
              <span>{copy.fastModel}</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedModel('gemini-4-hydrogen')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all flex items-center gap-1 cursor-pointer ${
                selectedModel === 'gemini-4-hydrogen'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <Sparkles className="w-3 h-3 text-indigo-500" />
              <span>{copy.standardModel}</span>
            </button>
          </div>
        </div>

        {/* Message Thread (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'model' && (
                <div className="w-8 h-8 rounded-full bg-indigo-100 border border-indigo-300 flex items-center justify-center flex-shrink-0 text-indigo-700 shadow-sm">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[82%] rounded-2xl p-4 shadow-sm text-sm ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-none'
                    : 'bg-slate-100 text-slate-800 rounded-bl-none border border-slate-200'
                }`}
              >
                <div className="whitespace-pre-line leading-relaxed">{msg.content}</div>
                <div className="flex items-center justify-between gap-2 mt-2.5 text-[10px]">
                  {msg.role === 'model' && (
                    <AudioButton
                      textToSpeak={msg.content}
                      label={copy.listen}
                      size="sm"
                      variant="subtle"
                      rate={0.9}
                      className="rounded-lg"
                    />
                  )}
                  <div className="flex items-center gap-2 ml-auto opacity-75">
                    {msg.model && (
                      <span className="font-semibold">{msg.model}</span>
                    )}
                    <span>{msg.timestamp}</span>
                  </div>
                </div>
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-amber-200 border border-amber-300 flex items-center justify-center flex-shrink-0 text-amber-800 shadow-sm">
                  <UserIcon className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-100 border border-indigo-300 flex items-center justify-center flex-shrink-0 text-indigo-700">
                <Bot className="w-4 h-4 animate-bounce" />
              </div>
              <div className="bg-slate-100 border border-slate-200 rounded-2xl rounded-bl-none p-4 text-xs font-semibold text-slate-600 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse delay-75"></span>
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse delay-150"></span>
                <span>{copy.thinking}</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-4 py-2 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(Array.isArray(suggestions) ? suggestions : []).map((suggestion, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleQuickPrompt(suggestion)}
              className="text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-xl whitespace-nowrap font-medium transition-colors border border-indigo-200 flex-shrink-0 cursor-pointer"
            >
              {idx === 0 ? '🎯 ' : idx === 1 ? '⚡ ' : '🏡 '}
              {suggestion}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-white border-t border-slate-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={t('ai.chatPlaceholder')}
              className="flex-1 py-3 px-4 rounded-2xl bg-slate-100 focus:bg-white border-2 border-transparent focus:border-indigo-500 outline-none text-sm transition-all placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="p-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
