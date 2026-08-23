import React from 'react';
import {
  PHCNode,
  NationalOverviewSummary,
  AlertItem,
  RedistributionRecommendation,
  OutbreakAnomaly,
  RiskLevel
} from '../types';
import { InteractiveMap } from './InteractiveMap';
import {
  Activity,
  Shield,
  Flame,
  RotateCcw,
  Bed,
  Users,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  Clock,
  Radio,
  PackageCheck
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  Legend
} from 'recharts';

interface CommandCenterViewProps {
  overview: NationalOverviewSummary | null;
  phcs: PHCNode[];
  alerts: AlertItem[];
  redistributions: RedistributionRecommendation[];
  anomalies: OutbreakAnomaly[];
  onSelectPhc: (id: string) => void;
  onNavigateTab: (tab: string) => void;
  onRecalculateOptimization: () => void;
  onTriggerDemo: () => void;
}

export const CommandCenterView: React.FC<CommandCenterViewProps> = ({
  overview,
  phcs,
  alerts,
  redistributions,
  anomalies,
  onSelectPhc,
  onNavigateTab,
  onRecalculateOptimization,
  onTriggerDemo,
}) => {
  const criticalPhcs = phcs.filter((p) => p.status === 'CRITICAL');
  const warningPhcs = phcs.filter((p) => p.status === 'WARNING' || p.status === 'HIGH');
  const healthyPhcs = phcs.filter((p) => p.status === 'HEALTHY');

  // Chart data for PHC Health Status Breakdown
  const statusPieData = [
    { name: 'Healthy', value: healthyPhcs.length, color: '#10b981' },
    { name: 'Warning/Elevated', value: warningPhcs.length, color: '#f59e0b' },
    { name: 'Critical Strained', value: criticalPhcs.length, color: '#f43f5e' },
  ];

  // District-level aggregate data for comparative chart
  const districtMap: Record<string, { district: string; avgScore: number; count: number; totalPatients: number }> = {};
  phcs.forEach((p) => {
    if (!districtMap[p.district]) {
      districtMap[p.district] = { district: p.district, avgScore: 0, count: 0, totalPatients: 0 };
    }
    districtMap[p.district].avgScore += p.healthScore.overall;
    districtMap[p.district].count += 1;
    districtMap[p.district].totalPatients += p.dailyPatientFootfall;
  });

  const districtChartData = Object.values(districtMap).map((d) => ({
    district: d.district.replace(' / ', '\n'),
    readinessScore: Math.round(d.avgScore / d.count),
    patientFootfall: d.totalPatients,
  }));

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 bg-emerald-950/60 border-emerald-800';
    if (score >= 65) return 'text-yellow-400 bg-yellow-950/60 border-yellow-800';
    if (score >= 50) return 'text-orange-400 bg-orange-950/60 border-orange-800';
    return 'text-rose-400 bg-rose-950/60 border-rose-800';
  };

  return (
    <div className="space-y-6 pb-12">
      {/* High-Level Executive Status Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* National Readiness Score */}
        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl shadow relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Grid Readiness Score</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-cyan-300">
              {overview?.nationalReadinessScore || 78}
            </span>
            <span className="text-xs text-slate-400">/100</span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full rounded-full"
              style={{ width: `${overview?.nationalReadinessScore || 78}%` }}
            ></div>
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">Weighted 18 Edge Nodes</span>
        </div>

        {/* PHCs Status Count */}
        <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl shadow">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Primary Health Nodes</span>
            <Shield className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-2xl font-black text-white">{phcs.length}</span>
            <span className="text-xs font-semibold text-rose-400">
              ({criticalPhcs.length} Critical)
            </span>
          </div>
          <div className="flex items-center space-x-2 mt-2 text-[10px] text-slate-400">
            <span className="text-emerald-400 font-bold">{healthyPhcs.length} 🟢</span>
            <span className="text-yellow-400 font-bold">{warningPhcs.length} 🟡</span>
            <span className="text-rose-400 font-bold">{criticalPhcs.length} 🔴</span>
          </div>
        </div>

        {/* Stockout Early Warnings */}
        <div
          className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl shadow cursor-pointer hover:border-rose-700/50 transition-colors"
          onClick={() => onNavigateTab('stock-out')}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Stock-Out Risk Lines</span>
            <Flame className="w-4 h-4 text-rose-500 animate-pulse" />
          </div>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-2xl font-black text-rose-400">
              {overview?.medicineStockoutRisksCount || 8}
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 font-bold border border-rose-800">
              &lt;72h
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 truncate">
            {overview?.predictedCriticalStockoutsIn72Hours || 2} facing immediate zero-buffer
          </p>
        </div>

        {/* Average Bed Occupancy */}
        <div
          className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl shadow cursor-pointer hover:border-cyan-700/50 transition-colors"
          onClick={() => onNavigateTab('bed-capacity')}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Avg Bed Occupancy</span>
            <Bed className="w-4 h-4 text-blue-400" />
          </div>
          <div className="flex items-baseline space-x-1">
            <span className="text-2xl font-black text-blue-300">
              {overview?.avgBedOccupancyPercent || 72}%
            </span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                (overview?.avgBedOccupancyPercent || 72) > 85 ? 'bg-rose-500' : 'bg-blue-500'
              }`}
              style={{ width: `${overview?.avgBedOccupancyPercent || 72}%` }}
            ></div>
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">ICU capacity: 82% saturated</span>
        </div>

        {/* Staff Attendance */}
        <div
          className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl shadow cursor-pointer hover:border-emerald-700/50 transition-colors"
          onClick={() => onNavigateTab('staff-intelligence')}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Staff Attendance</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline space-x-1">
            <span className="text-2xl font-black text-emerald-300">
              {overview?.avgStaffAttendancePercent || 86}%
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 truncate">
            1 peak-hour deficit in coastal zone
          </p>
        </div>

        {/* Active AI Redistribution Plans */}
        <div
          className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl shadow cursor-pointer hover:border-cyan-500/50 transition-colors"
          onClick={() => onNavigateTab('redistribution')}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>AI Redistribution Plans</span>
            <RotateCcw className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-2xl font-black text-cyan-300">
              {redistributions.filter((r) => r.status === 'RECOMMENDED').length}
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 font-bold border border-cyan-800">
              Ready
            </span>
          </div>
          <p className="text-[10px] text-cyan-400 hover:underline mt-2 flex items-center">
            Review and Authorize <ArrowRight className="w-3 h-3 ml-0.5" />
          </p>
        </div>
      </div>

      {/* Main Geographic Map & Operations Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Geographic Leaflet Map */}
        <div className="lg:col-span-8">
          <InteractiveMap
            phcs={phcs}
            onSelectPhc={onSelectPhc}
          />
        </div>

        {/* Right Operations & Quick Intervention Column */}
        <div className="lg:col-span-4 space-y-4">
          {/* Urgent Emergency Alert Card */}
          <div className="bg-slate-900 border border-rose-800/80 rounded-xl p-4 shadow-xl bg-gradient-to-b from-rose-950/30 to-slate-900">
            <div className="flex items-center justify-between border-b border-rose-900/50 pb-2 mb-3">
              <div className="flex items-center space-x-2">
                <Flame className="w-4 h-4 text-rose-400 animate-pulse" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-300">
                  Active Priority Alert
                </h3>
              </div>
              <span className="px-2 py-0.5 text-[10px] uppercase font-black bg-rose-600 text-white rounded">
                CRITICAL
              </span>
            </div>

            {alerts.filter((a) => a.severity === 'CRITICAL')[0] ? (
              (() => {
                const topAlert = alerts.filter((a) => a.severity === 'CRITICAL')[0];
                return (
                  <div>
                    <h4 className="text-sm font-bold text-slate-100">{topAlert.title}</h4>
                    <p className="text-xs text-slate-300 mt-1 mb-2 font-medium">
                      Location: <span className="text-white font-bold">{topAlert.phcName}</span> ({topAlert.district})
                    </p>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      {topAlert.description}
                    </p>
                    <div className="bg-slate-950/80 border border-slate-800 rounded p-2 text-xs text-cyan-300 mb-3">
                      <strong>AI Action:</strong> {topAlert.recommendedAction}
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onSelectPhc(topAlert.phcId)}
                        className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-semibold flex items-center justify-center space-x-1 cursor-pointer transition-colors"
                      >
                        <Shield className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Inspect PHC</span>
                      </button>
                      <button
                        onClick={() => onNavigateTab('redistribution')}
                        className="flex-1 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded text-xs font-semibold flex items-center justify-center space-x-1 cursor-pointer transition-colors shadow"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Redistribute</span>
                      </button>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="text-center py-6 text-xs text-slate-400">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto mb-1" />
                No active critical emergency alerts.
              </div>
            )}
          </div>

          {/* Quick Action Matrix */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400 mr-1.5" />
              National Operations Quick Actions
            </h3>
            <div className="space-y-2 text-xs">
              <button
                onClick={onRecalculateOptimization}
                className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg flex items-center justify-between cursor-pointer border border-slate-700 transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <RotateCcw className="w-4 h-4 text-cyan-400" />
                  <span>Recalculate Resource Redistribution</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <button
                onClick={() => onNavigateTab('emergency-simulator')}
                className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg flex items-center justify-between cursor-pointer border border-slate-700 transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>Launch Emergency What-If Simulator</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <button
                onClick={() => onNavigateTab('federated-learning')}
                className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg flex items-center justify-between cursor-pointer border border-slate-700 transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span>Execute Federated Edge Training Round</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Critical & Vulnerable Nodes Priority Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center">
              <Shield className="w-4 h-4 text-cyan-400 mr-2" />
              Primary Health Centres - Health Score & Vulnerability Index
            </h3>
            <p className="text-xs text-slate-400">
              Live continuous telemetry from edge PHC nodes across Andhra Pradesh and national corridors
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onNavigateTab('digital-twins')}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded border border-slate-700 flex items-center space-x-1"
            >
              <span>View All {phcs.length} Digital Twins</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/60 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-2.5 px-3">PHC Name & Code</th>
                <th className="py-2.5 px-3">District</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-center">Health Score</th>
                <th className="py-2.5 px-3 text-center">Daily Footfall</th>
                <th className="py-2.5 px-3 text-center">Bed Occupancy</th>
                <th className="py-2.5 px-3 text-center">Staff Attendance</th>
                <th className="py-2.5 px-3 text-center">Shortage Risks</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {phcs.map((phc) => {
                const criticalMeds = phc.medicines.filter((m) => m.stockoutRisk === 'CRITICAL').length;
                const highRiskMeds = phc.medicines.filter((m) => m.stockoutRisk === 'HIGH').length;

                return (
                  <tr
                    key={phc.id}
                    className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                    onClick={() => onSelectPhc(phc.id)}
                  >
                    <td className="py-3 px-3">
                      <div className="font-bold text-white">{phc.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{phc.code}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-300">{phc.district}</td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                          phc.status === 'CRITICAL'
                            ? 'bg-rose-950 text-rose-300 border-rose-700'
                            : phc.status === 'HIGH'
                            ? 'bg-orange-950 text-orange-300 border-orange-700'
                            : phc.status === 'WARNING'
                            ? 'bg-yellow-950 text-yellow-300 border-yellow-700'
                            : 'bg-emerald-950 text-emerald-300 border-emerald-700'
                        }`}
                      >
                        {phc.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-md text-xs font-black border ${getHealthScoreColor(
                          phc.healthScore.overall
                        )}`}
                      >
                        {phc.healthScore.overall} / 100
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <div className="font-semibold text-slate-200">{phc.dailyPatientFootfall} / day</div>
                      <div
                        className={`text-[10px] font-medium ${
                          phc.footfallGrowthRate > 20
                            ? 'text-rose-400'
                            : phc.footfallGrowthRate > 0
                            ? 'text-yellow-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {phc.footfallGrowthRate > 0 ? `+${phc.footfallGrowthRate}%` : `${phc.footfallGrowthRate}%`}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <div className="font-semibold text-slate-200">
                        {phc.beds.overallOccupancyPercent}%
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {phc.beds.occupiedGeneralBeds + phc.beds.occupiedIcuBeds} /{' '}
                        {phc.beds.totalGeneralBeds + phc.beds.totalIcuBeds} Beds
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <div className="font-semibold text-slate-200">
                        {phc.staff.presentStaff} / {phc.staff.totalStaff}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {phc.staff.overallAttendancePercent}% Present
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      {criticalMeds > 0 ? (
                        <span className="text-rose-400 font-bold text-xs">
                          {criticalMeds} Critical Line{criticalMeds > 1 ? 's' : ''}
                        </span>
                      ) : highRiskMeds > 0 ? (
                        <span className="text-yellow-400 font-semibold text-xs">
                          {highRiskMeds} High-Risk
                        </span>
                      ) : (
                        <span className="text-emerald-400 font-medium text-xs">Buffers Optimal</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectPhc(phc.id);
                        }}
                        className="px-2.5 py-1 bg-cyan-600/30 hover:bg-cyan-600 text-cyan-300 hover:text-white rounded border border-cyan-500/40 text-[11px] font-semibold transition-colors"
                      >
                        Digital Twin →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Analytical Charts: District Health Scores & Outbreak Anomalies */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* District Readiness Comparison Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center">
            <Activity className="w-4 h-4 text-cyan-400 mr-1.5" />
            District-Level Health Readiness Scores (0-100)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districtChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="district" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="readinessScore" fill="#06b6d4" radius={[4, 4, 0, 0]} name="Readiness Score (0-100)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Active Outbreak Anomalies & Vector Signals */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center">
              <Flame className="w-4 h-4 text-rose-500 mr-1.5" />
              Active Epidemiological Outbreak Signals ({anomalies.length})
            </h3>
            <button
              onClick={() => onNavigateTab('anomaly-detection')}
              className="text-xs text-cyan-400 hover:underline"
            >
              Detailed Anomaly Engine →
            </button>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-64">
            {anomalies.map((anom) => (
              <div
                key={anom.id}
                className="bg-slate-950 border border-slate-800 rounded-lg p-3 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-xs text-white">
                    {anom.diseaseCategory} @ {anom.phcName}
                  </span>
                  <span className="px-1.5 py-0.5 bg-rose-950 text-rose-300 border border-rose-800 rounded text-[10px] font-bold">
                    +{Math.round((anom.surgeFactor - 1) * 100)}% Surge
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mb-2">
                  Observed: <strong className="text-rose-400">{anom.currentCasesPerDay}/day</strong> vs baseline {anom.baselineCasesPerDay}/day (Confidence: {anom.confidenceScore}%)
                </div>
                <p className="text-[11px] text-slate-300 line-clamp-2">
                  {anom.recommendedInvestigation}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
