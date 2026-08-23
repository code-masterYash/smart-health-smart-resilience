import React, { useState, useEffect, useCallback } from 'react';
import {
  PHCNode,
  AlertItem,
  RedistributionRecommendation,
  OutbreakAnomaly,
  NationalOverviewSummary,
  UserRole
} from './types';
import { api } from './services/api';
import { Navbar } from './components/Navbar';
import { CommandCenterView } from './components/CommandCenterView';
import { DigitalTwinView } from './components/DigitalTwinView';
import { ForecastingView } from './components/ForecastingView';
import { StockOutWarningsView } from './components/StockOutWarningsView';
import { RedistributionEngineView } from './components/RedistributionEngineView';
import { ExpiryOptimizationView } from './components/ExpiryOptimizationView';
import { EmergencySimulatorView } from './components/EmergencySimulatorView';
import { AnomalyDetectionView } from './components/AnomalyDetectionView';
import { FederatedLearningView } from './components/FederatedLearningView';
import { BricsNetworkView } from './components/BricsNetworkView';
import { StaffIntelligenceView } from './components/StaffIntelligenceView';
import { BedCapacityView } from './components/BedCapacityView';
import { AlertCenterView } from './components/AlertCenterView';
import { OfflineSyncDemoView } from './components/OfflineSyncDemoView';
import { AuditLogsView } from './components/AuditLogsView';
import { MultilingualCopilotModal } from './components/MultilingualCopilotModal';
import {
  Activity,
  Shield,
  Flame,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  WifiOff
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('command-center');
  const [userRole, setUserRole] = useState<UserRole>('NATIONAL_ADMIN');
  const [language, setLanguage] = useState<string>('en');

  const [overview, setOverview] = useState<NationalOverviewSummary | null>(null);
  const [phcs, setPhcs] = useState<PHCNode[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [redistributions, setRedistributions] = useState<RedistributionRecommendation[]>([]);
  const [anomalies, setAnomalies] = useState<OutbreakAnomaly[]>([]);

  const [selectedPhcId, setSelectedPhcId] = useState<string>('phc-204');
  const [isCopilotOpen, setIsCopilotOpen] = useState<boolean>(false);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);
  const [isDemoTriggered, setIsDemoTriggered] = useState<boolean>(false);

  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'alert' | 'info' } | null>(null);

  const showToast = (text: string, type: 'success' | 'alert' | 'info' = 'info') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4500);
  };

  const loadData = useCallback(async () => {
    try {
      const [ovData, phcData, alertData, redistData, anomData] = await Promise.all([
        api.getOverview(),
        api.getPhcs(),
        api.getAlerts(),
        api.getRedistributions(),
        api.getAnomalies(),
      ]);

      setOverview(ovData);
      setPhcs(phcData);
      setAlerts(alertData);
      setRedistributions(redistData);
      setAnomalies(anomData);
    } catch (err) {
      console.error('Failed to load HealthGrid data', err);
    }
  }, []);

  useEffect(() => {
    loadData();
    // Periodic refresh
    const interval = setInterval(() => {
      if (!isOffline) {
        loadData();
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [loadData, isOffline]);

  // Handle selecting a PHC and opening its digital twin
  const handleSelectPhc = (phcId: string) => {
    setSelectedPhcId(phcId);
    setActiveTab('digital-twins');
  };

  // Quick initiate transfer for a stressed medicine
  const handleQuickRedistribute = (phcId: string, medicineId: string) => {
    setActiveTab('redistribution');
    showToast(`Navigated to AI Redistribution Optimizer for Target Facility ${phcId}`, 'info');
  };

  // Execute redistribution action (Approve / Reject / Modify)
  const handleActionRedistribution = async (
    id: string,
    action: 'APPROVE' | 'REJECT' | 'MODIFY',
    modifiedQty?: number,
    approvedBy?: string
  ) => {
    try {
      await api.actionRedistribution(id, action, modifiedQty, approvedBy, userRole);
      showToast(`Transfer ${id} marked as ${action}! Logistics tracking active.`, 'success');
      loadData();
    } catch (err: any) {
      showToast(`Action failed: ${err.message}`, 'alert');
    }
  };

  // Recalculate AI Optimization
  const handleRecalculateOptimization = async () => {
    try {
      await api.recalculateRedistributions();
      showToast('AI Mutual-Aid Optimization recalculated across 18 edge facilities!', 'success');
      loadData();
    } catch (err: any) {
      showToast(`Recalculation error: ${err.message}`, 'alert');
    }
  };

  // Trigger Live Emergency Demo
  const handleTriggerDemo = async () => {
    try {
      await api.triggerEmergencyDemo();
      setIsDemoTriggered(true);
      showToast('🚨 LIVE SIMULATION ACTIVE: Monsoon Dengue outbreak injected in Visakhapatnam!', 'alert');
      loadData();
    } catch (err: any) {
      showToast(`Demo trigger failed: ${err.message}`, 'alert');
    }
  };

  // Reset Live Demo
  const handleResetDemo = async () => {
    try {
      await api.resetDemo();
      setIsDemoTriggered(false);
      showToast('Baseline network state restored.', 'info');
      loadData();
    } catch (err: any) {
      showToast(`Reset failed: ${err.message}`, 'alert');
    }
  };

  // Update alert status
  const handleUpdateAlertStatus = async (
    id: string,
    status: any,
    assignedTo?: string
  ) => {
    try {
      await api.updateAlertStatus(id, status, assignedTo, userRole, 'Authorized Health Officer');
      showToast(`Incident Alert ${id} updated to ${status}.`, 'success');
      loadData();
    } catch (err: any) {
      showToast(`Failed to update alert: ${err.message}`, 'alert');
    }
  };

  const criticalAlertCount = alerts.filter((a) => a.severity === 'CRITICAL' && a.status !== 'RESOLVED').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed top-16 right-5 z-50 px-4 py-3 rounded-xl border shadow-2xl flex items-center space-x-2 text-xs font-semibold animate-bounce-short ${
            toastMessage.type === 'success'
              ? 'bg-emerald-950 text-emerald-200 border-emerald-700'
              : toastMessage.type === 'alert'
              ? 'bg-rose-950 text-rose-200 border-rose-700'
              : 'bg-cyan-950 text-cyan-200 border-cyan-700'
          }`}
        >
          {toastMessage.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
          {toastMessage.type === 'alert' && <Flame className="w-4 h-4 text-rose-400 shrink-0 animate-pulse" />}
          {toastMessage.type === 'info' && <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Primary Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userRole={userRole}
        setUserRole={setUserRole}
        language={language}
        setLanguage={setLanguage}
        isDemoTriggered={isDemoTriggered}
        onTriggerDemo={handleTriggerDemo}
        onResetDemo={handleResetDemo}
        onOpenCopilot={() => setIsCopilotOpen(true)}
        isOffline={isOffline}
        toggleOffline={() => setIsOffline(!isOffline)}
        pendingSyncCount={pendingSyncCount}
        criticalAlertCount={criticalAlertCount}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        {activeTab === 'command-center' && (
          <CommandCenterView
            overview={overview}
            phcs={phcs}
            alerts={alerts}
            redistributions={redistributions}
            anomalies={anomalies}
            onSelectPhc={handleSelectPhc}
            onNavigateTab={setActiveTab}
            onRecalculateOptimization={handleRecalculateOptimization}
            onTriggerDemo={handleTriggerDemo}
          />
        )}

        {activeTab === 'digital-twins' && (
          <DigitalTwinView
            phcs={phcs}
            selectedPhcId={selectedPhcId}
            onSelectPhc={setSelectedPhcId}
            onNavigateTab={setActiveTab}
            onQuickRedistribute={handleQuickRedistribute}
          />
        )}

        {activeTab === 'forecasting' && (
          <ForecastingView
            phcs={phcs}
            onSelectPhc={handleSelectPhc}
            onQuickRedistribute={handleQuickRedistribute}
          />
        )}

        {activeTab === 'stock-out' && (
          <StockOutWarningsView
            phcs={phcs}
            onSelectPhc={handleSelectPhc}
            onQuickRedistribute={handleQuickRedistribute}
          />
        )}

        {activeTab === 'redistribution' && (
          <RedistributionEngineView
            redistributions={redistributions}
            userRole={userRole}
            onAction={handleActionRedistribution}
            onRecalculate={handleRecalculateOptimization}
          />
        )}

        {activeTab === 'expiry-intelligence' && (
          <ExpiryOptimizationView
            phcs={phcs}
            onSelectPhc={handleSelectPhc}
            onQuickRedistribute={handleQuickRedistribute}
          />
        )}

        {activeTab === 'emergency-simulator' && (
          <EmergencySimulatorView
            onApplyRedistribution={() => {
              setActiveTab('redistribution');
              showToast('Simulation mutual-aid transfer blueprint ready for authorization.', 'info');
            }}
          />
        )}

        {activeTab === 'anomaly-detection' && (
          <AnomalyDetectionView
            anomalies={anomalies}
            onSelectPhc={handleSelectPhc}
            onNavigateSimulator={() => setActiveTab('emergency-simulator')}
          />
        )}

        {activeTab === 'federated-learning' && <FederatedLearningView />}

        {activeTab === 'brics-network' && <BricsNetworkView />}

        {activeTab === 'staff-intelligence' && (
          <StaffIntelligenceView phcs={phcs} onSelectPhc={handleSelectPhc} />
        )}

        {activeTab === 'bed-capacity' && (
          <BedCapacityView phcs={phcs} onSelectPhc={handleSelectPhc} />
        )}

        {activeTab === 'alert-center' && (
          <AlertCenterView
            alerts={alerts}
            userRole={userRole}
            onUpdateAlertStatus={handleUpdateAlertStatus}
            onSelectPhc={handleSelectPhc}
          />
        )}

        {activeTab === 'offline-edge' && (
          <OfflineSyncDemoView
            phcs={phcs}
            isOffline={isOffline}
            toggleOffline={() => setIsOffline(!isOffline)}
            onRefreshData={loadData}
          />
        )}

        {activeTab === 'audit-logs' && <AuditLogsView />}
      </main>

      {/* Multilingual AI Copilot Modal */}
      <MultilingualCopilotModal
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
        language={language}
        setLanguage={setLanguage}
        onNavigateTab={setActiveTab}
        onSelectPhc={handleSelectPhc}
      />
    </div>
  );
}
