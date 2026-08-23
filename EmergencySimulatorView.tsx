import React, { useState } from 'react';
import { SimulationScenarioRequest, SimulationResult } from '../types';
import { api } from '../services/api';
import {
  Sparkles,
  Flame,
  CloudRain,
  Sun,
  Activity,
  Wind,
  Truck,
  RotateCcw,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  TrendingUp,
  AlertTriangle,
  Play
} from 'lucide-react';

interface EmergencySimulatorProps {
  onApplyRedistribution: () => void;
}

export const EmergencySimulatorView: React.FC<EmergencySimulatorProps> = ({
  onApplyRedistribution,
}) => {
  const [scenarioType, setScenarioType] = useState<
    'DENGUE_OUTBREAK' | 'MONSOON_FLOODS' | 'HEATWAVE_SURGE' | 'PANDEMIC_WAVE' | 'SUPPLY_CHAIN_CUTOFF'
  >('DENGUE_OUTBREAK');
  const [district, setDistrict] = useState<string>('Visakhapatnam');
  const [surgePercentage, setSurgePercentage] = useState<number>(40);
  const [durationDays, setDurationDays] = useState<number>(14);
  const [staffAbsenteeismPercent, setStaffAbsenteeismPercent] = useState<number>(15);
  const [logisticsDelayHours, setLogisticsDelayHours] = useState<number>(24);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<SimulationResult | null>(null);

  const handleRunSimulation = async () => {
    setIsLoading(true);
    try {
      const res = await api.runSimulation({
        scenarioType: scenarioType as any,
        targetDistrict: district,
        surgePercentage,
        durationDays,
        staffAbsencePercentage: staffAbsenteeismPercent,
        logisticsDelayHours,
      });
      setResult(res);
    } catch (err) {
      console.error('Simulation failed', err);
    } finally {
      setIsLoading(false);
    }
  };

  const presetScenarios = [
    {
      type: 'DENGUE_OUTBREAK',
      title: 'Monsoon Dengue Spike',
      icon: Flame,
      defaultSurge: 45,
      defaultDays: 14,
      desc: 'Vector breeding surge after rains; acute demand for IV Fluids, Paracetamol, Hematology analyzers.',
    },
    {
      type: 'MONSOON_FLOODS',
      title: 'Coastal Floods & Waterborne',
      icon: CloudRain,
      defaultSurge: 60,
      defaultDays: 10,
      desc: 'Inundation of low-lying mandals; high ORS, Doxycycline & emergency water purification demand.',
    },
    {
      type: 'HEATWAVE_SURGE',
      title: 'Summer Heatwave Emergency',
      icon: Sun,
      defaultSurge: 35,
      defaultDays: 7,
      desc: 'Ambient 44°C temperatures; acute dehydration, heatstroke admissions, cold-room battery stress.',
    },
    {
      type: 'PANDEMIC_WAVE',
      title: 'Viral Respiratory Cluster',
      icon: Activity,
      defaultSurge: 80,
      defaultDays: 21,
      desc: 'Rapid R0 transmission; severe oxygen, Azithromycin, N95 masks and ICU bed demand.',
    },
    {
      type: 'SUPPLY_CHAIN_CUTOFF',
      title: 'Highway Logistics Disruption',
      icon: Truck,
      defaultSurge: 20,
      defaultDays: 14,
      desc: 'Arterial NH-16 highway landslide; 48-hour delivery blackout to coastal district PHCs.',
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-black text-white flex items-center">
                <Sparkles className="w-5 h-5 text-cyan-400 mr-2" />
                Digital-Twin Emergency "What-If" Scenario Simulator
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
                Predictive Stress-Testing Engine
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Simulate epidemiological epidemics, natural disasters, and logistical blackouts to pre-emptively test network resilience
            </p>
          </div>
        </div>
      </div>

      {/* Preset Scenarios Grid */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {presetScenarios.map((s) => {
          const Icon = s.icon;
          const isSelected = scenarioType === s.type;
          return (
            <button
              key={s.type}
              onClick={() => {
                setScenarioType(s.type as any);
                setSurgePercentage(s.defaultSurge);
                setDurationDays(s.defaultDays);
              }}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-cyan-950/60 border-cyan-500 text-white shadow-lg shadow-cyan-950/50 ring-1 ring-cyan-500'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <Icon className={`w-5 h-5 mb-2 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`} />
              <h4 className="font-bold text-xs text-slate-200 mb-1">{s.title}</h4>
              <p className="text-[10px] text-slate-400 line-clamp-2">{s.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Simulator Control Sliders & Parameters */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-4 flex items-center">
          <Activity className="w-4 h-4 text-cyan-400 mr-1.5" />
          Simulation Parameters & Dynamic Stress Multipliers
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
          {/* Target District */}
          <div>
            <label className="text-slate-400 block mb-1.5 font-semibold">
              Target Epidemic Epicenter District
            </label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-lg p-2 text-xs focus:outline-none"
            >
              <option value="Visakhapatnam">Visakhapatnam (Coastal Corridor)</option>
              <option value="East Godavari">East Godavari (Riverine Mandals)</option>
              <option value="Krishna">Krishna (Delta Plain)</option>
              <option value="Guntur">Guntur (High Density Urban)</option>
            </select>
          </div>

          {/* Patient Surge Percentage */}
          <div>
            <div className="flex justify-between text-slate-300 mb-1.5">
              <span className="font-semibold">Patient Surge Intensity:</span>
              <span className="font-bold text-rose-400">+{surgePercentage}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="150"
              step="5"
              value={surgePercentage}
              onChange={(e) => setSurgePercentage(Number(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500">Simulates sudden spike in outpatient presentations</span>
          </div>

          {/* Duration in Days */}
          <div>
            <div className="flex justify-between text-slate-300 mb-1.5">
              <span className="font-semibold">Outbreak Wave Duration:</span>
              <span className="font-bold text-cyan-300">{durationDays} Days</span>
            </div>
            <input
              type="range"
              min="3"
              max="45"
              step="1"
              value={durationDays}
              onChange={(e) => setDurationDays(Number(e.target.value))}
              className="w-full accent-cyan-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500">Window of continuous sustained pressure</span>
          </div>

          {/* Logistics Highway Delay */}
          <div>
            <div className="flex justify-between text-slate-300 mb-1.5">
              <span className="font-semibold">Logistics Supply Delay:</span>
              <span className="font-bold text-amber-400">{logisticsDelayHours} Hours</span>
            </div>
            <input
              type="range"
              min="0"
              max="72"
              step="6"
              value={logisticsDelayHours}
              onChange={(e) => setLogisticsDelayHours(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500">Warehouse delivery blackout duration</span>
          </div>
        </div>

        {/* Run Simulation Button */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={handleRunSimulation}
            disabled={isLoading}
            className="px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg text-xs font-bold flex items-center space-x-2 shadow-lg shadow-cyan-900/40 cursor-pointer transition-all disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{isLoading ? 'Computing Neural Twin Projection...' : 'Execute What-If Simulation'}</span>
          </button>
        </div>
      </div>

      {/* Simulation Results Panel */}
      {result && (
        <div className="space-y-6">
          {/* Top Impact Before vs After */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-black text-white flex items-center">
                  <ShieldAlert className="w-5 h-5 text-rose-500 mr-2" />
                  Simulation Impact Analysis: {result.scenarioName}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Assessing network failure points without AI intervention vs with proactive AI mutual-aid transfers
                </p>
              </div>
            </div>

            {/* Before vs After Impact Metric Tiles */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <span className="text-slate-500 block mb-1">Critical PHCs Strain</span>
                <div className="flex items-baseline space-x-2">
                  <span className="text-xl font-bold text-slate-400">{result.criticalPhcsBefore}</span>
                  <span className="text-slate-600">→</span>
                  <span className="text-2xl font-black text-emerald-400">{result.criticalPhcsAfterIntervention}</span>
                </div>
                <span className="text-[10px] text-emerald-400 font-semibold block mt-1">
                  Stabilized after mutual-aid intervention
                </span>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <span className="text-slate-500 block mb-1">Total Patient Inflow Surge</span>
                <div className="text-2xl font-black text-cyan-300 font-mono">
                  +{result.predictedPatientSurge.toLocaleString()}
                </div>
                <span className="text-[10px] text-slate-400 block mt-1">Additional outpatient presentations</span>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <span className="text-slate-500 block mb-1">Medicine Stockout Deficit</span>
                <div className="text-2xl font-black text-rose-400 font-mono">
                  {result.projectedStockoutEvents.length} Batches
                </div>
                <span className="text-[10px] text-rose-300 block mt-1">
                  Total deficit: {result.predictedMedicineDeficitUnits.toLocaleString()} units
                </span>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <span className="text-slate-500 block mb-1">Inpatient Bed Deficit</span>
                <div className="text-2xl font-black text-blue-300 font-mono">
                  {result.predictedBedDeficit} Beds
                </div>
                <span className="text-[10px] text-amber-300 block mt-1">Step-down tent triage required</span>
              </div>
            </div>

            {/* Narrative Explanation */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-slate-200 leading-relaxed font-medium">
              {result.mitigationImpactSummary}
            </div>
          </div>

          {/* AI Recommended Pre-Emptive Redistribution Dispatch */}
          <div className="bg-slate-900 border border-emerald-800/80 rounded-xl p-5 shadow-xl space-y-4 bg-gradient-to-b from-emerald-950/20 to-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-emerald-300 flex items-center">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 mr-2" />
                  AI Pre-Emptive Mutual-Aid Redistribution Blueprint ({result.recommendedRedistributions.length} Routes Generated)
                </h4>
                <p className="text-xs text-slate-400">
                  Pre-positioning supplies ahead of the simulated peak to completely avoid stockouts
                </p>
              </div>

              <button
                onClick={onApplyRedistribution}
                className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Authorize Simulation Transfer Batch</span>
              </button>
            </div>

            <div className="space-y-2">
              {result.recommendedRedistributions.map((t, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center space-x-3">
                    <span className="h-6 w-6 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center justify-center font-bold text-[10px]">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="text-slate-200 font-bold">
                        {t.sourcePhcName} <span className="text-slate-500">→</span> {t.targetPhcName}
                      </div>
                      <div className="text-slate-400 text-[11px]">
                        Medicine: <strong className="text-cyan-300">{t.medicineName}</strong> • Quantity:{' '}
                        <strong className="text-emerald-400">{t.quantity.toLocaleString()} {t.unit}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block font-mono">
                      {t.distanceKm} km • ~{t.estimatedDeliveryHours} hrs
                    </span>
                    <span className="text-[10px] text-emerald-400 font-semibold">
                      +{t.riskReductionPercent}% resilience gain
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
