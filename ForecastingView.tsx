import React, { useState } from 'react';
import { PHCNode, MedicineItem, RiskLevel } from '../types';
import {
  Activity,
  Calendar,
  Sparkles,
  Search,
  Filter,
  Flame,
  AlertTriangle,
  RotateCcw,
  TrendingUp,
  ShieldAlert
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

interface ForecastingViewProps {
  phcs: PHCNode[];
  onSelectPhc: (id: string) => void;
  onQuickRedistribute: (phcId: string, medicineId: string) => void;
}

export const ForecastingView: React.FC<ForecastingViewProps> = ({
  phcs,
  onSelectPhc,
  onQuickRedistribute,
}) => {
  const [selectedHorizon, setSelectedHorizon] = useState<7 | 14 | 30 | 90>(14);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const districts = Array.from(new Set(phcs.map((p) => p.district)));
  const allCategories = Array.from(
    new Set(phcs.flatMap((p) => p.medicines.map((m) => m.category)))
  );

  // Flatten all medicines across all PHCs
  const allMedicineRows = phcs.flatMap((p) =>
    p.medicines.map((m) => {
      let predictedDemand = m.predicted14DayDemand;
      if (selectedHorizon === 7) {
        predictedDemand = Math.round(m.dailyConsumptionVelocity * 7 * (1 + p.footfallGrowthRate * 0.004));
      } else if (selectedHorizon === 30) {
        predictedDemand = m.predicted30DayDemand;
      } else if (selectedHorizon === 90) {
        predictedDemand = m.predicted90DayDemand;
      }

      const deficit = Math.max(0, predictedDemand - m.currentStock);
      const isDeficit = deficit > 0;

      return {
        phcId: p.id,
        phcName: p.name,
        district: p.district,
        phcStatus: p.status,
        ...m,
        activeHorizonDemand: predictedDemand,
        activeHorizonDeficit: deficit,
        isDeficit,
      };
    })
  );

  const filteredRows = allMedicineRows.filter((r) => {
    const matchesDistrict = selectedDistrict === 'ALL' || r.district === selectedDistrict;
    const matchesCategory = selectedCategory === 'ALL' || r.category === selectedCategory;
    const matchesSearch =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.phcName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDistrict && matchesCategory && matchesSearch;
  });

  // Aggregated Category Stock vs Demand Chart
  const categoryAggMap: Record<string, { category: string; currentStock: number; predictedDemand: number }> = {};
  filteredRows.forEach((r) => {
    if (!categoryAggMap[r.category]) {
      categoryAggMap[r.category] = { category: r.category, currentStock: 0, predictedDemand: 0 };
    }
    categoryAggMap[r.category].currentStock += r.currentStock;
    categoryAggMap[r.category].predictedDemand += r.activeHorizonDemand;
  });
  const categoryChartData = Object.values(categoryAggMap).slice(0, 7);

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Horizon Selector */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-black text-white flex items-center">
                <Activity className="w-5 h-5 text-cyan-400 mr-2" />
                AI Medicine Demand Forecasting Engine
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
                Multi-Horizon Neural Projection
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Grounded on historical consumption velocity, patient footfall momentum, disease surges, seasonal rainfall, and local festival calendars
            </p>
          </div>

          {/* Time Horizon Toggles */}
          <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs font-bold">
            {[7, 14, 30, 90].map((days) => (
              <button
                key={days}
                onClick={() => setSelectedHorizon(days as any)}
                className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                  selectedHorizon === days
                    ? 'bg-cyan-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {days} Days Horizon
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Aggregate Category Comparison Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center">
          <TrendingUp className="w-4 h-4 text-cyan-400 mr-1.5" />
          Aggregate Inventory vs Predicted {selectedHorizon}-Day Demand by Category
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="category" stroke="#94a3b8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={10} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Bar dataKey="currentStock" fill="#10b981" name="Current Stock (Units)" radius={[3, 3, 0, 0]} />
              <Bar dataKey="predictedDemand" fill="#f43f5e" name={`Predicted ${selectedHorizon}d Demand`} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search medicine or PHC..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-950 border border-slate-700 text-slate-200 pl-8 pr-3 py-1.5 rounded-lg text-xs focus:outline-none w-52"
            />
          </div>

          {/* District Selector */}
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
          >
            <option value="ALL">All Districts ({districts.length})</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          {/* Category Selector */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
          >
            <option value="ALL">All Categories ({allCategories.length})</option>
            {allCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="text-slate-400 text-xs font-semibold">
          Showing <strong className="text-white">{filteredRows.length}</strong> Forecast Lines
        </div>
      </div>

      {/* Forecast Data Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/60 uppercase tracking-wider text-[11px]">
                <th className="py-2.5 px-3">Medicine Line</th>
                <th className="py-2.5 px-3">Primary Health Centre</th>
                <th className="py-2.5 px-3 text-right">Current Stock</th>
                <th className="py-2.5 px-3 text-right">Predicted {selectedHorizon}d Demand</th>
                <th className="py-2.5 px-3 text-center">Safety Buffer</th>
                <th className="py-2.5 px-3 text-center">Runway</th>
                <th className="py-2.5 px-3 text-center">Risk Tier</th>
                <th className="py-2.5 px-3 text-center">Confidence</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredRows.slice(0, 30).map((row) => (
                <tr key={`${row.phcId}-${row.id}`} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-3">
                    <div className="font-bold text-white">{row.name}</div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      {row.category} • Batch: {row.batchNumber}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <div
                      className="font-semibold text-slate-200 hover:text-cyan-300 cursor-pointer"
                      onClick={() => onSelectPhc(row.phcId)}
                    >
                      {row.phcName}
                    </div>
                    <div className="text-[10px] text-slate-500">{row.district}</div>
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-slate-200 font-mono">
                    {row.currentStock.toLocaleString()} {row.unit}
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-cyan-300 font-mono">
                    {row.activeHorizonDemand.toLocaleString()} {row.unit}
                    {row.isDeficit && (
                      <span className="block text-[10px] text-rose-400 font-bold">
                        Deficit: -{row.activeHorizonDeficit.toLocaleString()}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center text-slate-400 font-mono">
                    {row.safetyStockThreshold.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span
                      className={`font-black px-2 py-0.5 rounded text-xs ${
                        row.daysRemaining <= 3
                          ? 'bg-rose-950 text-rose-300 border border-rose-800'
                          : row.daysRemaining <= 7
                          ? 'bg-orange-950 text-orange-300 border border-orange-800'
                          : 'text-emerald-400'
                      }`}
                    >
                      {row.daysRemaining} days
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                        row.stockoutRisk === 'CRITICAL'
                          ? 'bg-rose-950 text-rose-300 border-rose-700'
                          : row.stockoutRisk === 'HIGH'
                          ? 'bg-orange-950 text-orange-300 border-orange-700'
                          : row.stockoutRisk === 'WARNING'
                          ? 'bg-yellow-950 text-yellow-300 border-yellow-700'
                          : 'bg-emerald-950 text-emerald-300 border-emerald-700'
                      }`}
                    >
                      {row.stockoutRisk}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="text-xs font-bold text-cyan-300">{row.confidenceScore}%</span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    {row.stockoutRisk === 'CRITICAL' || row.stockoutRisk === 'HIGH' ? (
                      <button
                        onClick={() => onQuickRedistribute(row.phcId, row.id)}
                        className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded text-[10px] font-bold shadow transition-colors inline-flex items-center space-x-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Redistribute</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => onSelectPhc(row.phcId)}
                        className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] font-medium transition-colors"
                      >
                        Inspect
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
