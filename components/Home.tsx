
import React from 'react';
import { motion } from 'motion/react';
import { 
  Mic, 
  MessageSquare, 
  Search, 
  ShieldCheck, 
  Globe, 
  Zap, 
  ArrowRight, 
  Building2, 
  Stethoscope, 
  GraduationCap, 
  Wrench, 
  Briefcase, 
  Users,
  Bookmark,
  CheckCircle2,
  TrendingUp,
  Award,
  Heart
} from 'lucide-react';
import { AppSection, Language } from '../types';
import { TRANSLATIONS } from '../translations';

interface HomeProps {
  setActiveSection: (section: AppSection) => void;
  language: Language;
  setInitialCategory: (category: string | null) => void;
}

const Home: React.FC<HomeProps> = ({ setActiveSection, language, setInitialCategory }) => {
  const t = TRANSLATIONS[language.code]?.home || TRANSLATIONS.en.home;

  const features = [
    { title: t.features.schemes, icon: Building2, color: 'bg-blue-50 text-blue-600', count: '45+ Schemes', section: AppSection.SCHEMES, category: 'Government' },
    { title: t.features.health, icon: Stethoscope, color: 'bg-emerald-50 text-emerald-600', count: 'Find Doctors', section: AppSection.SCHEMES, category: 'Healthcare' },
    { title: t.features.education, icon: GraduationCap, color: 'bg-purple-50 text-purple-600', count: 'Scholarships', section: AppSection.SCHEMES, category: 'Education' },
    { title: t.features.skills, icon: Wrench, color: 'bg-orange-50 text-orange-600', count: 'Free Courses', section: AppSection.SCHEMES, category: 'Skill Development' },
    { title: t.features.jobs, icon: Briefcase, color: 'bg-slate-50 text-slate-600', count: 'Nearby Work', section: AppSection.VOICE },
    { title: t.features.community, icon: Users, color: 'bg-amber-50 text-amber-600', count: 'Local Alerts', section: AppSection.DASHBOARD },
  ];

  const steps = [
    { 
      title: t.howItWorks.step1.title, 
      desc: t.howItWorks.step1.desc, 
      icon: Mic, 
      color: 'text-orange-500',
      bg: 'bg-orange-50'
    },
    { 
      title: t.howItWorks.step2.title, 
      desc: t.howItWorks.step2.desc, 
      icon: Zap, 
      color: 'text-blue-500',
      bg: 'bg-blue-50'
    },
    { 
      title: t.howItWorks.step3.title, 
      desc: t.howItWorks.step3.desc, 
      icon: CheckCircle2, 
      color: 'text-emerald-500',
      bg: 'bg-emerald-50'
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
    }
  };

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section - Split Layout Vibes */}
      <section className="relative overflow-hidden pt-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-bold uppercase tracking-wider">
              <Award className="w-4 h-4" />
              AI for Rural Empowerment
            </div>
            <h1 className="text-5xl md:text-6xl font-black text-slate-900 leading-[1.1] tracking-tight">
              {t.heroTitle}
            </h1>
            <p className="text-xl text-slate-600 leading-relaxed max-w-xl">
              {t.heroSubtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button 
                onClick={() => setActiveSection(AppSection.VOICE)}
                className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-5 rounded-2xl font-bold text-lg shadow-xl shadow-orange-200 flex items-center justify-center gap-3 transition-all hover:-translate-y-1 active:scale-95"
              >
                <Mic className="w-6 h-6" /> {t.startTalking}
              </button>
              <button 
                onClick={() => setActiveSection(AppSection.SCHEMES)}
                className="bg-white border-2 border-slate-200 text-slate-700 hover:border-blue-600 hover:text-blue-600 px-8 py-5 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-2"
              >
                <Search className="w-5 h-5" /> {t.browseSchemes}
              </button>
            </div>
            <div className="flex items-center gap-6 pt-6 text-slate-400">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => (
                  <img 
                    key={i}
                    src={`https://picsum.photos/seed/user${i}/100/100`} 
                    className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
                    alt="User"
                    referrerPolicy="no-referrer"
                  />
                ))}
              </div>
              <p className="text-sm font-medium">Trusted by 50,000+ villagers</p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="relative z-10 bg-white p-4 rounded-[2.5rem] shadow-2xl border border-slate-100">
              <img 
                src="https://picsum.photos/seed/village-tech/800/600" 
                alt="GraminSahayak in action" 
                className="rounded-[2rem] w-full object-cover aspect-[4/3]"
                referrerPolicy="no-referrer"
              />
              {/* Floating UI Elements */}
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -top-6 -right-6 bg-white p-4 rounded-2xl shadow-xl border border-slate-50 flex items-center gap-3"
              >
                <div className="bg-emerald-100 p-2 rounded-xl text-emerald-600">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Verified Info</p>
                  <p className="text-sm font-bold text-slate-800">Govt. Data Sync</p>
                </div>
              </motion.div>
              
              <motion.div 
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 5, repeat: Infinity, delay: 1 }}
                className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl border border-slate-50 flex items-center gap-3"
              >
                <div className="bg-blue-100 p-2 rounded-xl text-blue-600">
                  <Globe className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Languages</p>
                  <p className="text-sm font-bold text-slate-800">12+ Regional</p>
                </div>
              </motion.div>
            </div>
            {/* Decorative Background Elements */}
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-blue-100 rounded-full blur-3xl opacity-50 -z-10"></div>
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-orange-100 rounded-full blur-3xl opacity-50 -z-10"></div>
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">{t.howItWorks.title}</h2>
          <div className="h-1.5 w-20 bg-blue-600 mx-auto rounded-full"></div>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, idx) => (
            <motion.div 
              key={idx}
              whileHover={{ y: -5 }}
              className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all text-center relative"
            >
              <div className="absolute -top-4 -left-4 w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center font-black text-lg">
                0{idx + 1}
              </div>
              <div className={`${step.bg} ${step.color} w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6`}>
                <step.icon className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-3">{step.title}</h4>
              <p className="text-slate-600 text-sm leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Feature Grid - Bento Style */}
      <section>
        <div className="flex justify-between items-end mb-10">
          <div>
            <h3 className="text-3xl font-bold text-slate-900">{t.needHelpWith}</h3>
            <p className="text-slate-500 mt-2">{t.selectCategory}</p>
          </div>
          <button 
            onClick={() => {
              setInitialCategory(null);
              setActiveSection(AppSection.SCHEMES);
            }}
            className="group flex items-center gap-2 text-blue-600 font-bold hover:text-blue-700 transition-colors"
          >
            {t.viewAll} <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
        >
          {features.map((item, idx) => (
            <motion.button 
              key={idx}
              variants={itemVariants}
              onClick={() => {
                if (item.category) setInitialCategory(item.category);
                setActiveSection(item.section);
              }}
              className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-xl hover:border-blue-200 transition-all text-center flex flex-col items-center gap-4 group"
            >
              <div className={`${item.color} w-16 h-16 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 group-hover:rotate-3`}>
                <item.icon className="w-8 h-8" />
              </div>
              <div>
                <p className="font-bold text-slate-800 text-sm">{item.title}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{item.count}</p>
              </div>
            </motion.button>
          ))}
        </motion.div>
      </section>

      {/* Impact Stats Section */}
      <section className="bg-slate-900 rounded-[3rem] p-12 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-10 right-10 w-64 h-64 border-8 border-white rounded-full"></div>
          <div className="absolute bottom-10 left-10 w-40 h-40 border-4 border-white rounded-full"></div>
        </div>
        
        <div className="relative z-10 grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <h3 className="text-4xl font-bold leading-tight">{t.impact.title}</h3>
            <p className="text-slate-400 text-lg leading-relaxed">
              GraminSahayak is more than just an app. It's a lifeline for thousands who previously struggled with complex bureaucracy. We're bridging the digital divide, one voice at a time.
            </p>
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                <TrendingUp className="w-8 h-8 text-orange-400 mb-4" />
                <p className="text-2xl font-black">{t.impact.stat1}</p>
                <p className="text-sm text-slate-500 font-medium">Community Support</p>
              </div>
              <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                <Globe className="w-8 h-8 text-blue-400 mb-4" />
                <p className="text-2xl font-black">{t.impact.stat2}</p>
                <p className="text-sm text-slate-500 font-medium">Regional Dialects</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10 backdrop-blur-sm">
            <div className="flex items-center gap-4 mb-8">
              <div className="bg-orange-500 p-3 rounded-2xl">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-xl font-bold">{t.impact.stat3}</p>
                <p className="text-sm text-slate-400">User Satisfaction Rate</p>
              </div>
            </div>
            <div className="space-y-6">
              {[
                { label: 'Ease of Use', val: '98%' },
                { label: 'Information Accuracy', val: '96%' },
                { label: 'Language Support', val: '94%' },
              ].map((stat, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between text-sm font-bold">
                    <span>{stat.label}</span>
                    <span>{stat.val}</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      whileInView={{ width: stat.val }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className="h-full bg-blue-500 rounded-full"
                    ></motion.div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Trust Banner - Simplified & Refined */}
      <section className="bg-blue-600 rounded-[3rem] p-12 text-white shadow-2xl shadow-blue-200">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h3 className="text-4xl font-bold tracking-tight">{t.trustTitle}</h3>
            <p className="text-blue-100 text-lg leading-relaxed opacity-90">
              {t.trustText}
            </p>
            <div className="flex flex-wrap gap-3">
              {[t.trustFeatures.simplified, t.trustFeatures.multilingual, t.trustFeatures.lowBandwidth].map((f, i) => (
                <div key={i} className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full border border-white/10 backdrop-blur-sm">
                  <CheckCircle2 className="w-4 h-4 text-orange-400" />
                  <span className="text-sm font-bold">{f}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative group">
            <img 
              src="https://picsum.photos/seed/rural-impact/800/500" 
              alt="Rural impact" 
              className="rounded-[2rem] shadow-2xl border-4 border-white/20 transition-transform group-hover:scale-[1.02]"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-blue-900/40 to-transparent rounded-[2rem]"></div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
