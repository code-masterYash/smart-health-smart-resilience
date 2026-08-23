import React, { useState, useEffect } from 'react';
import { FederatedRoundMetric } from '../types';
import { api } from '../services/api';
import {
  Shield,
  Lock,
  Cpu,
  Radio,
  Sparkles,
  Play,
  CheckCircle2,
  Activity,
  Layers,
  Database,
  ArrowRight,
  TrendingUp,
  Server
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';

export const FederatedLearningView: React.FC = () => {
  const [rounds, setRounds] = useState<FederatedRoundMetric[]>([]);
  const [nodes, setNodes] = useState<any[]>([]);
  const [latestMetric, setLatestMetric] = useState<FederatedRoundMetric | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchFederatedState = async () => {
    try {
      const data = await api.getFederatedState();
      setRounds(data.rounds);
      setNodes(data.nodes);
      setLatestMetric(data.latestMetrics);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFederatedState();
  }, []);

  const handleTriggerRound = async () => {
    setIsLoading(true);
    try {
      const res = await api.triggerFederatedRound();
      setLatestMetric(res.round);
      setRounds(res.allRounds);
      setNodes(res.nodes);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const chartData = rounds.map((r) => ({
    round: `R-${r.roundNumber}`,
    accuracy: Math.round(r.globalModelAccuracy * 100),
    loss: Number(r.lossValue.toFixed(3)),
    epsilon: Number(r.differentialPrivacyEpsilon.toFixed(2)),
  }));

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-black text-white flex items-center">
                <Shield className="w-5 h-5 text-cyan-400 mr-2" />
                Privacy-Preserving Federated Edge Learning Architecture
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
                Decentralized FedAvg Protocol
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Trains cross-facility demand & anomaly models directly on rural PHC edge servers. Raw patient medical records never leave facility boundaries.
            </p>
          </div>

          <button
            onClick={handleTriggerRound}
            disabled={isLoading}
            className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg text-xs font-bold flex items-center space-x-2 shadow-lg shadow-emerald-950/40 cursor-pointer transition-all disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{isLoading ? 'Aggregating Gradients...' : `Run Federated Round ${rounds.length + 1}`}</span>
          </button>
        </div>
      </div>

      {/* Privacy Guarantee Banner */}
      <div className="bg-slate-950 border border-emerald-800/60 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-700 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white flex items-center">
              Zero Raw Data Egress Enforced
              <span className="ml-2 px-1.5 py-0.2 bg-emerald-900 text-emerald-200 rounded text-[10px] font-bold">
                HIPAA / DISHA Compliant
              </span>
            </h4>
            <p className="text-xs text-slate-400">
              Edge nodes compute local gradients (ΔW). Differential Privacy noise (ε={latestMetric?.differentialPrivacyEpsilon.toFixed(2) || '1.25'}) is added before encrypted parameter transmission.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4 text-xs font-mono">
          <div>
            <span className="text-slate-500 text-[10px] block">Raw Patient Data Sent</span>
            <span className="text-emerald-400 font-bold text-sm">0 Bytes</span>
          </div>
          <div>
            <span className="text-slate-500 text-[10px] block">Privacy Budget Spent (ε)</span>
            <span className="text-cyan-400 font-bold text-sm">
              {latestMetric?.differentialPrivacyEpsilon.toFixed(2) || '1.25'} / 3.0
            </span>
          </div>
        </div>
      </div>

      {/* Architectural Flow Diagram */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-4 flex items-center">
          <Layers className="w-4 h-4 text-cyan-400 mr-1.5" />
          Federated Learning Lifecycle & Edge Aggregation Flow
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
          {/* Step 1 */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 relative">
            <div className="flex items-center justify-between text-cyan-400 font-bold mb-1">
              <span>1. Edge Nodes</span>
              <Cpu className="w-4 h-4" />
            </div>
            <p className="text-slate-300 text-[11px] leading-tight">
              18 PHC edge micro-servers store local clinical encounters locally.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 relative">
            <div className="flex items-center justify-between text-cyan-400 font-bold mb-1">
              <span>2. Local SGD</span>
              <Activity className="w-4 h-4" />
            </div>
            <p className="text-slate-300 text-[11px] leading-tight">
              Model trains on local GPU/CPU; calculates loss & gradient deltas (ΔW).
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-slate-950 p-3 rounded-lg border border-emerald-800/80 relative">
            <div className="flex items-center justify-between text-emerald-400 font-bold mb-1">
              <span>3. DP Noise</span>
              <Lock className="w-4 h-4" />
            </div>
            <p className="text-slate-300 text-[11px] leading-tight">
              Gaussian noise added to gradient tensor to prevent membership inference.
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 relative">
            <div className="flex items-center justify-between text-cyan-400 font-bold mb-1">
              <span>4. Secure FedAvg</span>
              <Server className="w-4 h-4" />
            </div>
            <p className="text-slate-300 text-[11px] leading-tight">
              Central secure coordinator averages weights: W_global = Σ (n_k/n) * W_k.
            </p>
          </div>

          {/* Step 5 */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 relative">
            <div className="flex items-center justify-between text-cyan-400 font-bold mb-1">
              <span>5. Broadcast</span>
              <Radio className="w-4 h-4" />
            </div>
            <p className="text-slate-300 text-[11px] leading-tight">
              Updated global model (v{rounds.length}) synchronized back to edge devices.
            </p>
          </div>
        </div>
      </div>

      {/* Model Convergence Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Global Accuracy & Loss Curves */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center">
            <TrendingUp className="w-4 h-4 text-emerald-400 mr-1.5" />
            Federated Global Model Accuracy Across Rounds (%)
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="round" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} domain={[70, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                <Line type="monotone" dataKey="accuracy" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} name="Accuracy %" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Participating Nodes Status Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center">
              <Cpu className="w-4 h-4 text-cyan-400 mr-1.5" />
              Edge Node Synchronization Status ({nodes.length} Connected)
            </h3>
            <span className="text-xs text-emerald-400 font-bold">100% Online</span>
          </div>

          <div className="space-y-2 overflow-y-auto max-h-56">
            {nodes.slice(0, 7).map((node, idx) => (
              <div
                key={node.nodeId || idx}
                className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-white">{node.phcName}</div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    Node: {node.nodeId} • Batch Size: 64 • Epochs: 5
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-emerald-400 font-bold font-mono text-xs">
                    {(node.localAccuracy * 100).toFixed(1)}% Acc
                  </span>
                  <span className="block text-[10px] text-slate-400">
                    Grads: {node.gradientsTransferredKb} KB
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
