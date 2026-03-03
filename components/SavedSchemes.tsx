
import React from 'react';
import { motion } from 'motion/react';
import { Bookmark, Trash2, ArrowRight, ExternalLink } from 'lucide-react';
import { Scheme, Language, AppSection } from '../types';
import { TRANSLATIONS } from '../translations';

interface SavedSchemesProps {
  language: Language;
  savedSchemes: Scheme[];
  onRemove: (schemeId: string) => void;
  onViewDetails: (scheme: Scheme) => void;
  setActiveSection: (section: AppSection) => void;
}

const SavedSchemes: React.FC<SavedSchemesProps> = ({ 
  language, 
  savedSchemes, 
  onRemove, 
  onViewDetails,
  setActiveSection
}) => {
  const t = TRANSLATIONS[language.code]?.saved || TRANSLATIONS.en.saved;
  const st = TRANSLATIONS[language.code]?.schemes || TRANSLATIONS.en.schemes;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">{t.title}</h2>
        <p className="text-slate-500">{t.subtitle}</p>
      </div>

      {savedSchemes.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2rem] p-12 text-center border border-slate-100 shadow-sm"
        >
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Bookmark className="w-10 h-10 text-slate-300" />
          </div>
          <p className="text-slate-500 mb-8 text-lg">{t.noSaved}</p>
          <button 
            onClick={() => setActiveSection(AppSection.SCHEMES)}
            className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg flex items-center gap-2 mx-auto"
          >
            {TRANSLATIONS[language.code]?.home?.browseSchemes || "Browse Schemes"}
            <ArrowRight className="w-5 h-5" />
          </button>
        </motion.div>
      ) : (
        <div className="grid gap-4">
          {savedSchemes.map((scheme) => (
            <motion.div 
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              key={scheme.id}
              className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all group"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-grow">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold uppercase tracking-widest rounded-full">
                      {scheme.category}
                    </span>
                    <h3 className="text-xl font-bold text-slate-900">{scheme.name}</h3>
                  </div>
                  <p className="text-slate-500 text-sm line-clamp-1 mb-2">{scheme.description}</p>
                  <div className="flex items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Bookmark className="w-3 h-3 fill-blue-600 text-blue-600" />
                      Saved
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => onViewDetails(scheme)}
                    className="flex-grow md:flex-grow-0 bg-slate-50 text-slate-700 px-6 py-3 rounded-xl font-bold hover:bg-slate-100 transition-all flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Details
                  </button>
                  <button 
                    onClick={() => onRemove(scheme.id)}
                    className="p-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                    title={t.remove}
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedSchemes;
