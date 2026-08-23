import React, { useState } from 'react';
import { PHCNode, MedicineItem, RedistributionRecommendation, AlertItem } from '../types';
import {
  Shield,
  Activity,
  Bed,
  Users,
  Flame,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Thermometer,
  CloudRain,
  Wind,
  Package,
  Wrench,
  ChevronDown,
  ArrowRight,
  TrendingUp,
  Info
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

interface DigitalTwinViewProps {
  phcs: PHCNode[];
  selectedPhcId: string;
  onSelectPhc: (id: string) => void;
  onNavigateTab: (tab: string) => void;
  onQuickRedistribute: (phcId: string, medicineId: string) => void;
}

export const DigitalTwinView: React.FC<DigitalTwinViewProps> = ({
  phcs,
  selectedPhcId,
  onSelectPhc,
  onNavigateTab,
  onQuickRedistribute,
}) => {
  const currentPhc = phcs.find((p) => p.id === selectedPhcId) || phcs[0];
  const [activeTab, setActiveTab] = useState<'inventory' | 'capacity' | 'staff' | 'equipment' | 'epidemiology'>('inventory');

  if (!currentPhc) {
    return <div className="p-8 text-center text-slate-400">No PHC selected.</div>;
  }

  const { healthScore, beds, staff, medicines, equipment, diseaseTrends, environmentalFactors } = currentPhc;

  // Radar chart data for 5 Score Dimensions
  const scoreRadarData = [
    { subject: 'Medicines', score: healthScore.medicineScore, fullMark: 100 },
    { subject: 'Bed Capacity', score: healthScore.bedsScore, fullMark: 100 },
    { subject: 'Staff Availability', score: healthScore.staffScore, fullMark: 100 },
    { subject: 'Demand Pressure', score: healthScore.demandPressureScore, fullMark: 100 },
    { subject: 'Emergency Readiness', score: healthScore.emergencyReadinessScore, fullMark: 100 },
  ];

  // Footfall 7-day trend chart
  const footfallChartData = currentPhc.footfallTrend.map((count, idx) => ({
    day: `Day -${7 - idx}`,
    footfall: count,
  }));

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CRITICAL':
        return 'bg-rose-950 text-rose-300 border-rose-700';
      case 'HIGH':
        return 'bg-orange-950 text-orange-300 border-orange-700';
      case 'WARNING':
        return 'bg-yellow-950 text-yellow-300 border-yellow-700';
      case 'HEALTHY':
      default:
        return 'bg-emerald-950 text-emerald-300 border-emerald-700';
    }
  };

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case 'CRITICAL':
        return 'bg-rose-900/60 text-rose-200 border-rose-600 font-black';
      case 'HIGH':
        return 'bg-orange-900/60 text-orange-200 border-orange-600 font-bold';
      case 'WARNING':
        return 'bg-yellow-900/60 text-yellow-200 border-yellow-600 font-semibold';
      default:
        return 'bg-emerald-900/40 text-emerald-300 border-emerald-700';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top PHC Selector & Identity Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="h-12 w-12 rounded-xl bg-cyan-600/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow">
              <Shield className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-black text-white">{currentPhc.name}</h2>
                <span className={`px-2 py-0.5 rounded text-xs font-bold border ${getStatusBadge(currentPhc.status)}`}>
                  {currentPhc.status} NODE
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1">
                <span>Code: <strong className="text-slate-200 font-mono">{currentPhc.code}</strong></span>
                <span>•</span>
                <span>District: <strong className="text-slate-200">{currentPhc.district}</strong></span>
                <span>•</span>
                <span>Pin: <strong className="text-slate-200">{currentPhc.pinCode}</strong></span>
                <span>•</span>
                <span>Coverage: <strong className="text-slate-200">{currentPhc.coveragePopulation.toLocaleString()} pop</strong></span>
                <span>•</span>
                <span>GPS: <strong className="text-slate-200 font-mono">{currentPhc.latitude.toFixed(4)}°N, {currentPhc.longitude.toFixed(4)}°E</strong></span>
              </div>
            </div>
          </div>

          {/* Quick Dropdown Node Switcher */}
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400">Switch Node:</span>
            <select
              value={currentPhc.id}
              onChange={(e) => onSelectPhc(e.target.value)}
              className="bg-slate-950 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none cursor-pointer"
            >
              {phcs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.status} - Score: {p.healthScore.overall})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* PHC HEALTH SCORE 0-100 Composite Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Composite Score Gauge */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center">
                <Activity className="w-4 h-4 text-cyan-400 mr-1.5" />
                PHC HEALTH SCORE
              </h3>
              <span className="text-[10px] text-slate-500 font-mono">Formula: W_Med+W_Bed+W_Staff+W_Dem</span>
            </div>

            <div className="flex items-baseline space-x-2 my-2">
              <span className="text-5xl font-black text-cyan-300">
                {healthScore.overall}
              </span>
              <span className="text-lg font-semibold text-slate-400">/ 100</span>
              <span className={`ml-auto px-2 py-0.5 rounded text-xs font-bold border ${getStatusBadge(currentPhc.status)}`}>
                {healthScore.overall >= 80 ? 'OPTIMAL' : healthScore.overall >= 60 ? 'MODERATE' : 'CRITICAL STRAIN'}
              </span>
            </div>

            {/* Score Dimensions Radar Chart */}
            <div className="h-44 w-full my-1">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={scoreRadarData} margin={{ top: 5, right: 15, bottom: 5, left: 15 }}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={9} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" fontSize={8} />
                  <Radar name="Score" dataKey="score" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.4} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Sub-score progress pills */}
          <div className="space-y-1.5 text-xs pt-2 border-t border-slate-800">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Medicine Buffer (30% wt):</span>
              <span className="font-bold text-slate-200">{healthScore.medicineScore}/100</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Bed Headroom (25% wt):</span>
              <span className="font-bold text-slate-200">{healthScore.bedsScore}/100</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Staff Availability (20% wt):</span>
              <span className="font-bold text-slate-200">{healthScore.staffScore}/100</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Demand Pressure (15% wt):</span>
              <span className="font-bold text-slate-200">{healthScore.demandPressureScore}/100</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Emergency Readiness (10% wt):</span>
              <span className="font-bold text-slate-200">{healthScore.emergencyReadinessScore}/100</span>
            </div>
          </div>
        </div>

        {/* Explainable AI Clinical Explanation & Environmental Signals */}
        <div className="lg:col-span-8 space-y-4">
          {/* Plain Language Clinical & Mathematical Reasoning */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 mb-2 flex items-center">
              <Sparkles className="w-4 h-4 mr-1.5 text-cyan-300" />
              Explainable AI: Health Score & Risk Diagnosis
            </h3>
            <p className="text-xs text-slate-200 leading-relaxed bg-slate-950/80 p-3 rounded-lg border border-slate-800 font-medium">
              {healthScore.explanation}
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 text-xs">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block">Daily Patient Footfall</span>
                <span className="text-base font-bold text-white">{currentPhc.dailyPatientFootfall}</span>
                <span className={`text-[10px] block font-semibold ${currentPhc.footfallGrowthRate > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {currentPhc.footfallGrowthRate > 0 ? `+${currentPhc.footfallGrowthRate}% surge` : `${currentPhc.footfallGrowthRate}%`}
                </span>
              </div>

              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block">Bed Occupancy</span>
                <span className="text-base font-bold text-blue-300">{beds.overallOccupancyPercent}%</span>
                <span className="text-[10px] block text-slate-400">
                  {beds.occupiedGeneralBeds + beds.occupiedIcuBeds} / {beds.totalGeneralBeds + beds.totalIcuBeds} occupied
                </span>
              </div>

              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block">Staff on Duty</span>
                <span className="text-base font-bold text-emerald-300">{staff.presentStaff} / {staff.totalStaff}</span>
                <span className={`text-[10px] block font-semibold ${staff.peakHourDeficitDetected ? 'text-amber-400' : 'text-slate-400'}`}>
                  {staff.peakHourDeficitDetected ? `${staff.peakHourShortagePercent}% peak deficit` : 'Full shift coverage'}
                </span>
              </div>

              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block">Connected Warehouse</span>
                <span className="text-xs font-bold text-slate-200">{currentPhc.connectedWarehouseId}</span>
                <span className="text-[10px] block text-emerald-400">Arterial Road NH-16</span>
              </div>
            </div>
          </div>

          {/* Environmental & Vector Surveillance Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center">
              <CloudRain className="w-4 h-4 text-cyan-400 mr-1.5" />
              Micro-Environmental & Epidemiological Telemetry
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
              <div className="flex items-center space-x-2 bg-slate-950 p-2 rounded border border-slate-800">
                <Thermometer className="w-4 h-4 text-amber-400" />
                <div>
                  <span className="text-[10px] text-slate-500 block">Temperature</span>
                  <span className="font-bold text-slate-200">{environmentalFactors.temperatureC}°C</span>
                </div>
              </div>

              <div className="flex items-center space-x-2 bg-slate-950 p-2 rounded border border-slate-800">
                <CloudRain className="w-4 h-4 text-blue-400" />
                <div>
                  <span className="text-[10px] text-slate-500 block">Rainfall</span>
                  <span className="font-bold text-slate-200">{environmentalFactors.rainfallMm} mm</span>
                </div>
              </div>

              <div className="flex items-center space-x-2 bg-slate-950 p-2 rounded border border-slate-800">
                <Flame className="w-4 h-4 text-rose-400" />
                <div>
                  <span className="text-[10px] text-slate-500 block">Dengue Vector Risk</span>
                  <span className="font-bold text-rose-400">{environmentalFactors.dengueVectorRisk}</span>
                </div>
              </div>

              <div className="flex items-center space-x-2 bg-slate-950 p-2 rounded border border-slate-800">
                <Wind className="w-4 h-4 text-emerald-400" />
                <div>
                  <span className="text-[10px] text-slate-500 block">Air Quality Index</span>
                  <span className="font-bold text-slate-200">{environmentalFactors.airQualityIndex} AQI</span>
                </div>
              </div>

              <div className="flex items-center space-x-2 bg-slate-950 p-2 rounded border border-slate-800">
                <Activity className="w-4 h-4 text-cyan-400" />
                <div>
                  <span className="text-[10px] text-slate-500 block">Flood Vulnerability</span>
                  <span className="font-bold text-slate-200">{environmentalFactors.floodRiskIndex}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs inside Digital Twin */}
      <div className="flex space-x-2 border-b border-slate-800 pb-2 text-xs font-semibold">
        {[
          { id: 'inventory', label: 'Medicine Inventory & Velocity (14 Lines)', icon: Package },
          { id: 'capacity', label: 'Bed & ICU Capacity Telemetry', icon: Bed },
          { id: 'staff', label: 'Staff Attendance & Shift Intelligence', icon: Users },
          { id: 'equipment', label: 'Medical Equipment Status', icon: Wrench },
          { id: 'epidemiology', label: 'Disease Categories & Footfall', icon: Activity },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                isActive
                  ? 'bg-cyan-600 text-white shadow'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. Medicine Inventory Tab */}
      {activeTab === 'inventory' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center">
                <Package className="w-4 h-4 text-cyan-400 mr-2" />
                Real-Time Medicine Inventory, Velocity & AI Shortage Projections
              </h3>
              <p className="text-xs text-slate-400">
                Monitors live dispensing velocity vs safety stock buffers to predict exact stock-out dates
              </p>
            </div>
            <button
              onClick={() => onNavigateTab('forecasting')}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded border border-slate-700 text-xs font-semibold flex items-center space-x-1"
            >
              <span>Multi-Horizon AI Forecasting (7-90d) →</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/60 uppercase tracking-wider text-[11px]">
                  <th className="py-2.5 px-3">Medicine & Category</th>
                  <th className="py-2.5 px-3 text-right">Current Stock</th>
                  <th className="py-2.5 px-3 text-center">Daily Velocity</th>
                  <th className="py-2.5 px-3 text-center">Days Runway</th>
                  <th className="py-2.5 px-3 text-right">14-Day Demand</th>
                  <th className="py-2.5 px-3 text-center">Safety Buffer</th>
                  <th className="py-2.5 px-3 text-center">Risk Level</th>
                  <th className="py-2.5 px-3 text-center">Expiry (FEFO)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {medicines.map((med) => (
                  <tr key={med.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-3">
                      <div className="font-bold text-white">{med.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Batch: {med.batchNumber} • {med.category}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-200">
                      {med.currentStock.toLocaleString()} {med.unit}
                    </td>
                    <td className="py-3 px-3 text-center text-slate-300">
                      {med.dailyConsumptionVelocity} / day
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`font-black px-2 py-0.5 rounded text-xs ${
                          med.daysRemaining <= 3
                            ? 'bg-rose-950 text-rose-300 border border-rose-800'
                            : med.daysRemaining <= 7
                            ? 'bg-orange-950 text-orange-300 border border-orange-800'
                            : 'text-emerald-400'
                        }`}
                      >
                        {med.daysRemaining} days
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-300">
                      {med.predicted14DayDemand.toLocaleString()} {med.unit}
                    </td>
                    <td className="py-3 px-3 text-center text-slate-400 font-mono">
                      {med.safetyStockThreshold.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] border ${getRiskBadge(med.stockoutRisk)}`}>
                        {med.stockoutRisk}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <div className="text-slate-300 text-[11px] font-mono">{med.expiryDate}</div>
                      <div
                        className={`text-[10px] font-semibold ${
                          med.daysToExpiry <= 30 ? 'text-rose-400' : 'text-slate-500'
                        }`}
                      >
                        {med.daysToExpiry}d remaining
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {med.stockoutRisk === 'CRITICAL' || med.stockoutRisk === 'HIGH' ? (
                        <button
                          onClick={() => onQuickRedistribute(currentPhc.id, med.id)}
                          className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded text-[10px] font-bold shadow flex items-center space-x-1 ml-auto"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Request Transfer</span>
                        </button>
                      ) : (
                        <span className="text-[10px] text-emerald-400 font-medium">Sufficient</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. Bed & ICU Capacity Tab */}
      {activeTab === 'capacity' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center">
            <Bed className="w-4 h-4 text-blue-400 mr-2" />
            Hospital Bed & Inpatient Capacity Breakdown
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400 block mb-1">General Inpatient Beds</span>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold text-white">{beds.occupiedGeneralBeds}</span>
                <span className="text-xs text-slate-400">/ {beds.totalGeneralBeds} occupied</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-blue-500 h-full rounded-full"
                  style={{ width: `${(beds.occupiedGeneralBeds / beds.totalGeneralBeds) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400 block mb-1">Intensive Care (ICU) Beds</span>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold text-rose-400">{beds.occupiedIcuBeds}</span>
                <span className="text-xs text-slate-400">/ {beds.totalIcuBeds} occupied</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-rose-500 h-full rounded-full"
                  style={{ width: `${(beds.occupiedIcuBeds / beds.totalIcuBeds) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400 block mb-1">Oxygen-Supported Beds</span>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold text-cyan-300">{beds.occupiedOxygenBeds}</span>
                <span className="text-xs text-slate-400">/ {beds.totalOxygenBeds} occupied</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-cyan-500 h-full rounded-full"
                  style={{ width: `${(beds.occupiedOxygenBeds / beds.totalOxygenBeds) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400 block mb-1">Pediatric Beds</span>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold text-emerald-300">{beds.occupiedPediatricBeds}</span>
                <span className="text-xs text-slate-400">/ {beds.totalPediatricBeds} occupied</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full"
                  style={{ width: `${(beds.occupiedPediatricBeds / beds.totalPediatricBeds) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs">
            <h4 className="font-bold text-slate-200 mb-2 flex items-center">
              <TrendingUp className="w-4 h-4 text-cyan-400 mr-1.5" />
              AI 48-Hour Inpatient Bed Occupancy Projection
            </h4>
            <p className="text-slate-400 leading-relaxed">
              Current Occupancy: <strong className="text-white">{beds.overallOccupancyPercent}%</strong> • Projected 48-Hour Occupancy:{' '}
              <strong className="text-rose-400">{beds.predicted48HourOccupancyPercent}%</strong> (Trend: {beds.occupancyTrend}).
              Emergency overflow step-down ward activation recommended if occupancy crosses 92%.
            </p>
          </div>
        </div>
      )}

      {/* 3. Staff Attendance Tab */}
      {activeTab === 'staff' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center">
              <Users className="w-4 h-4 text-emerald-400 mr-2" />
              Medical Personnel Attendance, Shift Coverage & Fatigue Monitor
            </h3>
            {staff.peakHourDeficitDetected && (
              <span className="px-2.5 py-1 rounded bg-amber-950 text-amber-300 border border-amber-800 text-xs font-bold flex items-center">
                <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                Peak Hour Shortage ({staff.peakHourShortagePercent}%)
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/60 uppercase text-[11px]">
                  <th className="py-2.5 px-3">Designation / Role</th>
                  <th className="py-2.5 px-3 text-center">Sanctioned</th>
                  <th className="py-2.5 px-3 text-center">Present on Duty</th>
                  <th className="py-2.5 px-3 text-center">On Leave / Sick</th>
                  <th className="py-2.5 px-3 text-center">Shift Coverage</th>
                  <th className="py-2.5 px-3 text-center">Workload Index</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {staff.roles.map((r, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 font-semibold text-white">{r.roleName}</td>
                    <td className="py-2.5 px-3 text-center text-slate-400">{r.sanctioned}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-emerald-400">{r.present}</td>
                    <td className="py-2.5 px-3 text-center text-rose-400">{r.onLeave}</td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${r.shiftCoveragePercent < 70 ? 'bg-rose-950 text-rose-300' : 'bg-emerald-950 text-emerald-300'}`}>
                        {r.shiftCoveragePercent}%
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono">
                      <span className={`font-bold ${r.workloadIndex > 80 ? 'text-rose-400' : 'text-slate-300'}`}>
                        {r.workloadIndex} / 100
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {staff.recommendedAction && (
            <div className="bg-amber-950/40 border border-amber-800/60 p-3 rounded-lg text-xs text-amber-300 flex items-start space-x-2">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <div>
                <strong>Staff Reallocation Protocol:</strong> {staff.recommendedAction}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Equipment Status Tab */}
      {activeTab === 'equipment' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center">
            <Wrench className="w-4 h-4 text-cyan-400 mr-2" />
            Critical Biomedical Equipment & Cold-Chain Telemetry
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {equipment.map((eq) => (
              <div key={eq.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-white text-sm mb-1">{eq.name}</h4>
                  <div className="text-slate-400 text-xs">
                    Operational: <strong className="text-emerald-400">{eq.operationalUnits}</strong> / {eq.totalUnits} Units
                    {eq.underMaintenance > 0 && <span className="text-amber-400 ml-2">({eq.underMaintenance} under repair)</span>}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1 font-mono">
                    Last Calibrated Inspection: {eq.lastInspectionDate}
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded text-xs font-bold border ${
                    eq.status === 'OPERATIONAL'
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                      : 'bg-amber-950 text-amber-300 border-amber-800'
                  }`}
                >
                  {eq.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Epidemiology & Footfall Tab */}
      {activeTab === 'epidemiology' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Footfall Trend Chart */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center">
                <Activity className="w-4 h-4 text-cyan-400 mr-1.5" />
                7-Day Historical Patient Footfall
              </h4>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={footfallChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} />
                    <YAxis stroke="#94a3b8" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                    <Line type="monotone" dataKey="footfall" stroke="#06b6d4" strokeWidth={3} dot={{ r: 4 }} name="Daily Patients" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Disease Distribution */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center">
                <Flame className="w-4 h-4 text-rose-500 mr-1.5" />
                Disease-Category Case Inflow & Anomaly Alerts
              </h4>
              <div className="space-y-2 text-xs">
                {diseaseTrends.map((d, idx) => (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-lg border ${
                      d.isAnomaly ? 'bg-rose-950/40 border-rose-800' : 'bg-slate-950 border-slate-800'
                    } flex items-center justify-between`}
                  >
                    <div>
                      <span className="font-semibold text-white">{d.category}</span>
                      <div className="text-[11px] text-slate-400">
                        Today: <strong className="text-slate-200">{d.casesToday}</strong> • Prev 7d Avg: {d.casesLastWeekAvg}
                      </div>
                    </div>

                    <div className="text-right">
                      <span
                        className={`text-xs font-bold ${
                          d.growthPercentage > 50
                            ? 'text-rose-400'
                            : d.growthPercentage > 0
                            ? 'text-yellow-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {d.growthPercentage > 0 ? `+${d.growthPercentage}%` : `${d.growthPercentage}%`}
                      </span>
                      {d.isAnomaly && (
                        <span className="block text-[10px] text-rose-400 font-extrabold uppercase animate-pulse">
                          ANOMALY SPIKE
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
