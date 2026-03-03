import { Scheme, AdminMetrics, AnalyticsEvent } from '../types';

export const api = {
  async getSchemes(): Promise<Scheme[]> {
    const res = await fetch('/api/schemes');
    return res.json();
  },

  async syncSchemes(): Promise<{ updatedCount: number; addedCount: number }> {
    const res = await fetch('/api/schemes/sync', { method: 'POST' });
    return res.json();
  },

  async trackEvent(event: Omit<AnalyticsEvent, 'timestamp'>): Promise<void> {
    await fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event)
    });
  },

  async getAdminMetrics(): Promise<AdminMetrics> {
    const res = await fetch('/api/analytics/metrics');
    return res.json();
  }
};
