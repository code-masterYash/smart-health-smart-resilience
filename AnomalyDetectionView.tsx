import React from 'react';
import { OutbreakAnomaly } from '../types';
import {
  Flame,
  Activity,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Shield,
  MapPin,
  TrendingUp
} from 'lucide-react';

interface AnomalyDetectionProps {
  anomalies: OutbreakAnomaly[];
  onSelectPhc: (id: string) => void;
  onNavigateSimulator: () => void;
}

export const AnomalyDetectionView: React.FC<AnomalyDetectionProps> = ({
  anomalies,
  onSelectPhc,
  onNavigateSimulator,
}) => {
  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-black text-white flex items-center">
                <Flame className="w-5 h-5 text-rose-500 mr-2 animate-pulse" />
                Epidemiological Anomaly & Outbreak Detection Engine
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-rose-950 text-rose-300 border border-rose-800">
                Statistical Z-Score Surveillance
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Detects atypical disease clusters 5 to 9 days earlier than conventional passive syndromic surveillance
            </p>
          </div>

          <button
            onClick={onNavigateSimulator}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg text-xs font-semibold border border-slate-700 flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Simulate Outbreak Trajectory →</span>
          </button>
        </div>
      </div>

      {/* Outbreak Signal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {anomalies.map((anom) => {
          const surgePercent = Math.round((anom.surgeFactor - 1) * 100);
          return (
            <div
              key={anom.id}
              className="bg-slate-900 border border-rose-800/60 rounded-xl p-5 shadow-xl bg-gradient-to-b from-rose-950/20 to-slate-900 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between border-b border-rose-900/40 pb-3 mb-3">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center">
                      {anom.diseaseCategory} Cluster
                    </h3>
                    <div className="text-xs text-slate-400 flex items-center space-x-2 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{anom.phcName}</span>
                      <span>•</span>
                      <span>{anom.district}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="px-2.5 py-1 rounded text-xs font-black bg-rose-600 text-white uppercase tracking-wider shadow">
                      +{surgePercent}% Surge
                    </span>
                    <div className="text-[10px] text-cyan-300 font-bold mt-1">
                      AI Confidence: {anom.confidenceScore}%
                    </div>
                  </div>
                </div>

                {/* Case Trajectory Comparison Grid */}
                <div className="grid grid-cols-3 gap-2 bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs mb-3">
                  <div>
                    <span className="text-slate-500 text-[10px] block">Observed Today</span>
                    <span className="text-base font-bold text-rose-400 font-mono">
                      {anom.currentCasesPerDay} cases/day
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">Baseline Rate</span>
                    <span className="text-base font-bold text-slate-400 font-mono">
                      {anom.baselineCasesPerDay} cases/day
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">Surge Factor</span>
                    <span className="text-base font-bold text-rose-400 font-mono">
                      {anom.surgeFactor.toFixed(2)}x
                    </span>
                  </div>
                </div>

                {/* Affected Mandals & Countermeasures */}
                <div className="space-y-2 mb-4 text-xs">
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 block mb-1">
                      Affected Mandals & Micro-Clusters:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {anom.affectedVillages.map((v, vIdx) => (
                        <span
                          key={vIdx}
                          className="px-2 py-0.5 bg-slate-950 border border-slate-800 rounded text-[11px] text-slate-300"
                        >
                          {v}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-slate-300">
                    <span className="text-[10px] uppercase font-bold text-cyan-400 block mb-1">
                      Recommended Countermeasures:
                    </span>
                    {anom.recommendedInvestigation}
                  </div>
                </div>
              </div>

              {/* Action Trigger */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <button
                  onClick={() => onSelectPhc(anom.phcId)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-semibold transition-colors"
                >
                  Inspect PHC Digital Twin
                </button>

                <button
                  onClick={onNavigateSimulator}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded text-xs font-bold shadow flex items-center space-x-1"
                >
                  <span>Test Containment Simulation</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
