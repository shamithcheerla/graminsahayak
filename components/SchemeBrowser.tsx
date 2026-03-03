
import React, { useState, useEffect, useMemo } from 'react';
import Fuse from 'fuse.js';
import { MOCK_SCHEMES } from '../constants';
import { Scheme, Language, AppSection } from '../types';
import { TRANSLATIONS } from '../translations';
import { api } from '../services/api';

interface SchemeBrowserProps {
  language: Language;
  setActiveSection: (section: AppSection) => void;
  setInitialChatPrompt: (prompt: string) => void;
  savedSchemes: Scheme[];
  onToggleSave: (scheme: Scheme) => void;
  initialSelectedSchemeId?: string | null;
  onClearInitialSelectedScheme?: () => void;
  initialCategory?: string | null;
  onClearInitialCategory?: () => void;
  schemes: Scheme[];
}

const Highlight: React.FC<{ text: string; query: string }> = ({ text, query }) => {
  if (!query.trim()) return <>{text}</>;
  
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  
  return (
    <>
      {parts.map((part, i) => 
        regex.test(part) ? (
          <mark key={i} className="bg-orange-100 text-orange-800 font-bold rounded-sm px-0.5 no-underline">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  );
};

const SchemeBrowser: React.FC<SchemeBrowserProps> = ({ 
  language, 
  setActiveSection, 
  setInitialChatPrompt,
  savedSchemes,
  onToggleSave,
  initialSelectedSchemeId,
  onClearInitialSelectedScheme,
  initialCategory,
  onClearInitialCategory,
  schemes
}) => {
  const t = TRANSLATIONS[language.code]?.schemes || TRANSLATIONS.en.schemes;
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
  const [ageFilter, setAgeFilter] = useState<string>('');
  const [audienceFilter, setAudienceFilter] = useState<string>('');

  const currentSchemes = schemes.length > 0 ? schemes : MOCK_SCHEMES;

  useEffect(() => {
    if (initialSelectedSchemeId) {
      const scheme = currentSchemes.find(s => s.id === initialSelectedSchemeId);
      if (scheme) {
        setSelectedScheme(scheme);
        api.trackEvent({ type: 'view', schemeId: scheme.id, category: scheme.category });
      }
      onClearInitialSelectedScheme?.();
    }
  }, [initialSelectedSchemeId, onClearInitialSelectedScheme, currentSchemes]);

  useEffect(() => {
    if (selectedScheme) {
      api.trackEvent({ type: 'view', schemeId: selectedScheme.id, category: selectedScheme.category });
    }
  }, [selectedScheme]);

  useEffect(() => {
    if (initialCategory !== undefined && initialCategory !== null) {
      if (initialCategory === t.allCategories) {
        setSelectedCategories([]);
      } else {
        setSelectedCategories([initialCategory]);
      }
      onClearInitialCategory?.();
    }
  }, [initialCategory, onClearInitialCategory, t.allCategories]);

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(new Set(currentSchemes.map(s => s.category)));
    return uniqueCategories.sort();
  }, [currentSchemes]);

  const audiences = useMemo(() => {
    const allAudiences = currentSchemes.flatMap(s => s.targetAudience || []);
    return Array.from(new Set(allAudiences)).sort();
  }, [currentSchemes]);

  const fuse = useMemo(() => new Fuse(currentSchemes, {
    keys: ['name', 'description', 'eligibility'],
    threshold: 0.3,
    ignoreLocation: true,
  }), [currentSchemes]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    
    // Calculate counts based on current search term
    let baseResults = currentSchemes;
    if (searchTerm.trim()) {
      baseResults = fuse.search(searchTerm).map(r => r.item);
    }

    baseResults.forEach(s => {
      counts[s.category] = (counts[s.category] || 0) + 1;
    });
    return counts;
  }, [searchTerm, fuse, currentSchemes]);

  const filteredSchemes = useMemo(() => {
    let results = currentSchemes;

    if (searchTerm.trim()) {
      results = fuse.search(searchTerm).map(r => r.item);
    }

    if (selectedCategories.length > 0) {
      results = results.filter(s => selectedCategories.includes(s.category));
    }

    if (ageFilter) {
      const age = parseInt(ageFilter);
      if (!isNaN(age)) {
        results = results.filter(s => {
          const min = s.minAge ?? 0;
          const max = s.maxAge ?? 100;
          return age >= min && age <= max;
        });
      }
    }

    if (audienceFilter) {
      results = results.filter(s => s.targetAudience?.includes(audienceFilter));
    }

    return results;
  }, [searchTerm, selectedCategories, ageFilter, audienceFilter, fuse, currentSchemes]);

  const toggleCategory = (category: string) => {
    if (category === t.allCategories) {
      setSelectedCategories([]);
      return;
    }

    setSelectedCategories(prev => {
      if (prev.includes(category)) {
        return prev.filter(c => c !== category);
      } else {
        return [...prev, category];
      }
    });
  };

  return (
    <div className="animate-fadeIn">
      <div className="mb-8 space-y-4">
        <h2 className="text-3xl font-bold text-blue-900">{t.title}</h2>
        <p className="text-slate-600">{t.subtitle}</p>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-grow">
            <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input 
              type="text"
              placeholder={t.searchPlaceholder}
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2">
            <div className="relative">
              <select 
                value={ageFilter}
                onChange={(e) => setAgeFilter(e.target.value)}
                className="appearance-none bg-white border border-slate-200 rounded-xl px-4 py-3 pr-10 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm cursor-pointer"
              >
                <option value="">{t.allAges || 'All Ages'}</option>
                {[10, 15, 18, 20, 25, 30, 35, 40, 50, 60].map(age => (
                  <option key={age} value={age}>{age}+ Years</option>
                ))}
              </select>
              <i className="fas fa-chevron-down absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs"></i>
            </div>

            <div className="relative">
              <select 
                value={audienceFilter}
                onChange={(e) => setAudienceFilter(e.target.value)}
                className="appearance-none bg-white border border-slate-200 rounded-xl px-4 py-3 pr-10 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm cursor-pointer"
              >
                <option value="">{t.allAudiences || 'All Groups'}</option>
                {audiences.map(aud => (
                  <option key={aud} value={aud}>{aud}</option>
                ))}
              </select>
              <i className="fas fa-chevron-down absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs"></i>
            </div>
          </div>

          {(selectedCategories.length > 0 || searchTerm || ageFilter || audienceFilter) && (
            <button 
              onClick={() => {
                setSelectedCategories([]);
                setSearchTerm('');
                setAgeFilter('');
                setAudienceFilter('');
              }}
              className="px-6 py-3 rounded-xl font-bold bg-orange-100 text-orange-700 hover:bg-orange-200 transition-all flex items-center justify-center gap-2 shadow-sm border border-orange-200"
            >
              <i className="fas fa-filter-circle-xmark"></i> {t.clearAll || 'Clear All Filters'}
            </button>
          )}
        </div>
        
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => toggleCategory(t.allCategories)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
              selectedCategories.length === 0 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300'
            }`}
          >
            {selectedCategories.length === 0 && <i className="fas fa-check text-[10px]"></i>}
            {t.allCategories}
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${selectedCategories.length === 0 ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
              {searchTerm.trim() ? fuse.search(searchTerm).length : currentSchemes.length}
            </span>
          </button>
          {categories.map(c => {
            const count = categoryCounts[c] || 0;
            const isSelected = selectedCategories.includes(c);
            return (
              <button
                key={c}
                onClick={() => toggleCategory(c)}
                disabled={count === 0 && !isSelected && searchTerm.trim() !== ''}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
                  isSelected 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : count === 0 && searchTerm.trim() !== ''
                      ? 'bg-slate-50 text-slate-300 border border-slate-100 cursor-not-allowed'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300'
                }`}
              >
                {isSelected && <i className="fas fa-check text-[10px]"></i>}
                {c}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isSelected ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSchemes.length > 0 ? filteredSchemes.map(scheme => (
          <div 
            key={scheme.id}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden group"
          >
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <span className="bg-blue-50 text-blue-700 text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wide">
                  {scheme.category}
                </span>
                <button 
                  onClick={() => onToggleSave(scheme)}
                  className="p-2 -m-2 transition-colors"
                >
                  <i className={`${savedSchemes.find(s => s.id === scheme.id) ? 'fas text-orange-500' : 'far text-slate-300'} fa-bookmark hover:text-orange-500 cursor-pointer`}></i>
                </button>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                <Highlight text={scheme.name} query={searchTerm} />
              </h3>
              <p className="text-slate-600 text-sm line-clamp-3 mb-6">
                <Highlight text={scheme.description} query={searchTerm} />
              </p>
              
              <div className="bg-slate-50 p-4 rounded-xl mb-6">
                <p className="text-xs font-bold text-slate-500 uppercase mb-2">{t.eligibility}</p>
                <p className="text-sm text-slate-700">
                  <Highlight text={scheme.eligibility} query={searchTerm} />
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <button 
                  onClick={() => {
                    setSelectedScheme(scheme);
                    api.trackEvent({ type: 'intent', schemeId: scheme.id, category: scheme.category });
                  }}
                  className="w-full bg-blue-800 text-white py-3 rounded-xl font-semibold hover:bg-blue-900 transition-colors flex items-center justify-center gap-2"
                >
                  Learn How to Apply <i className="fas fa-chevron-right text-xs"></i>
                </button>
                <button 
                  onClick={() => {
                    setInitialChatPrompt(`Tell me more about the ${scheme.name} scheme. What are the benefits and how can I apply?`);
                    setActiveSection(AppSection.CHAT);
                    api.trackEvent({ type: 'intent', schemeId: scheme.id, category: scheme.category });
                  }}
                  className="w-full bg-orange-50 text-orange-700 py-3 rounded-xl font-semibold hover:bg-orange-100 transition-colors flex items-center justify-center gap-2 border border-orange-100"
                >
                  <i className="fas fa-robot text-sm"></i> {t.talkToAI}
                </button>
              </div>
            </div>
          </div>
        )) : (
          <div className="col-span-full py-12 text-center">
            <p className="text-slate-500">{t.noResults}</p>
          </div>
        )}
      </div>

      {selectedScheme && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-slideUp">
            <div className="bg-blue-800 p-6 text-white flex justify-between items-center">
              <h3 className="text-xl font-bold">{selectedScheme.name}</h3>
              <button onClick={() => setSelectedScheme(null)} className="hover:bg-blue-700 w-8 h-8 rounded-full flex items-center justify-center">
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="p-8 space-y-6">
              <section>
                <h4 className="font-bold text-slate-900 flex items-center gap-2 mb-2">
                  <i className="fas fa-info-circle text-blue-600"></i> Full Description
                </h4>
                <p className="text-slate-600 leading-relaxed">
                  <Highlight text={selectedScheme.description} query={searchTerm} />
                </p>
              </section>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-slate-100 p-4 rounded-2xl bg-slate-50">
                  <h4 className="font-bold text-slate-900 text-sm mb-2">{t.documentsRequired}</h4>
                  <ul className="text-xs text-slate-600 space-y-1">
                    {selectedScheme.documents.map((doc, i) => (
                      <li key={i}>• <Highlight text={doc} query={searchTerm} /></li>
                    ))}
                  </ul>
                </div>
                <div className="border border-slate-100 p-4 rounded-2xl bg-orange-50">
                  <h4 className="font-bold text-orange-900 text-sm mb-2">Apply Online</h4>
                  <p className="text-xs text-orange-800 mb-3">You can apply via the official portal or your local CSC center.</p>
                  <a href="#" className="text-xs font-bold text-blue-800 underline">Link to Government Portal</a>
                </div>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={() => {
                    setInitialChatPrompt(`Tell me more about the ${selectedScheme.name} scheme. What are the benefits and how can I apply?`);
                    setActiveSection(AppSection.CHAT);
                  }}
                  className="flex-grow bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2"
                >
                  <i className="fas fa-robot"></i> {t.talkToAI}
                </button>
                <button 
                  onClick={() => onToggleSave(selectedScheme)}
                  className={`flex-grow font-bold py-4 rounded-2xl transition-all ${
                    savedSchemes.find(s => s.id === selectedScheme.id)
                      ? 'bg-orange-50 text-orange-600 border border-orange-100'
                      : 'bg-blue-50 text-blue-800 hover:bg-blue-100'
                  }`}
                >
                  {savedSchemes.find(s => s.id === selectedScheme.id) ? 'Saved' : 'Save for Later'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchemeBrowser;
