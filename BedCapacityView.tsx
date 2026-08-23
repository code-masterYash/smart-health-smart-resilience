import React from 'react';
import { PHCNode } from '../types';
import {
  Bed,
  Activity,
  AlertTriangle,
  TrendingUp,
  Shield,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';

interface BedCapacityProps {
  phcs: PHCNode[];
  onSelectPhc: (id: string) => void;
}

export const BedCapacityView: React.FC<BedCapacityProps> = ({ phcs, onSelectPhc }) => {
  const chartData = phcs.map((p) => ({
    name: p.name.replace('PHC ', ''),
    occupied: p.beds.occupiedGeneralBeds + p.beds.occupiedIcuBeds,
    total: p.beds.totalGeneralBeds + p.beds.totalIcuBeds,
    occupancyPercent: p.beds.overallOccupancyPercent,
    predicted48h: p.beds.predicted48HourOccupancyPercent,
  }));

  const saturatedPhcs = phcs.filter((p) => p.beds.overallOccupancyPercent >= 80);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-black text-white flex items-center">
                <Bed className="w-5 h-5 text-blue-400 mr-2" />
                Inpatient Bed, ICU & Oxygen Capacity Forecasting
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-blue-950 text-blue-300 border border-blue-800">
                48-Hour Inpatient Surge Model
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Monitors inpatient ward bed turnover, ICU ventilator saturation, and pediatric admissions to avoid acute admission denials
            </p>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs">
            <span className="text-slate-400 block text-[10px]">High Saturation Facilities (&gt;80%)</span>
            <span className="text-base font-black text-rose-400 font-mono">
              {saturatedPhcs.length} Nodes Saturated
            </span>
          </div>
        </div>
      </div>

      {/* Network Bed Occupancy Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center">
          <Activity className="w-4 h-4 text-cyan-400 mr-1.5" />
          Current vs Predicted 48-Hour Inpatient Bed Occupancy (%)
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} interval={0} angle={-25} textAnchor="end" />
              <YAxis stroke="#94a3b8" fontSize={10} domain={[0, 100]} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Bar dataKey="occupancyPercent" fill="#3b82f6" name="Current Occupancy %" radius={[3, 3, 0, 0]} />
              <Bar dataKey="predicted48h" fill="#f43f5e" name="Projected 48h Occupancy %" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bed Telemetry Grid across PHCs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {phcs.map((phc) => {
          const { beds } = phc;
          const isCritical = beds.overallOccupancyPercent >= 85;
          return (
            <div
              key={phc.id}
              className={`bg-slate-900 border rounded-xl p-4 shadow-xl flex flex-col justify-between ${
                isCritical ? 'border-rose-800/80 bg-rose-950/10' : 'border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
                  <div>
                    <h4 className="font-bold text-white text-sm">{phc.name}</h4>
                    <span className="text-[11px] text-slate-400">{phc.district}</span>
                  </div>
                  <div className="text-right">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-black ${
                        isCritical ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'text-slate-300'
                      }`}
                    >
                      {beds.overallOccupancyPercent}% Occupancy
                    </span>
                    <div className="text-[10px] text-rose-400 font-semibold mt-0.5">
                      48h Trend: {beds.predicted48HourOccupancyPercent}% ({beds.occupancyTrend})
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs mb-3">
                  <div>
                    <span className="text-slate-500 text-[10px] block">General</span>
                    <span className="font-bold text-white">
                      {beds.occupiedGeneralBeds}/{beds.totalGeneralBeds}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">ICU</span>
                    <span className="font-bold text-rose-400">
                      {beds.occupiedIcuBeds}/{beds.totalIcuBeds}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">Oxygen</span>
                    <span className="font-bold text-cyan-300">
                      {beds.occupiedOxygenBeds}/{beds.totalOxygenBeds}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">Pediatric</span>
                    <span className="font-bold text-emerald-300">
                      {beds.occupiedPediatricBeds}/{beds.totalPediatricBeds}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 flex justify-end">
                <button
                  onClick={() => onSelectPhc(phc.id)}
                  className="text-xs text-cyan-400 hover:underline flex items-center space-x-1 cursor-pointer"
                >
                  <span>Inspect Digital Twin</span>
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
