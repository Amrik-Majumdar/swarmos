import { useCallback } from 'react';
import { config } from '@/config';
import { useAuth } from '@/context/AuthContext';

export class SwarmAPIError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function useSwarmAPI() {
  const { token } = useAuth();

  const request = useCallback(
    async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
      const headers = new Headers(init.headers);
      headers.set('Authorization', `Bearer ${token}`);
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const response = await fetch(`${config.apiBaseUrl}${path}`, {
        ...init,
        headers,
      });
      if (!response.ok) {
        const detail = await response.text();
        throw new SwarmAPIError(detail || response.statusText, response.status);
      }
      if (response.status === 204) return undefined as T;
      const contentType = response.headers.get('content-type') ?? '';
      if (contentType.includes('application/json')) {
        return response.json() as Promise<T>;
      }
      return response.text() as Promise<T>;
    },
    [token],
  );

  return { request };
}

export type PipelineStatus = {
  active_sources: number;
  source_count: number;
  candidate_count: number;
  pending_approval_count: number;
  approved_buyer_count: number;
  leads_scored: number;
  revenue: number;
};

export type BuyerCandidate = {
  id: string;
  company_name: string;
  fit_score: number | null;
  counties: string[];
  coverage_verified: boolean;
  public_email: string;
  public_phone: string;
  status: string;
  proposed_fee: number | null;
  fit_rationale: string[];
};

export type ApprovedBuyer = {
  id: number;
  business_name: string;
  delivery_email: string;
  geographies: string[];
  per_lead_fee: number;
  delivery_paused: boolean;
  pause_reason: string | null;
  invoices: Array<{
    id: number;
    amount: number;
    status: string;
    created_at: string;
    paid_at: string | null;
  }>;
  invoice_status: 'paid' | 'unpaid';
  aging_days: number | null;
};

export type SourceRow = {
  id: string;
  county: string;
  state: string;
  status: string;
  last_vetted: string | null;
  reason: string;
  source_type?: string;
};

export type HealthSnapshot = {
  failure_curator_status: Record<string, unknown>;
  failure_curator_state: Record<string, unknown>;
  supervisor_heartbeat: Record<string, unknown>;
  supervisor_silent_minutes: number | null;
  telemetry: Record<string, string | number>;
};

export type NotificationRecord = {
  id: string;
  title: string;
  body: string;
  type: string;
  url: string;
  read: boolean;
  sent_at: string;
};
