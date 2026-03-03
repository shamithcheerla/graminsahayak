
import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { DASHBOARD_CHART_DATA } from '../constants';
import { Language } from '../types';
import { TRANSLATIONS } from '../translations';
import { Download, Map as MapIcon, TrendingUp, Users, CheckCircle, Bell, FileText } from 'lucide-react';

interface DashboardProps {
  language: Language;
}

const Dashboard: React.FC<DashboardProps> = ({ language }) => {
  const t = TRANSLATIONS[language.code]?.dashboard || TRANSLATIONS.en.dashboard;
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = () => {
    setIsDownloading(true);
    setTimeout(() => {
      setIsDownloading(false);
      alert('Community Impact Report generated and downloaded successfully!');
    }, 1500);
  };

  const PIE_DATA = [
    { name: 'Government', value: 45, color: '#1e40af' },
    { name: 'Healthcare', value: 25, color: '#f97316' },
    { name: 'Education', value: 20, color: '#8b5cf6' },
    { name: 'Others', value: 10, color: '#10b981' },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-bold text-blue-900">{t.title}</h2>
          <p className="text-slate-600">{t.subtitle}</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleDownload}
            disabled={isDownloading}
            className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl font-semibold hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm"
          >
            {isDownloading ? <TrendingUp className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {isDownloading ? 'Generating...' : 'Download Report'}
          </button>
          <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-100 flex gap-4">
            <div className="text-center px-4">
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{t.totalInquiries}</p>
              <p className="text-xl font-bold text-blue-800">1,150</p>
            </div>
            <div className="border-l h-8 self-center"></div>
            <div className="text-center px-4">
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{t.activeUsers}</p>
              <p className="text-xl font-bold text-orange-600">423</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">{t.inquiryTrends}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DASHBOARD_CHART_DATA}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="inquiries" fill="#1e40af" name={t.totalInquiries} radius={[4, 4, 0, 0]} />
                <Bar dataKey="resolved" fill="#f97316" name={t.resolvedCases} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Engagement Trends (Last 7 Days)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={[
                { day: 'Mon', count: 45 },
                { day: 'Tue', count: 52 },
                { day: 'Wed', count: 89 },
                { day: 'Thu', count: 65 },
                { day: 'Fri', count: 98 },
                { day: 'Sat', count: 120 },
                { day: 'Sun', count: 85 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#1e40af" strokeWidth={3} dot={{ r: 6, fill: '#f97316' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-blue-800 text-white p-6 rounded-2xl shadow-md">
          <div className="flex justify-between items-start mb-4">
            <i className="fas fa-language text-2xl text-orange-400"></i>
            <span className="bg-blue-700 px-2 py-1 rounded text-xs font-mono">LIVE</span>
          </div>
          <h4 className="text-lg font-bold">Top Languages</h4>
          <p className="text-blue-200 text-sm mb-4">Most used regional languages today</p>
          <ul className="space-y-2">
            <li className="flex justify-between"><span>Hindi</span><span className="font-bold">45%</span></li>
            <li className="flex justify-between"><span>Marathi</span><span className="font-bold">22%</span></li>
            <li className="flex justify-between"><span>Bengali</span><span className="font-bold">18%</span></li>
          </ul>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Inquiry Distribution</h3>
          <div className="h-64 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={PIE_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {PIE_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-800">Geographic Reach</h3>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">12 Villages Covered</span>
          </div>
          <div className="h-80 bg-slate-50 rounded-xl relative overflow-hidden border border-slate-100 flex items-center justify-center">
            <div className="absolute inset-0 opacity-20 pointer-events-none">
              <div className="w-full h-full bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px]"></div>
            </div>
            <div className="relative z-10 text-center space-y-4">
              <MapIcon className="w-16 h-16 text-blue-200 mx-auto" />
              <p className="text-slate-400 text-sm font-medium">Interactive Map Visualization Coming Soon</p>
              <div className="flex gap-2 justify-center">
                <div className="w-3 h-3 rounded-full bg-blue-500 animate-ping"></div>
                <div className="w-3 h-3 rounded-full bg-orange-500 animate-ping [animation-delay:0.5s]"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping [animation-delay:1s]"></div>
              </div>
            </div>
            {/* Simulated Map Markers */}
            <div className="absolute top-1/4 left-1/3 w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-lg"></div>
            <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-orange-600 rounded-full border-2 border-white shadow-lg"></div>
            <div className="absolute bottom-1/3 right-1/4 w-4 h-4 bg-emerald-600 rounded-full border-2 border-white shadow-lg"></div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-blue-800 text-white p-6 rounded-2xl shadow-md">
            <div className="flex justify-between items-start mb-4">
              <i className="fas fa-language text-2xl text-orange-400"></i>
              <span className="bg-blue-700 px-2 py-1 rounded text-xs font-mono">LIVE</span>
            </div>
            <h4 className="text-lg font-bold">Top Languages</h4>
            <p className="text-blue-200 text-sm mb-4">Most used regional languages today</p>
            <ul className="space-y-2">
              <li className="flex justify-between"><span>Hindi</span><span className="font-bold">45%</span></li>
              <li className="flex justify-between"><span>Marathi</span><span className="font-bold">22%</span></li>
              <li className="flex justify-between"><span>Bengali</span><span className="font-bold">18%</span></li>
            </ul>
          </div>

          <div className="bg-emerald-600 text-white p-6 rounded-2xl shadow-md">
            <div className="flex justify-between items-start mb-4">
              <CheckCircle className="w-8 h-8 text-emerald-200" />
              <span className="bg-emerald-500 px-2 py-1 rounded text-xs font-bold">92%</span>
            </div>
            <h4 className="text-lg font-bold">Resolution Rate</h4>
            <p className="text-emerald-100 text-sm">Percentage of queries resolved within 24 hours</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h4 className="text-lg font-bold text-slate-800 mb-4">{t.recentActivity}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">{t.activity.newInquiry} Ward 4</p>
              <p className="text-xs text-slate-500 mt-1">Consider setting up a local physical help desk next week.</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Healthcare Awareness Sync</p>
              <p className="text-xs text-slate-500 mt-1">GraminSahayak is now auto-responding with camp details.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
