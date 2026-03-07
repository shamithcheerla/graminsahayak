
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, User, Bot, Loader2, Trash2, MessageSquare, Mic, MicOff, Volume2, VolumeX, Languages } from 'lucide-react';
import { getSystemInstruction } from '../constants';
import { Language, Message, Scheme } from '../types';
import { TRANSLATIONS } from '../translations';

interface ChatAssistantProps {
  language: Language;
  initialPrompt?: string | null;
  clearInitialPrompt?: () => void;
  schemes: Scheme[];
}

// ── Utility: call our backend /api/chat with streaming ───────────────────────
async function streamNvidiaChat(
  messages: { role: string; content: string }[],
  systemInstruction: string,
  onDelta: (text: string) => void
): Promise<string> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, systemInstruction }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: response.statusText }));
    throw new Error(err.error || `HTTP ${response.status}`);
  }

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data:')) continue;
      const dataStr = trimmed.slice(5).trim();
      if (dataStr === '[DONE]') continue;
      try {
        const parsed = JSON.parse(dataStr);
        const delta = parsed.content ?? '';
        if (delta) {
          fullText += delta;
          onDelta(delta);
        }
      } catch (_) { }
    }
  }

  return fullText;
}

// ── Utility: simple translation via backend ───────────────────────────────────
// We use a small NVIDIA call just for translation (non-streaming, max_tokens small)
async function translateViaBackend(text: string, targetLang: string): Promise<string> {
  const system = `You are a translation engine. Only output the translated text, nothing else.`;
  const userMsg = `Translate the following text to ${targetLang}:\n\n${text}`;
  let result = '';
  await streamNvidiaChat(
    [{ role: 'user', content: userMsg }],
    system,
    (d) => { result += d; }
  );
  return result.trim() || text;
}

