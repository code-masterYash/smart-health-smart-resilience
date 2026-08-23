import {
  PHCNode,
  AlertItem,
  RedistributionRecommendation,
  OutbreakAnomaly,
  FederatedRoundMetric,
  SimulationScenarioRequest,
  SimulationResult,
  AuditLog,
  NationalOverviewSummary,
  OfflineSyncPayload,
  UserRole
} from '../types';

export const api = {
  async getOverview(): Promise<NationalOverviewSummary> {
    const res = await fetch('/api/overview');
    if (!res.ok) throw new Error('Failed to fetch overview');
    return res.json();
  },

  async getPhcs(): Promise<PHCNode[]> {
    const res = await fetch('/api/phcs');
    if (!res.ok) throw new Error('Failed to fetch PHCs');
    return res.json();
  },

  async getPhcById(id: string): Promise<{
    phc: PHCNode;
    medicineForecasts: any[];
    activeAlerts: AlertItem[];
    relatedRedistributions: RedistributionRecommendation[];
  }> {
    const res = await fetch(`/api/phcs/${id}`);
    if (!res.ok) throw new Error(`Failed to fetch PHC ${id}`);
    return res.json();
  },

  async getForecasts(phcId?: string): Promise<any[]> {
    const url = phcId ? `/api/forecasts?phcId=${phcId}` : '/api/forecasts';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch forecasts');
    return res.json();
  },

  async getAlerts(): Promise<AlertItem[]> {
    const res = await fetch('/api/alerts');
    if (!res.ok) throw new Error('Failed to fetch alerts');
    return res.json();
  },

  async updateAlertStatus(
    id: string,
    status: string,
    assignedTo?: string,
    userRole?: UserRole,
    userName?: string
  ): Promise<AlertItem> {
    const res = await fetch(`/api/alerts/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, assignedTo, userRole, userName })
    });
    if (!res.ok) throw new Error('Failed to update alert');
    return res.json();
  },

  async getRedistributions(): Promise<RedistributionRecommendation[]> {
    const res = await fetch('/api/redistributions');
    if (!res.ok) throw new Error('Failed to fetch redistributions');
    return res.json();
  },

  async recalculateRedistributions(): Promise<RedistributionRecommendation[]> {
    const res = await fetch('/api/redistributions/recalculate', { method: 'POST' });
    if (!res.ok) throw new Error('Failed to recalculate');
    return res.json();
  },

  async actionRedistribution(
    id: string,
    action: 'APPROVE' | 'REJECT' | 'MODIFY',
    modifiedQuantity?: number,
    approvedBy?: string,
    userRole?: UserRole
  ): Promise<RedistributionRecommendation> {
    const res = await fetch(`/api/redistributions/${id}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, modifiedQuantity, approvedBy, userRole })
    });
    if (!res.ok) throw new Error('Failed to execute redistribution action');
    return res.json();
  },

  async getAnomalies(): Promise<OutbreakAnomaly[]> {
    const res = await fetch('/api/anomalies');
    if (!res.ok) throw new Error('Failed to fetch anomalies');
    return res.json();
  },

  async runSimulation(req: SimulationScenarioRequest): Promise<SimulationResult> {
    const res = await fetch('/api/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req)
    });
    if (!res.ok) throw new Error('Simulation failed');
    return res.json();
  },

  async getFederatedState(): Promise<{
    rounds: FederatedRoundMetric[];
    nodes: any[];
    latestMetrics: FederatedRoundMetric;
  }> {
    const res = await fetch('/api/federated');
    if (!res.ok) throw new Error('Failed to fetch federated state');
    return res.json();
  },

  async triggerFederatedRound(): Promise<{
    round: FederatedRoundMetric;
    allRounds: FederatedRoundMetric[];
    nodes: any[];
  }> {
    const res = await fetch('/api/federated/trigger-round', { method: 'POST' });
    if (!res.ok) throw new Error('Failed to trigger federated round');
    return res.json();
  },

  async getBricsNetwork(): Promise<{
    nodes: any[];
    globalConsensusAccuracy: number;
    privacyGuarantees: string;
    participatingCentresTotal: number;
  }> {
    const res = await fetch('/api/brics');
    if (!res.ok) throw new Error('Failed to fetch BRICS network');
    return res.json();
  },

  async askCopilot(query: string, language: string = 'en'): Promise<{
    reply: string;
    language: string;
    suggestedAction?: string;
    relatedPhcs?: string[];
  }> {
    const res = await fetch('/api/copilot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, language })
    });
    if (!res.ok) throw new Error('Copilot query failed');
    return res.json();
  },

  async syncOfflineData(payload: OfflineSyncPayload): Promise<any> {
    const res = await fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Sync failed');
    return res.json();
  },

  async getAuditLogs(): Promise<AuditLog[]> {
    const res = await fetch('/api/audit-logs');
    if (!res.ok) throw new Error('Failed to fetch audit logs');
    return res.json();
  },

  async triggerEmergencyDemo(): Promise<any> {
    const res = await fetch('/api/demo/trigger-dengue-emergency', { method: 'POST' });
    if (!res.ok) throw new Error('Failed to trigger demo emergency');
    return res.json();
  },

  async resetDemo(): Promise<any> {
    const res = await fetch('/api/demo/reset', { method: 'POST' });
    if (!res.ok) throw new Error('Failed to reset demo state');
    return res.json();
  }
};
