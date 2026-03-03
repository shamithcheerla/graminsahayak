
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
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

interface TranslationResult {
  detectedLanguage: string;
  translatedText: string;
}

const ChatAssistant: React.FC<ChatAssistantProps> = ({ language, initialPrompt, clearInitialPrompt, schemes }) => {
  const t = TRANSLATIONS[language.code]?.chat || TRANSLATIONS.en.chat;
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');

  useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
      if (clearInitialPrompt) clearInitialPrompt();
    }
  }, [initialPrompt, clearInitialPrompt]);
  const [isLoading, setIsLoading] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationStatus, setTranslationStatus] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeechSupported, setIsSpeechSupported] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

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
      hi: 'hi-IN',
      mr: 'mr-IN',
      bn: 'bn-IN',
      ta: 'ta-IN',
      te: 'te-IN',
      gu: 'gu-IN',
      kn: 'kn-IN',
      en: 'en-US'
    };
    recognition.lang = langMap[language.code] || 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript || interimTranscript) {
        setInput(finalTranscript + interimTranscript);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
      if (event.error === 'not-allowed') {
        alert('Microphone access denied. Please enable it in your browser settings.');
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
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
        // Ensure we reset the language if it changed
        const langMap: Record<string, string> = {
          hi: 'hi-IN', mr: 'mr-IN', bn: 'bn-IN', ta: 'ta-IN', te: 'te-IN', gu: 'gu-IN', kn: 'kn-IN', en: 'en-US'
        };
        if (recognitionRef.current) {
          recognitionRef.current.lang = langMap[language.code] || 'en-US';
          recognitionRef.current.start();
        }
      } catch (err) {
        console.error('Failed to start recognition', err);
        // If it's already started, we might get an error, just stop it
        recognitionRef.current?.stop();
      }
    }
  };

  const translateText = async (text: string, targetLang: string): Promise<TranslationResult> => {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Identify the language of the text below. If it is NOT ${targetLang}, translate it to ${targetLang}. 
      Return a JSON object with:
      - "detectedLanguage": the name of the original language (e.g., "English", "Hindi")
      - "translatedText": the translated text (or original if already in ${targetLang})
      - "isSameLanguage": boolean, true if original language is ${targetLang}
      
      Text: ${text}`,
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text || '{}');
  };

  const speakText = async (text: string, messageId: string) => {
    if (isSpeaking === messageId) {
      setIsSpeaking(null);
      return;
    }

    setIsSpeaking(messageId);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Read this: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        const audioData = atob(base64Audio);
        const arrayBuffer = new ArrayBuffer(audioData.length);
        const view = new Uint8Array(arrayBuffer);
        for (let i = 0; i < audioData.length; i++) {
          view[i] = audioData.charCodeAt(i);
        }
        
        const audioBuffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContextRef.current.destination);
        source.onended = () => setIsSpeaking(null);
        source.start(0);
      } else {
        setIsSpeaking(null);
      }
    } catch (error) {
      console.error('TTS error:', error);
      setIsSpeaking(null);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const originalInput = input;
    setInput('');
    setIsLoading(true);
    if (isListening) recognitionRef.current?.stop();

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      
      // 1. Detect and Translate Input to English for better processing
      setIsTranslating(true);
      setTranslationStatus('Translating your message to English...');
      const translation = await translateText(originalInput, 'English');
      
      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: originalInput,
        timestamp: Date.now(),
        metadata: {
          detectedLanguage: translation.detectedLanguage,
          isTranslated: translation.detectedLanguage.toLowerCase() !== 'english'
        }
      };
      setMessages(prev => [...prev, userMessage]);

      // 2. Get AI Response in English (Gemini is most capable in English)
      setTranslationStatus('GraminSahayak is thinking...');
      const chat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
          systemInstruction: getSystemInstruction('English', schemes) + "\nIMPORTANT: Always respond in English. Your response will be translated to the user's language automatically.",
        },
      });

      const response = await chat.sendMessage({ 
        message: translation.translatedText 
      });

      let finalResponseText = response.text || 'I am sorry, I could not process that.';

      // 3. Translate AI Response back to User's Selected Language if it's not English
      if (language.name.toLowerCase() !== 'english') {
        setTranslationStatus(`Translating response to ${language.name}...`);
        const backTranslation = await translateText(finalResponseText, language.name);
        finalResponseText = backTranslation.translatedText;
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: finalResponseText,
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I am having trouble connecting right now. Please try again later.',
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setIsTranslating(false);
      setTranslationStatus(null);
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
            <p className="text-xs text-blue-100 opacity-80">{t.translationActive}</p>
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
      <div 
        ref={scrollRef}
        className="flex-grow overflow-y-auto p-6 space-y-6 bg-slate-50 custom-scrollbar"
      >
        {messages.length === 0 ? (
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
                  onClick={() => { setInput(q); }}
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
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm ${
                  m.role === 'user' ? 'bg-orange-500 text-white' : 'bg-blue-600 text-white'
                }`}>
                  {m.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>
                <div className={`max-w-[80%] p-4 rounded-3xl shadow-sm relative group ${
                  m.role === 'user' 
                    ? 'bg-white text-slate-800 rounded-tr-none border border-slate-100' 
                    : 'bg-blue-50 text-slate-800 rounded-tl-none border border-blue-100'
                }`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.content}</p>
                  
                  {m.role === 'user' && m.metadata?.isTranslated && (
                    <div className="mt-1.5 flex items-center gap-1 text-[9px] text-blue-500 font-bold uppercase">
                      <Languages className="w-2.5 h-2.5" />
                      {t.translatedFrom} {m.metadata.detectedLanguage}
                    </div>
                  )}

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
            {(isLoading || isTranslating) && (
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="bg-blue-50 p-4 rounded-3xl rounded-tl-none border border-blue-100 flex items-center gap-3">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                  <span className="text-xs text-blue-600 font-medium animate-pulse">
                    {translationStatus || t.translating}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input Area */}
      <form 
        onSubmit={handleSendMessage}
        className="p-6 bg-white border-t border-slate-100 flex gap-3 items-center"
      >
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
            placeholder={isListening ? t.listening : t.placeholder}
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
