import React from 'react';
import { PHCNode } from '../types';
import {
  Users,
  AlertTriangle,
  Clock,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Building,
  ArrowRight
} from 'lucide-react';

interface StaffIntelligenceProps {
  phcs: PHCNode[];
  onSelectPhc: (id: string) => void;
}

export const StaffIntelligenceView: React.FC<StaffIntelligenceProps> = ({
  phcs,
  onSelectPhc,
}) => {
  const phcsWithShortage = phcs.filter((p) => p.staff.peakHourDeficitDetected);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-black text-white flex items-center">
                <Users className="w-5 h-5 text-emerald-400 mr-2" />
                Medical Staff Availability, Shift Coverage & Workload Intelligence
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                Personnel Optimization
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Tracks real-time duty logs, nurse-to-patient ratios, doctor on-call presence, and peak outpatient hour shortages
            </p>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs">
            <span className="text-slate-400 block text-[10px]">Peak-Hour Deficit Facilities</span>
            <span className="text-base font-black text-rose-400 font-mono">
              {phcsWithShortage.length} Facilities Under Strain
            </span>
          </div>
        </div>
      </div>

      {/* Facilities Staffing Status Cards */}
      <div className="space-y-4">
        {phcs.map((phc) => {
          const { staff } = phc;
          return (
            <div
              key={phc.id}
              className={`bg-slate-900 border rounded-xl p-5 shadow-xl transition-all ${
                staff.peakHourDeficitDetected
                  ? 'border-amber-700/80 bg-gradient-to-b from-amber-950/20 to-slate-900'
                  : 'border-slate-800'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center space-x-3">
                  <div>
                    <h3 className="font-bold text-white text-base flex items-center">
                      {phc.name}
                      <span className="text-xs text-slate-500 font-mono ml-2">({phc.code})</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      District: {phc.district} • Population: {phc.coveragePopulation.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 text-xs">
                  <div className="text-right">
                    <span className="text-slate-400 block text-[10px]">Staff Present on Duty</span>
                    <span className="font-bold text-emerald-400 text-sm">
                      {staff.presentStaff} / {staff.totalStaff} ({staff.overallAttendancePercent}%)
                    </span>
                  </div>

                  {staff.peakHourDeficitDetected && (
                    <span className="px-2.5 py-1 rounded bg-amber-950 text-amber-300 border border-amber-800 font-bold text-xs">
                      {staff.peakHourShortagePercent}% Peak Deficit
                    </span>
                  )}
                </div>
              </div>

              {/* Roles Breakdown Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs mb-4">
                {staff.roles.map((r, idx) => (
                  <div key={idx} className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <div className="flex justify-between text-slate-400 mb-1">
                      <span className="font-semibold text-slate-200">{r.roleName}</span>
                      <span className="font-mono text-emerald-400 font-bold">
                        {r.present}/{r.sanctioned}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>Shift Coverage:</span>
                      <span className={r.shiftCoveragePercent < 75 ? 'text-rose-400 font-bold' : 'text-slate-300'}>
                        {r.shiftCoveragePercent}%
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500 mt-0.5">
                      <span>Workload Index:</span>
                      <span className={r.workloadIndex > 80 ? 'text-rose-400 font-bold' : 'text-slate-400'}>
                        {r.workloadIndex}/100
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recommended Reallocation Action */}
              {staff.recommendedAction && (
                <div className="bg-slate-950/80 p-3 rounded-lg border border-amber-800/40 text-xs text-amber-300 flex items-center justify-between">
                  <div>
                    <strong>AI Recommendation:</strong> {staff.recommendedAction}
                  </div>
                  <button
                    onClick={() => onSelectPhc(phc.id)}
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-semibold ml-2 shrink-0"
                  >
                    Open Digital Twin →
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
