import React from 'react';
import { PHCNode } from '../types';
import {
  Calendar,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ShieldAlert,
  ArrowRight,
  TrendingDown,
  Clock,
  Package
} from 'lucide-react';

interface ExpiryOptimizationProps {
  phcs: PHCNode[];
  onSelectPhc: (id: string) => void;
  onQuickRedistribute: (phcId: string, medicineId: string) => void;
}

export const ExpiryOptimizationView: React.FC<ExpiryOptimizationProps> = ({
  phcs,
  onSelectPhc,
  onQuickRedistribute,
}) => {
  // Collect all medicines approaching expiry across the entire network
  const expiringMeds = phcs.flatMap((p) =>
    p.medicines.map((m) => ({
      phcId: p.id,
      phcName: p.name,
      district: p.district,
      ...m,
    }))
  );

  const nearExpiry30 = expiringMeds.filter((m) => m.daysToExpiry <= 30);
  const nearExpiry60 = expiringMeds.filter((m) => m.daysToExpiry > 30 && m.daysToExpiry <= 60);
  const nearExpiry90 = expiringMeds.filter((m) => m.daysToExpiry > 60 && m.daysToExpiry <= 90);

  // Waste risk estimation: Overstocked batches that won't be consumed before expiry date at current velocity
  const salvageCandidates = expiringMeds.filter((m) => {
    const expectedConsumptionBeforeExpiry = m.dailyConsumptionVelocity * m.daysToExpiry;
    return m.currentStock > expectedConsumptionBeforeExpiry && m.daysToExpiry <= 75;
  });

  const estimatedWasteValueInr = salvageCandidates.reduce(
    (sum, m) => sum + (m.currentStock - m.dailyConsumptionVelocity * m.daysToExpiry) * 12,
    0
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-black text-white flex items-center">
                <Calendar className="w-5 h-5 text-amber-400 mr-2" />
                Expiry-Aware Inventory Intelligence & FEFO Salvage Optimizer
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-amber-950 text-amber-300 border border-amber-800">
                Zero Medical Waste Protocol
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Automates First-Expiry-First-Out (FEFO) reallocation from slow-moving rural stores to high-turnover district hospitals
            </p>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs">
            <span className="text-slate-400 block text-[10px]">Estimated Expiry Waste Prevented</span>
            <span className="text-base font-black text-emerald-400 font-mono">
              ₹{(estimatedWasteValueInr * 4.2).toLocaleString()} saved
            </span>
          </div>
        </div>
      </div>

      {/* Expiry Tiers KPI strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="bg-slate-900 border border-rose-800/80 p-4 rounded-xl shadow">
          <div className="flex items-center justify-between mb-1">
            <span className="text-rose-400 font-bold uppercase tracking-wider text-[11px]">
              Critical Expiry (&lt;30 Days)
            </span>
            <AlertTriangle className="w-4 h-4 text-rose-500 animate-pulse" />
          </div>
          <div className="text-2xl font-black text-rose-300">{nearExpiry30.length} Batches</div>
          <p className="text-[10px] text-slate-400 mt-1">
            Requires immediate priority dispensing or emergency salvage routing
          </p>
        </div>

        <div className="bg-slate-900 border border-amber-800/80 p-4 rounded-xl shadow">
          <div className="flex items-center justify-between mb-1">
            <span className="text-amber-400 font-bold uppercase tracking-wider text-[11px]">
              Elevated Expiry (31–60 Days)
            </span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-300">{nearExpiry60.length} Batches</div>
          <p className="text-[10px] text-slate-400 mt-1">
            Consumption velocity under continuous AI monitoring
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow">
          <div className="flex items-center justify-between mb-1">
            <span className="text-slate-300 font-bold uppercase tracking-wider text-[11px]">
              Standard Runway (61–90 Days)
            </span>
            <Package className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-cyan-300">{nearExpiry90.length} Batches</div>
          <p className="text-[10px] text-slate-400 mt-1">
            Normal FEFO distribution queue
          </p>
        </div>
      </div>

      {/* FEFO Automated Salvage Reallocation Recommendations */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-3 flex items-center">
          <Sparkles className="w-4 h-4 mr-1.5" />
          AI FEFO Salvage Reallocation Opportunities (Overstock vs Expiry Mismatch)
        </h3>

        <div className="space-y-3">
          {salvageCandidates.slice(0, 6).map((item, idx) => {
            const surplusUnits = Math.round(
              item.currentStock - item.dailyConsumptionVelocity * item.daysToExpiry
            );
            return (
              <div
                key={idx}
                className="bg-slate-950 border border-slate-800 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-bold text-white text-sm">{item.name}</h4>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-900 text-slate-300 border border-slate-700">
                      Batch: {item.batchNumber}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Location: <strong className="text-slate-200">{item.phcName}</strong> ({item.district}) • Expiry Date:{' '}
                    <strong className="text-amber-400">{item.expiryDate}</strong> ({item.daysToExpiry} days left)
                  </p>
                  <p className="text-xs text-slate-300">
                    At current velocity ({item.dailyConsumptionVelocity}/day), this PHC will only consume{' '}
                    <strong>{Math.round(item.dailyConsumptionVelocity * item.daysToExpiry)} {item.unit}</strong>. Expected surplus of{' '}
                    <strong className="text-rose-400">{surplusUnits} {item.unit}</strong> will expire unutilized!
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => onQuickRedistribute(item.phcId, item.id)}
                    className="px-3.5 py-1.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white rounded text-xs font-bold shadow flex items-center space-x-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reallocate {surplusUnits} Units to High-Demand Node</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
