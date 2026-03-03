
import React, { useState } from 'react';
import Layout from './components/Layout';
import Home from './components/Home';
import VoiceAssistant from './components/VoiceAssistant';
import ChatAssistant from './components/ChatAssistant';
import SchemeBrowser from './components/SchemeBrowser';
import SavedSchemes from './components/SavedSchemes';
import Help from './components/Help';
import AdminDashboard from './components/AdminDashboard';
import { AppSection, Language, Scheme } from './types';
import { LANGUAGES } from './constants';
import { api } from './services/api';
import { useEffect } from 'react';

const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<AppSection>(AppSection.HOME);
  const [currentLanguage, setCurrentLanguage] = useState<Language>(LANGUAGES[0]);
  const [initialChatPrompt, setInitialChatPrompt] = useState<string | null>(null);
  const [savedSchemes, setSavedSchemes] = useState<Scheme[]>([]);
  const [selectedSchemeId, setSelectedSchemeId] = useState<string | null>(null);
  const [initialCategory, setInitialCategory] = useState<string | null>(null);
  const [schemes, setSchemes] = useState<Scheme[]>([]);

  useEffect(() => {
    const loadSchemes = async () => {
      try {
        const data = await api.getSchemes();
        setSchemes(data);
      } catch (error) {
        console.error('Failed to load schemes', error);
      }
    };
    loadSchemes();
  }, [activeSection]); // Reload when switching sections to get fresh data

  const toggleSaveScheme = (scheme: Scheme) => {
    setSavedSchemes(prev => {
      const exists = prev.find(s => s.id === scheme.id);
      if (exists) {
        return prev.filter(s => s.id !== scheme.id);
      }
      return [...prev, scheme];
    });
  };

  const renderContent = () => {
    switch (activeSection) {
      case AppSection.HOME:
        return (
          <Home 
            setActiveSection={setActiveSection} 
            language={currentLanguage} 
            setInitialCategory={setInitialCategory}
          />
        );
      case AppSection.VOICE:
        return <VoiceAssistant language={currentLanguage} />;
      case AppSection.CHAT:
        return (
          <ChatAssistant 
            language={currentLanguage} 
            initialPrompt={initialChatPrompt} 
            clearInitialPrompt={() => setInitialChatPrompt(null)} 
            schemes={schemes}
          />
        );
      case AppSection.SCHEMES:
        return (
          <SchemeBrowser 
            language={currentLanguage} 
            setActiveSection={setActiveSection}
            setInitialChatPrompt={setInitialChatPrompt}
            savedSchemes={savedSchemes}
            onToggleSave={toggleSaveScheme}
            initialSelectedSchemeId={selectedSchemeId}
            onClearInitialSelectedScheme={() => setSelectedSchemeId(null)}
            initialCategory={initialCategory}
            onClearInitialCategory={() => setInitialCategory(null)}
            schemes={schemes}
          />
        );
      case AppSection.DASHBOARD:
        return <AdminDashboard language={currentLanguage} />;
      case AppSection.SAVED:
        return (
          <SavedSchemes 
            language={currentLanguage} 
            savedSchemes={savedSchemes} 
            onRemove={(id) => setSavedSchemes(prev => prev.filter(s => s.id !== id))}
            onViewDetails={(scheme) => {
              setSelectedSchemeId(scheme.id);
              setActiveSection(AppSection.SCHEMES);
            }}
            setActiveSection={setActiveSection}
          />
        );
      case AppSection.HELP:
        return <Help language={currentLanguage} />;
      default:
        return <Home setActiveSection={setActiveSection} language={currentLanguage} />;
    }
  };

  return (
    <Layout 
      activeSection={activeSection} 
      setActiveSection={setActiveSection}
      currentLanguage={currentLanguage}
      setCurrentLanguage={setCurrentLanguage}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;
