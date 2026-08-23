import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Globe,
  Shield,
  Lock,
  Radio,
  Sparkles,
  Layers,
  Activity,
  CheckCircle2
} from 'lucide-react';

export const BricsNetworkView: React.FC = () => {
  const [bricsData, setBricsData] = useState<any>(null);

  useEffect(() => {
    api.getBricsNetwork().then(setBricsData).catch(console.error);
  }, []);

  const nodes = bricsData?.nodes || [];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-black text-white flex items-center">
                <Globe className="w-5 h-5 text-cyan-400 mr-2" />
                BRICS Collaborative Healthcare AI Intelligence Grid
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
                Multi-Nation Federated Alliance
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Cross-border epidemiological intelligence and cold-chain resilience modeling with strict national sovereign data boundary preservation
            </p>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs">
            <span className="text-slate-400 block text-[10px]">Global Consensus Accuracy</span>
            <span className="text-base font-black text-emerald-400 font-mono">
              {bricsData?.globalConsensusAccuracy || 94.2}%
            </span>
          </div>
        </div>
      </div>

      {/* Sovereign Data Boundary Guarantee */}
      <div className="bg-slate-950 border border-emerald-800/60 rounded-xl p-4 flex items-center space-x-3 text-xs">
        <Lock className="w-5 h-5 text-emerald-400 shrink-0" />
        <div>
          <strong className="text-white block">International Sovereign Data Isolation Agreement</strong>
          <span className="text-slate-300">
            No patient identifiable health data crosses international borders. Only cryptographically verified gradient updates with local differential privacy noise are exchanged via the BRICS secure coordinator.
          </span>
        </div>
      </div>

      {/* Participating Sovereign Member Nodes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {nodes.map((node: any, idx: number) => (
          <div
            key={idx}
            className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">{node.flag}</span>
                  <div>
                    <h3 className="font-bold text-white text-sm">{node.country}</h3>
                    <span className="text-[10px] text-slate-500 font-mono">{node.code}</span>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                  {node.status}
                </span>
              </div>

              <div className="space-y-2 text-xs mb-4">
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">
                    Surveillance Specialization
                  </span>
                  <span className="font-semibold text-cyan-300">{node.focusArea}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 bg-slate-950 p-2.5 rounded border border-slate-800">
                  <div>
                    <span className="text-slate-500 text-[10px] block">Model Version</span>
                    <span className="font-mono text-slate-200 font-bold">{node.modelVersion}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">Local Accuracy</span>
                    <span className="font-mono text-emerald-400 font-bold">
                      {(node.accuracy * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
              <span>Connected PHC Nodes: <strong className="text-white">{node.participatingPHCs}</strong></span>
              <span className="text-emerald-400 font-medium">Synced</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
