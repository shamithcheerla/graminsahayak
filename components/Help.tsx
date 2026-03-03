
import React from 'react';
import { motion } from 'motion/react';
import { HelpCircle, Phone, Mail, MapPin, ExternalLink, ChevronDown } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../translations';

interface HelpProps {
  language: Language;
}

const Help: React.FC<HelpProps> = ({ language }) => {
  const t = TRANSLATIONS[language.code]?.help || {
    title: "Help & Support",
    subtitle: "We are here to assist you with any questions",
    faqs: "Frequently Asked Questions",
    contact: "Contact Us",
    location: "Visit Us"
  };

  const faqs = [
    {
      q: "How do I apply for a scheme?",
      a: "You can apply for most schemes through the official government portal or by visiting your nearest Common Service Center (CSC). Use our 'Talk to AI' feature to get step-by-step guidance."
    },
    {
      q: "What documents do I need?",
      a: "Commonly required documents include Aadhaar Card, Income Certificate, Address Proof, and Bank Passbook. Specific requirements for each scheme are listed in the 'Schemes' section."
    },
    {
      q: "Is this service free?",
      a: "Yes, GraminSahayak is a free service designed to help citizens access public welfare information easily."
    },
    {
      q: "Can I use it in my local language?",
      a: "Absolutely! We support Hindi, Marathi, Bengali, and many more. You can change your language from the top menu."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto animate-fadeIn">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-slate-900 mb-4">{t.title}</h2>
        <p className="text-lg text-slate-600">{t.subtitle}</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-16">
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm text-center">
          <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Phone className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="font-bold text-slate-900 mb-2">Call Support</h3>
          <p className="text-sm text-slate-500 mb-4">Available 9 AM - 6 PM</p>
          <p className="text-blue-600 font-bold">1800-123-4567</p>
        </div>
        
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm text-center">
          <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Mail className="w-6 h-6 text-orange-600" />
          </div>
          <h3 className="font-bold text-slate-900 mb-2">Email Us</h3>
          <p className="text-sm text-slate-500 mb-4">Response within 24 hours</p>
          <p className="text-orange-600 font-bold">help@graminsahayak.in</p>
        </div>

        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm text-center">
          <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <MapPin className="w-6 h-6 text-emerald-600" />
          </div>
          <h3 className="font-bold text-slate-900 mb-2">Visit CSC</h3>
          <p className="text-sm text-slate-500 mb-4">Find nearest center</p>
          <button 
            onClick={() => window.open('https://www.google.com/maps/search/Common+Service+Center+near+me', '_blank')}
            className="text-emerald-600 font-bold flex items-center gap-2 mx-auto hover:underline"
          >
            Locate <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
          <HelpCircle className="w-6 h-6 text-blue-600" />
          {t.faqs}
        </h3>
        
        {faqs.map((faq, idx) => (
          <details key={idx} className="group bg-white rounded-2xl border border-slate-100 overflow-hidden transition-all">
            <summary className="flex justify-between items-center p-6 cursor-pointer font-bold text-slate-800 list-none">
              {faq.q}
              <ChevronDown className="w-5 h-5 text-slate-400 group-open:rotate-180 transition-transform" />
            </summary>
            <div className="px-6 pb-6 text-slate-600 leading-relaxed text-sm">
              {faq.a}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
};

export default Help;
