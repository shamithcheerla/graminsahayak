
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  isAudio?: boolean;
  metadata?: {
    detectedLanguage?: string;
    isTranslated?: boolean;
  };
}

export interface Scheme {
  id: string;
  name: string;
  category: 'Government' | 'Healthcare' | 'Education' | 'Skill Development';
  description: string;
  eligibility: string;
  documents: string[];
  deadline?: string;
  lastUpdated?: string;
  status?: 'Active' | 'Closing Soon' | 'Updated';
  viewCount?: number;
  targetAudience?: string[];
  minAge?: number;
  maxAge?: number;
}

export interface AnalyticsEvent {
  type: 'view' | 'intent' | 'match';
  schemeId: string;
  region?: string;
  category?: string;
  timestamp: number;
}

export interface AdminMetrics {
  totalViews: number;
  mostViewedSchemes: { name: string; views: number }[];
  regionInterest: { region: string; count: number }[];
  categoryDemand: { category: string; count: number }[];
  applicationIntent: number;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface Language {
  code: string;
  name: string;
  nativeName: string;
}

export enum AppSection {
  HOME = 'home',
  VOICE = 'voice',
  CHAT = 'chat',
  SCHEMES = 'schemes',
  DASHBOARD = 'dashboard',
  SAVED = 'saved',
  HELP = 'help'
}
