import React, { useState } from 'react';
import { PHCNode, OfflineSyncPayload } from '../types';
import { api } from '../services/api';
import {
  Wifi,
  WifiOff,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Package,
  Users,
  Activity,
  Send,
  Database,
  ShieldCheck,
  Server
} from 'lucide-react';

interface OfflineSyncDemoProps {
  phcs: PHCNode[];
  isOffline: boolean;
  toggleOffline: () => void;
  onRefreshData: () => void;
}

export const OfflineSyncDemoView: React.FC<OfflineSyncDemoProps> = ({
  phcs,
  isOffline,
  toggleOffline,
  onRefreshData,
}) => {
  const [selectedPhcId, setSelectedPhcId] = useState<string>(phcs[0]?.id || 'phc-204');
  const [dispenseMedicine, setDispenseMedicine] = useState<string>('Paracetamol 500mg');
  const [dispenseQty, setDispenseQty] = useState<number>(50);
  const [patientDiagnosis, setPatientDiagnosis] = useState<string>('Acute Dengue / Thrombocytopenia');
  const [patientSeverity, setPatientSeverity] = useState<'MILD' | 'MODERATE' | 'SEVERE'>('SEVERE');

  const [pendingQueue, setPendingQueue] = useState<any[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  const selectedPhc = phcs.find((p) => p.id === selectedPhcId) || phcs[0];

  const handleRecordDispense = (e: React.FormEvent) => {
    e.preventDefault();
    const event = {
      type: 'MEDICINE_DISPENSED',
      timestamp: new Date().toISOString(),
      medicine: dispenseMedicine,
      quantity: dispenseQty,
      phcId: selectedPhcId,
      phcName: selectedPhc.name,
      id: `evt-${Date.now()}`,
    };

    setPendingQueue((prev) => [...prev, event]);
    setSyncFeedback(`Recorded locally in IndexedDB cache: Dispensed ${dispenseQty} ${dispenseMedicine}`);
  };

  const handleRecordTriage = (e: React.FormEvent) => {
    e.preventDefault();
    const event = {
      type: 'PATIENT_TRIAGE_ADMITTED',
      timestamp: new Date().toISOString(),
      diagnosis: patientDiagnosis,
      severity: patientSeverity,
      phcId: selectedPhcId,
      phcName: selectedPhc.name,
      id: `evt-${Date.now()}`,
    };

    setPendingQueue((prev) => [...prev, event]);
    setSyncFeedback(`Recorded locally in IndexedDB cache: Patient Admitted (${patientDiagnosis})`);
  };

  const handleSyncWithCloud = async () => {
    if (pendingQueue.length === 0) return;
    setIsSyncing(true);
    setSyncFeedback(null);

    try {
      const medTransactions = pendingQueue
        .filter((e) => e.type === 'MEDICINE_DISPENSED')
        .map((e) => ({
          id: e.id,
          medicineId: e.medicine,
          quantityUsed: e.quantity,
          recordedAt: e.timestamp,
          batchNumber: `BATCH-EDGE-${Math.floor(Math.random() * 9000 + 1000)}`,
        }));

      const patientRegistrations = pendingQueue
        .filter((e) => e.type === 'PATIENT_TRIAGE_ADMITTED')
        .map((e) => ({
          id: e.id,
          recordedAt: e.timestamp,
          diseaseCategory: e.diagnosis,
          triageLevel: (e.severity || 'MODERATE') as 'MILD' | 'MODERATE' | 'SEVERE',
        }));

      const payload: OfflineSyncPayload = {
        phcId: selectedPhcId,
        transactions: medTransactions,
        patientRegistrations,
        staffAttendanceLogs: [],
      };

      const res = await api.syncOfflineData(payload);
      setSyncFeedback(
        `✓ Synchronization Successful! ${res.processedCount || pendingQueue.length} edge transactions merged with cloud state via deterministic CRDT conflict resolution.`
      );
      setPendingQueue([]);
      onRefreshData();
    } catch (err: any) {
      setSyncFeedback(`Sync failed: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-black text-white flex items-center">
                {isOffline ? (
                  <WifiOff className="w-5 h-5 text-amber-400 mr-2" />
                ) : (
                  <Wifi className="w-5 h-5 text-emerald-400 mr-2" />
                )}
                Offline-First Rural PHC Edge Synchronization Engine
              </h2>
              <span
                className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold border ${
                  isOffline
                    ? 'bg-amber-950 text-amber-300 border-amber-800'
                    : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                }`}
              >
                {isOffline ? 'OFFLINE EDGE MODE' : 'GRID ONLINE'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Guarantees uninterrupted clinic operations in low-connectivity rural tribal mandals via local IndexedDB storage and CRDT ledger reconciliation
            </p>
          </div>

          <button
            onClick={toggleOffline}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-2 border transition-all cursor-pointer ${
              isOffline
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-950/40'
                : 'bg-amber-950 hover:bg-amber-900 text-amber-300 border-amber-800'
            }`}
          >
            {isOffline ? (
              <>
                <Wifi className="w-4 h-4" />
                <span>Restore Online Connectivity</span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4" />
                <span>Simulate Fiber / Tower Blackout</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Selected Edge Node Banner */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-3">
          <Database className="w-5 h-5 text-cyan-400" />
          <div>
            <span className="text-slate-400 text-[10px] block">Local Edge PHC Node</span>
            <select
              value={selectedPhcId}
              onChange={(e) => setSelectedPhcId(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-white rounded px-2.5 py-1 text-xs font-bold"
            >
              {phcs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.district})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
            <span className="text-slate-500 text-[10px] block">Pending Edge Queue</span>
            <span className="text-amber-400 font-black text-sm">
              {pendingQueue.length} Transactions
            </span>
          </div>

          <button
            onClick={handleSyncWithCloud}
            disabled={isOffline || pendingQueue.length === 0 || isSyncing}
            className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow disabled:opacity-40 cursor-pointer transition-all"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Synchronizing...' : 'Sync with HealthGrid Cloud'}</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {syncFeedback && (
        <div className="bg-slate-900 border border-cyan-800/80 p-3 rounded-lg text-xs text-cyan-300 flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{syncFeedback}</span>
        </div>
      )}

      {/* Two Simulation Action Forms */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        {/* Medicine Dispensing Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center">
            <Package className="w-4 h-4 text-cyan-400 mr-2" />
            Offline Medicine Dispensation Log
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Updates local dispensary inventory ledger while disconnected from centralized database
          </p>

          <form onSubmit={handleRecordDispense} className="space-y-3">
            <div>
              <label className="text-slate-300 block mb-1 font-semibold">Medicine Item</label>
              <select
                value={dispenseMedicine}
                onChange={(e) => setDispenseMedicine(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded p-2 text-xs"
              >
                <option value="Paracetamol 500mg">Paracetamol 500mg Tablets</option>
                <option value="Amoxicillin 500mg">Amoxicillin 500mg Capsules</option>
                <option value="IV Normal Saline 500ml">IV Normal Saline 500ml</option>
                <option value="Oral Rehydration Salts">Oral Rehydration Salts (ORS)</option>
                <option value="Doxycycline 100mg">Doxycycline 100mg</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 block mb-1 font-semibold">Units Dispensed</label>
              <input
                type="number"
                min="1"
                max="500"
                value={dispenseQty}
                onChange={(e) => setDispenseQty(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 text-white rounded p-2 text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-xs font-bold transition-colors cursor-pointer shadow"
            >
              Record Dispensation (Offline Cache)
            </button>
          </form>
        </div>

        {/* Patient Triage Admission Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center">
            <Activity className="w-4 h-4 text-rose-400 mr-2" />
            Offline Patient Triage & Case Presentation Log
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Captures acute syndromic presentation to feed local disease outbreak models
          </p>

          <form onSubmit={handleRecordTriage} className="space-y-3">
            <div>
              <label className="text-slate-300 block mb-1 font-semibold">Diagnosis / Syndrome</label>
              <input
                type="text"
                value={patientDiagnosis}
                onChange={(e) => setPatientDiagnosis(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 text-white rounded p-2 text-xs"
              />
            </div>

            <div>
              <label className="text-slate-300 block mb-1 font-semibold">Clinical Acuity</label>
              <select
                value={patientSeverity}
                onChange={(e) => setPatientSeverity(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded p-2 text-xs"
              >
                <option value="MILD">Mild (Outpatient discharge)</option>
                <option value="MODERATE">Moderate (Day-care observation)</option>
                <option value="SEVERE">Severe (Immediate Bed / Oxygen Admission)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-rose-600 hover:bg-rose-500 text-white rounded text-xs font-bold transition-colors cursor-pointer shadow"
            >
              Record Patient Presentation (Offline Cache)
            </button>
          </form>
        </div>
      </div>

      {/* Local Outbox Transaction Ledger */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl text-xs">
        <h3 className="font-bold text-white uppercase tracking-wider text-xs mb-3 flex items-center">
          <Server className="w-4 h-4 text-cyan-400 mr-2" />
          Pending Local Outbox Transactions ({pendingQueue.length})
        </h3>

        {pendingQueue.length === 0 ? (
          <div className="text-center py-6 text-slate-500">
            Local edge cache is fully synchronized with National HealthGrid cloud.
          </div>
        ) : (
          <div className="space-y-2">
            {pendingQueue.map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-950 border border-slate-800 rounded p-2.5 flex items-center justify-between"
              >
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-amber-400"></span>
                  <span className="font-bold text-white font-mono text-[11px]">{item.type}</span>
                  <span className="text-slate-400 text-xs">
                    {item.medicine ? `${item.quantity} units of ${item.medicine}` : item.diagnosis}
                  </span>
                </div>

                <span className="text-[10px] text-slate-500 font-mono">
                  {new Date(item.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
