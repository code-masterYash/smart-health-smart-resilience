import React, { useState } from 'react';
import { RedistributionRecommendation, UserRole } from '../types';
import {
  RotateCcw,
  ArrowRight,
  Shield,
  CheckCircle2,
  XCircle,
  Edit3,
  Clock,
  Truck,
  IndianRupee,
  Sparkles,
  TrendingDown,
  Building,
  Check,
  AlertCircle
} from 'lucide-react';

interface RedistributionEngineProps {
  redistributions: RedistributionRecommendation[];
  userRole: UserRole;
  onAction: (
    id: string,
    action: 'APPROVE' | 'REJECT' | 'MODIFY',
    modifiedQty?: number,
    approvedBy?: string
  ) => void;
  onRecalculate: () => void;
}

export const RedistributionEngineView: React.FC<RedistributionEngineProps> = ({
  redistributions,
  userRole,
  onAction,
  onRecalculate,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [modifiedQty, setModifiedQty] = useState<number>(1000);

  const filteredItems = redistributions.filter((r) => {
    if (filterStatus === 'ALL') return true;
    return r.status === filterStatus;
  });

  const pendingCount = redistributions.filter((r) => r.status === 'RECOMMENDED').length;
  const approvedCount = redistributions.filter((r) => r.status === 'APPROVED').length;

  const handleApprove = (id: string) => {
    onAction(id, 'APPROVE', undefined, 'Authorized Health Director');
  };

  const handleReject = (id: string) => {
    onAction(id, 'REJECT', undefined, 'Authorized Health Director');
  };

  const handleSaveModify = (id: string) => {
    onAction(id, 'MODIFY', modifiedQty, 'Authorized Health Director');
    setEditingId(null);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-black text-white flex items-center">
                <RotateCcw className="w-5 h-5 text-cyan-400 mr-2" />
                AI Resource Redistribution & Mutual Aid Optimization Engine
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
                Linear Optimization & Logistics Solver
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Balances inter-facility surpluses and deficits while enforcing donor safety buffers, highway transit times, and cold-chain integrity
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onRecalculate}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg text-xs font-semibold border border-slate-700 flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Recalculate Optimal Routes</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <span className="text-slate-400 block mb-1">Pending AI Recommendations</span>
          <span className="text-2xl font-black text-cyan-300">{pendingCount}</span>
          <span className="text-[10px] text-slate-500 block mt-1">Awaiting administrative sign-off</span>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <span className="text-slate-400 block mb-1">Approved &amp; Dispatched</span>
          <span className="text-2xl font-black text-emerald-400">{approvedCount}</span>
          <span className="text-[10px] text-slate-500 block mt-1">Active transit corridors</span>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <span className="text-slate-400 block mb-1">Avg Transit Time</span>
          <span className="text-2xl font-black text-white">0.9 hrs</span>
          <span className="text-[10px] text-slate-500 block mt-1">Average 15.4 km haul</span>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <span className="text-slate-400 block mb-1">Average Emergency Risk Reduction</span>
          <span className="text-2xl font-black text-emerald-400">76%</span>
          <span className="text-[10px] text-slate-500 block mt-1">Averting acute zero-stockout</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-2 border-b border-slate-800 pb-2 text-xs font-semibold">
        {[
          { id: 'ALL', label: `All Transfer Plans (${redistributions.length})` },
          { id: 'RECOMMENDED', label: `Pending AI Recommendation (${pendingCount})` },
          { id: 'APPROVED', label: `Approved & In Transit (${approvedCount})` },
          { id: 'REJECTED', label: `Rejected` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterStatus(tab.id)}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              filterStatus === tab.id
                ? 'bg-cyan-600 text-white shadow'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Redistribution Recommendations Cards Grid */}
      <div className="space-y-4">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className={`bg-slate-900 border rounded-xl p-5 shadow-xl transition-all ${
              item.status === 'APPROVED'
                ? 'border-emerald-700/80 bg-emerald-950/10'
                : item.status === 'REJECTED'
                ? 'border-slate-800 opacity-60'
                : 'border-cyan-800/80 bg-gradient-to-b from-cyan-950/20 to-slate-900'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3 mb-4">
              <div className="flex items-center space-x-2">
                <span
                  className={`px-2.5 py-1 rounded text-xs font-black uppercase tracking-wider ${
                    item.emergencyPriority === 'CRITICAL'
                      ? 'bg-rose-950 text-rose-300 border border-rose-800'
                      : 'bg-orange-950 text-orange-300 border border-orange-800'
                  }`}
                >
                  {item.emergencyPriority} PRIORITY
                </span>
                <span className="text-xs text-slate-400 font-mono">ID: {item.id}</span>
              </div>

              <div className="flex items-center space-x-2">
                <span
                  className={`px-2 py-0.5 rounded text-xs font-bold ${
                    item.status === 'APPROVED'
                      ? 'bg-emerald-900 text-emerald-200 border border-emerald-700'
                      : item.status === 'REJECTED'
                      ? 'bg-slate-800 text-slate-400'
                      : 'bg-cyan-950 text-cyan-300 border border-cyan-800 animate-pulse'
                  }`}
                >
                  {item.status === 'APPROVED' ? `APPROVED (${item.trackingNumber})` : item.status}
                </span>
              </div>
            </div>

            {/* Donor -> Recipient Route Visualizer */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-slate-950 p-4 rounded-xl border border-slate-800 mb-4">
              {/* Donor Node */}
              <div className="md:col-span-4 bg-slate-900 p-3 rounded-lg border border-emerald-800/60">
                <span className="text-[10px] uppercase font-bold text-emerald-400 block mb-1">
                  Surplus Donor Node
                </span>
                <h4 className="font-bold text-sm text-white">{item.sourcePhcName}</h4>
                <div className="text-xs text-slate-400 mt-1">
                  Releasing: <strong className="text-emerald-300">{item.quantity.toLocaleString()} {item.unit}</strong>
                </div>
                <span className="text-[10px] text-emerald-400 block mt-1">
                  ✓ Buffer remains &gt;18 days post-transfer
                </span>
              </div>

              {/* Transit Direction Arrow & Telemetry */}
              <div className="md:col-span-4 text-center space-y-1">
                <div className="flex items-center justify-center space-x-2 text-cyan-400 font-bold text-xs">
                  <Truck className="w-4 h-4" />
                  <span>{item.distanceKm} km haul • ~{item.estimatedDeliveryHours} hrs</span>
                </div>
                <div className="flex items-center justify-center">
                  <div className="h-0.5 bg-cyan-600 flex-1"></div>
                  <ArrowRight className="w-5 h-5 text-cyan-400 shrink-0 mx-1" />
                  <div className="h-0.5 bg-cyan-600 flex-1"></div>
                </div>
                <div className="text-[11px] text-slate-400 flex items-center justify-center space-x-2">
                  <span>Transport Cost: ₹{item.estimatedCostInr}</span>
                  <span>•</span>
                  <span className="text-emerald-400 font-semibold">Risk Reduction: {item.riskReductionPercent}%</span>
                </div>
              </div>

              {/* Recipient Node */}
              <div className="md:col-span-4 bg-slate-900 p-3 rounded-lg border border-rose-800/60">
                <span className="text-[10px] uppercase font-bold text-rose-400 block mb-1">
                  Deficit Target Node
                </span>
                <h4 className="font-bold text-sm text-white">{item.targetPhcName}</h4>
                <div className="text-xs text-slate-400 mt-1">
                  Receiving: <strong className="text-cyan-300">{item.quantity.toLocaleString()} {item.unit}</strong> of {item.medicineName}
                </div>
                <span className="text-[10px] text-rose-300 block mt-1">
                  ⚠️ Stockout averted within 48-hour window
                </span>
              </div>
            </div>

            {/* Urgency Justification Checklist */}
            <div className="space-y-1.5 mb-4 text-xs text-slate-300">
              <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400 mr-1" />
                AI Optimization Rationale:
              </h5>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                {item.urgencyExplanation.map((exp, eIdx) => (
                  <li key={eIdx} className="flex items-start space-x-1.5 bg-slate-950/60 p-1.5 rounded">
                    <span className="text-cyan-400 font-bold">✓</span>
                    <span>{exp}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Authorize / Modify / Reject Controls */}
            {item.status === 'RECOMMENDED' && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
                {editingId === item.id ? (
                  <div className="flex items-center space-x-2 text-xs">
                    <span className="text-slate-300">Adjust Quantity:</span>
                    <input
                      type="number"
                      value={modifiedQty}
                      onChange={(e) => setModifiedQty(Number(e.target.value))}
                      className="w-24 bg-slate-950 border border-slate-700 text-white rounded px-2 py-1"
                    />
                    <button
                      onClick={() => handleSaveModify(item.id)}
                      className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded font-bold"
                    >
                      Save &amp; Authorize
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="px-2 py-1 bg-slate-800 text-slate-400 rounded"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        setEditingId(item.id);
                        setModifiedQty(item.quantity);
                      }}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-semibold flex items-center space-x-1 border border-slate-700 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Modify Quantity</span>
                    </button>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleReject(item.id)}
                    className="px-3.5 py-1.5 bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-300 rounded text-xs font-semibold flex items-center space-x-1 border border-slate-700 transition-colors cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>

                  <button
                    onClick={() => handleApprove(item.id)}
                    className="px-4 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded text-xs font-bold flex items-center space-x-1.5 shadow-lg shadow-emerald-950/40 transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>APPROVE DISPATCH</span>
                  </button>
                </div>
              </div>
            )}

            {item.status === 'APPROVED' && (
              <div className="pt-3 border-t border-emerald-900/60 flex items-center justify-between text-xs text-emerald-300">
                <span>
                  Authorized by: <strong>{item.approvedBy}</strong> • Dispatched with Tracking ID: <strong className="font-mono">{item.trackingNumber}</strong>
                </span>
                <span className="text-[11px] text-slate-400">EV Cold-Box Dispatch Active</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
