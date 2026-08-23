import React, { useState } from 'react';
import { AlertItem, UserRole } from '../types';
import {
  Flame,
  AlertTriangle,
  Info,
  CheckCircle2,
  Clock,
  UserCheck,
  ArrowRight,
  Shield,
  Filter
} from 'lucide-react';

interface AlertCenterProps {
  alerts: AlertItem[];
  userRole: UserRole;
  onUpdateAlertStatus: (
    id: string,
    status: 'ACTIVE' | 'ACKNOWLEDGED' | 'IN_PROGRESS' | 'RESOLVED' | 'ESCALATED',
    assignedTo?: string
  ) => void;
  onSelectPhc: (phcId: string) => void;
}

export const AlertCenterView: React.FC<AlertCenterProps> = ({
  alerts,
  userRole,
  onUpdateAlertStatus,
  onSelectPhc,
}) => {
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  const filteredAlerts = alerts.filter((a) => {
    const matchesSeverity = filterSeverity === 'ALL' || a.severity === filterSeverity;
    const matchesStatus = filterStatus === 'ALL' || a.status === filterStatus;
    return matchesSeverity && matchesStatus;
  });

  const criticalCount = alerts.filter((a) => a.severity === 'CRITICAL' && a.status !== 'RESOLVED').length;
  const activeCount = alerts.filter((a) => a.status === 'ACTIVE').length;

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case 'CRITICAL':
        return 'bg-rose-950 text-rose-300 border-rose-700 font-black';
      case 'HIGH':
        return 'bg-orange-950 text-orange-300 border-orange-700 font-bold';
      case 'MEDIUM':
        return 'bg-yellow-950 text-yellow-300 border-yellow-700';
      default:
        return 'bg-blue-950 text-blue-300 border-blue-800';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-black text-white flex items-center">
                <Flame className="w-5 h-5 text-rose-500 mr-2 animate-pulse" />
                National Incident & Early-Warning Alert Command Center
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-rose-950 text-rose-300 border border-rose-800">
                Actionable Multi-Tier Triage
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Automated multi-criteria escalation protocol spanning inventory, epidemiological clusters, bed saturation, and edge sync latency
            </p>
          </div>

          <div className="flex items-center space-x-3 text-xs">
            <div className="bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
              <span className="text-rose-400 font-extrabold">{criticalCount}</span> Critical Alerts
            </div>
            <div className="bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
              <span className="text-cyan-400 font-extrabold">{activeCount}</span> Unacknowledged
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Severity Filter */}
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
          >
            <option value="ALL">All Severity Levels</option>
            <option value="CRITICAL">🔴 Critical Only</option>
            <option value="HIGH">🟠 High Severity</option>
            <option value="MEDIUM">🟡 Medium Severity</option>
            <option value="INFO">🔵 Informational</option>
          </select>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
          >
            <option value="ALL">All Workflow Statuses</option>
            <option value="ACTIVE">Active (New)</option>
            <option value="ACKNOWLEDGED">Acknowledged</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="ESCALATED">Escalated</option>
          </select>
        </div>

        <span className="text-slate-400 font-semibold">
          Showing {filteredAlerts.length} of {alerts.length} Incidents
        </span>
      </div>

      {/* Incident Alert Stream */}
      <div className="space-y-4">
        {filteredAlerts.map((alert) => {
          const isCritical = alert.severity === 'CRITICAL';
          return (
            <div
              key={alert.id}
              className={`bg-slate-900 border rounded-xl p-5 shadow-xl transition-all ${
                alert.status === 'RESOLVED'
                  ? 'border-slate-800 opacity-60'
                  : isCritical
                  ? 'border-rose-800/80 bg-gradient-to-b from-rose-950/20 to-slate-900'
                  : 'border-slate-800'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3 mb-3">
                <div className="flex items-center space-x-3">
                  <span className={`px-2.5 py-0.5 rounded text-xs uppercase border ${getSeverityBadge(alert.severity)}`}>
                    {alert.severity}
                  </span>
                  <h3 className="font-bold text-white text-base">{alert.title}</h3>
                </div>

                <div className="flex items-center space-x-3 text-xs text-slate-400">
                  <span>Category: <strong className="text-slate-200">{alert.category}</strong></span>
                  <span>•</span>
                  <span>Facility: <strong className="text-cyan-300 cursor-pointer hover:underline" onClick={() => onSelectPhc(alert.phcId)}>{alert.phcName}</strong></span>
                  <span>•</span>
                  <span className="font-mono">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed mb-3">
                {alert.description}
              </p>

              {alert.recommendedAction && (
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs text-cyan-300 mb-4">
                  <strong>Recommended Protocol:</strong> {alert.recommendedAction}
                </div>
              )}

              {/* Workflow Actions Bar */}
              <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center space-x-2 text-slate-400">
                  <span>Status:</span>
                  <span
                    className={`font-bold px-2 py-0.5 rounded ${
                      alert.status === 'RESOLVED'
                        ? 'bg-emerald-950 text-emerald-300'
                        : alert.status === 'ESCALATED'
                        ? 'bg-rose-950 text-rose-300'
                        : 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    {alert.status}
                  </span>
                  {alert.assignedTo && (
                    <span className="ml-2">
                      Assigned to: <strong className="text-slate-200">{alert.assignedTo}</strong>
                    </span>
                  )}
                </div>

                {alert.status !== 'RESOLVED' && (
                  <div className="flex items-center space-x-2">
                    {alert.status === 'ACTIVE' && (
                      <button
                        onClick={() => onUpdateAlertStatus(alert.id, 'ACKNOWLEDGED')}
                        className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-semibold transition-colors"
                      >
                        Acknowledge
                      </button>
                    )}

                    <button
                      onClick={() => onUpdateAlertStatus(alert.id, 'IN_PROGRESS', 'District Health Officer')}
                      className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded font-semibold transition-colors shadow"
                    >
                      Assign to Me
                    </button>

                    <button
                      onClick={() => onUpdateAlertStatus(alert.id, 'ESCALATED')}
                      className="px-3 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800 rounded font-semibold transition-colors"
                    >
                      Escalate to State
                    </button>

                    <button
                      onClick={() => onUpdateAlertStatus(alert.id, 'RESOLVED')}
                      className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold transition-colors shadow"
                    >
                      Resolve Alert
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