// ── Component ─────────────────────────────────────────────────────────────────
const ChatAssistant: React.FC<ChatAssistantProps> = ({ language, initialPrompt, clearInitialPrompt, schemes }) => {
  const t = TRANSLATIONS[language.code]?.chat || TRANSLATIONS.en.chat;
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [statusText, setStatusText] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeechSupported, setIsSpeechSupported] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Sync initial prompt
  useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
      if (clearInitialPrompt) clearInitialPrompt();
    }
  }, [initialPrompt, clearInitialPrompt]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingText]);

  // Speech recognition setup
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSpeechSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;

    const langMap: Record<string, string> = {
      hi: 'hi-IN', mr: 'mr-IN', bn: 'bn-IN', ta: 'ta-IN',
      te: 'te-IN', gu: 'gu-IN', kn: 'kn-IN', en: 'en-US'
    };
    recognition.lang = langMap[language.code] || 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      let final = '', interim = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) final += event.results[i][0].transcript;
        else interim += event.results[i][0].transcript;
      }
      if (final || interim) setInput(final + interim);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
      if (event.error === 'not-allowed') alert('Microphone access denied. Please enable it in browser settings.');
    };

    recognitionRef.current = recognition;
    return () => recognitionRef.current?.stop();
  }, [language]);

  const toggleListening = () => {
    if (!isSpeechSupported) {
      alert('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      try {
        const langMap: Record<string, string> = {
          hi: 'hi-IN', mr: 'mr-IN', bn: 'bn-IN', ta: 'ta-IN',
          te: 'te-IN', gu: 'gu-IN', kn: 'kn-IN', en: 'en-US'
        };
        if (recognitionRef.current) {
          recognitionRef.current.lang = langMap[language.code] || 'en-US';
          recognitionRef.current.start();
        }
      } catch (err) {
        recognitionRef.current?.stop();
      }
    }
  };

  // TTS using Web Speech API (no Gemini dependency)
  const speakText = (text: string, messageId: string) => {
    if (isSpeaking === messageId) {
      window.speechSynthesis.cancel();
      setIsSpeaking(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const langMap: Record<string, string> = {
      hi: 'hi-IN', mr: 'mr-IN', bn: 'bn-IN', ta: 'ta-IN',
      te: 'te-IN', gu: 'gu-IN', kn: 'kn-IN', en: 'en-US'
    };
    utter.lang = langMap[language.code] || 'en-US';
    utter.rate = 0.9;
    utter.onend = () => setIsSpeaking(null);
    utter.onerror = () => setIsSpeaking(null);
    utteranceRef.current = utter;
    setIsSpeaking(messageId);
    window.speechSynthesis.speak(utter);
  };

  // Build chat history in NVIDIA format (max last 10 turns)
  const buildHistory = (msgs: Message[]) =>
    msgs.slice(-10).map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.content,
    }));

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const originalInput = input.trim();
    setInput('');
    setIsLoading(true);
    setStreamingText('');
    if (isListening) recognitionRef.current?.stop();

    // Add user message immediately
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: originalInput,
      timestamp: Date.now(),
    };
    setMessages(prev => [...prev, userMessage]);

    try {
      // Step 1: Translate input to English if needed
      let queryInEnglish = originalInput;
      if (language.code !== 'en') {
        setStatusText('Translating your message...');
        queryInEnglish = await translateViaBackend(originalInput, 'English');
      }

      // Step 2: Get NVIDIA AI response (streaming)
      setStatusText('GraminSahayak is thinking...');
      const systemInstruction = getSystemInstruction('English', schemes) +
        '\nIMPORTANT: Always respond in English. Your response will be translated to the user\'s language automatically.';

      const history = buildHistory(messages.concat(userMessage));
      // Replace last user message content with the translated version
      const historyForApi = history.slice(0, -1).concat({ role: 'user', content: queryInEnglish });

      let englishResponse = '';
      await streamNvidiaChat(historyForApi, systemInstruction, (delta) => {
        englishResponse += delta;
        setStreamingText(englishResponse);
      });

      // Step 3: Translate response back to user's language
      let finalResponse = englishResponse;
      if (language.code !== 'en') {
        setStatusText(`Translating response to ${language.name}...`);
        setStreamingText('');
        finalResponse = await translateViaBackend(englishResponse, language.name);
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: finalResponse || 'I am sorry, I could not process that.',
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error: any) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `⚠️ Error: ${error.message || 'I am having trouble connecting. Please check your NVIDIA API key.'}`,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setStreamingText('');
      setStatusText(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col bg-white rounded-[2.5rem] shadow-2xl border border-blue-100 overflow-hidden h-[600px] max-w-4xl mx-auto"
    >
      {/* Header */}
      <div className="bg-blue-600 p-6 text-white flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-xl">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-lg">{t.title}</h2>
            <p className="text-xs text-blue-100 opacity-80">Powered by NVIDIA Qwen</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
            <Languages className="w-3 h-3" />
            {language.nativeName}
          </div>
          <button
            onClick={() => setMessages([])}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            title={t.clearChat}
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div ref={scrollRef} className="flex-grow overflow-y-auto p-6 space-y-6 bg-slate-50 custom-scrollbar">
        {messages.length === 0 && !streamingText ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-4 text-center px-10">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center">
              <Bot className="w-10 h-10 text-blue-300" />
            </div>
            <div>
              <p className="font-bold text-slate-600">{t.howCanIHelp}</p>
              <p className="text-sm mt-1">{t.autoTranslate}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-sm mt-4">
              {['PMAY scheme eligibility?', 'How to apply for Ayushman Bharat?', 'Scholarships for 10th pass?', 'Nearby health center?'].map((q, i) => (
                <button
                  key={i}
                  onClick={() => setInput(q)}
                  className="text-xs bg-white border border-slate-200 p-3 rounded-xl hover:border-blue-400 hover:text-blue-600 transition-all text-left"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((m) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={m.id}
                className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm ${m.role === 'user' ? 'bg-orange-500 text-white' : 'bg-blue-600 text-white'}`}>
                  {m.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>
                <div className={`max-w-[80%] p-4 rounded-3xl shadow-sm relative group ${m.role === 'user'
                  ? 'bg-white text-slate-800 rounded-tr-none border border-slate-100'
                  : 'bg-blue-50 text-slate-800 rounded-tl-none border border-blue-100'
                  }`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.content}</p>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-[10px] text-slate-400">
                      {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {m.role === 'assistant' && (
                      <button
                        onClick={() => speakText(m.content, m.id)}
                        className={`p-1.5 rounded-full transition-all ${isSpeaking === m.id ? 'bg-blue-600 text-white' : 'text-blue-400 hover:bg-blue-100'}`}
                      >
                        {isSpeaking === m.id ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Streaming bot message */}
            {streamingText && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3"
              >
                <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="max-w-[80%] p-4 rounded-3xl bg-blue-50 text-slate-800 rounded-tl-none border border-blue-100 shadow-sm">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{streamingText}<span className="animate-pulse">▊</span></p>
                </div>
              </motion.div>
            )}

            {/* Loading / status indicator */}
            {isLoading && !streamingText && (
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="bg-blue-50 p-4 rounded-3xl rounded-tl-none border border-blue-100 flex items-center gap-3">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                  <span className="text-xs text-blue-600 font-medium animate-pulse">
                    {statusText || t.translating}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input Area */}
      <form onSubmit={handleSendMessage} className="p-6 bg-white border-t border-slate-100 flex gap-3 items-center">
        <button
          type="button"
          onClick={toggleListening}
          className={`p-4 rounded-2xl shadow-lg transition-all active:scale-95 flex-shrink-0 ${isListening ? 'bg-orange-500 text-white animate-pulse' : 'bg-slate-100 text-slate-400 hover:bg-blue-100 hover:text-blue-600'}`}
          title={t.listening}
        >
          {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
        </button>

        <div className="relative flex-grow">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) handleSendMessage(); }}
            placeholder={isListening ? t.listening : t.placeholder}
            disabled={isLoading}
            className={`w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all text-sm ${isListening ? 'ring-2 ring-orange-100 border-orange-400 bg-orange-50/30' : ''}`}
          />
          {isListening && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-1">
              <span className="w-1 h-1 bg-orange-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-1 h-1 bg-orange-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-1 h-1 bg-orange-400 rounded-full animate-bounce"></span>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white p-4 rounded-2xl shadow-lg transition-all active:scale-95 flex-shrink-0"
        >
          <Send className="w-6 h-6" />
        </button>
      </form>
    </motion.div>
  );
};

export default ChatAssistant;
