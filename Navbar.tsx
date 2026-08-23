import React from 'react';
import {
  Shield,
  Activity,
  Radio,
  Flame,
  Globe,
  Bot,
  RotateCcw,
  Sparkles,
  Wifi,
  WifiOff,
  UserCheck
} from 'lucide-react';
import { UserRole } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  language: string;
  setLanguage: (lang: string) => void;
  isDemoTriggered: boolean;
  onTriggerDemo: () => void;
  onResetDemo: () => void;
  onOpenCopilot: () => void;
  isOffline: boolean;
  toggleOffline: () => void;
  pendingSyncCount: number;
  criticalAlertCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  userRole,
  setUserRole,
  language,
  setLanguage,
  isDemoTriggered,
  onTriggerDemo,
  onResetDemo,
  onOpenCopilot,
  isOffline,
  toggleOffline,
  pendingSyncCount,
  criticalAlertCount,
}) => {
  const languages = [
    { code: 'en', label: 'English (EN)' },
    { code: 'te', label: 'తెలుగు (Telugu)' },
    { code: 'hi', label: 'हिन्दी (Hindi)' },
    { code: 'ta', label: 'தமிழ் (Tamil)' },
    { code: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
    { code: 'bn', label: 'বাংলা (Bengali)' },
  ];

  const roles: { role: UserRole; label: string; badge: string }[] = [
    { role: 'NATIONAL_ADMIN', label: 'National Health Director', badge: 'Tier 1' },
    { role: 'STATE_ADMIN', label: 'State Admin (AP)', badge: 'Tier 2' },
    { role: 'DISTRICT_OFFICER', label: 'District Officer (VSKP)', badge: 'Tier 3' },
    { role: 'PHC_OFFICER', label: 'PHC Medical Officer (Bheemili)', badge: 'Tier 4' },
  ];

  return (
    <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur sticky top-0 z-40">
      {/* Top Banner with live operational ticker */}
      <div className="bg-slate-900/90 border-b border-slate-800/80 px-4 py-1.5 flex flex-wrap items-center justify-between text-xs text-slate-300">
        <div className="flex items-center space-x-3 overflow-hidden">
          <span className="flex items-center text-emerald-400 font-medium whitespace-nowrap">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse mr-1.5"></span>
            NATIONAL HEALTH SECURE GRID
          </span>
          <span className="text-slate-600 hidden sm:inline">|</span>
          <div className="flex items-center space-x-2 text-slate-400 truncate">
            <Radio className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="truncate">
              Telemetry Stream: 18 PHC Edge Nodes Connected • Zero Patient Data Egress Enforced • Federated Round 5 Active
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3 shrink-0 mt-1 sm:mt-0">
          {/* Offline indicator toggle */}
          <button
            onClick={toggleOffline}
            className={`flex items-center px-2 py-0.5 rounded text-xs font-medium border transition-colors ${
              isOffline
                ? 'bg-amber-950/60 text-amber-300 border-amber-800 hover:bg-amber-900/60'
                : 'bg-emerald-950/60 text-emerald-300 border-emerald-800 hover:bg-emerald-900/60'
            }`}
            title="Click to simulate Edge Connectivity toggle"
          >
            {isOffline ? (
              <>
                <WifiOff className="w-3 h-3 mr-1 text-amber-400" />
                OFFLINE MODE ({pendingSyncCount} queued)
              </>
            ) : (
              <>
                <Wifi className="w-3 h-3 mr-1 text-emerald-400" />
                ONLINE (GRID SYNCED)
              </>
            )}
          </button>

          {/* Emergency Demo Mode Trigger */}
          <button
            onClick={isDemoTriggered ? onResetDemo : onTriggerDemo}
            className={`flex items-center px-2.5 py-1 rounded font-semibold text-xs transition-all ${
              isDemoTriggered
                ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-900/40 animate-pulse'
                : 'bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-500 hover:to-rose-500 text-white shadow'
            }`}
          >
            {isDemoTriggered ? (
              <>
                <RotateCcw className="w-3 h-3 mr-1" />
                Reset Live Simulation
              </>
            ) : (
              <>
                <Flame className="w-3 h-3 mr-1 text-yellow-200" />
                Live Dengue Surge Demo
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Branding & Logo */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('command-center')}>
          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 border border-cyan-400/40">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-black tracking-tight text-white flex items-center">
                HEALTHGRID <span className="text-cyan-400 ml-1">AI</span>
              </h1>
              <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-cyan-950 text-cyan-300 border border-cyan-700">
                National Digital Twin
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Federated Healthcare Resource & Supply-Chain Intelligence
            </p>
          </div>
        </div>

        {/* Global Controls: Role, Language, Multilingual Copilot */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Role Selector */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs">
            <UserCheck className="w-3.5 h-3.5 text-cyan-400 mr-2 shrink-0" />
            <select
              value={userRole}
              onChange={(e) => setUserRole(e.target.value as UserRole)}
              className="bg-transparent text-slate-200 text-xs focus:outline-none cursor-pointer"
            >
              {roles.map((r) => (
                <option key={r.role} value={r.role} className="bg-slate-900 text-slate-200">
                  {r.label} ({r.badge})
                </option>
              ))}
            </select>
          </div>

          {/* Language Selector */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs">
            <Globe className="w-3.5 h-3.5 text-emerald-400 mr-2 shrink-0" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-transparent text-slate-200 text-xs focus:outline-none cursor-pointer"
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code} className="bg-slate-900 text-slate-200">
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          {/* Multilingual AI Copilot Button */}
          <button
            onClick={onOpenCopilot}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg text-xs font-semibold shadow-md shadow-cyan-900/30 transition-all cursor-pointer"
          >
            <Bot className="w-4 h-4 text-cyan-200" />
            <span>AI Copilot</span>
            <Sparkles className="w-3 h-3 text-amber-300 ml-0.5" />
          </button>
        </div>
      </div>

      {/* Main Tab Navigation bar */}
      <div className="px-4 border-t border-slate-800/80 bg-slate-950/60 overflow-x-auto">
        <div className="flex space-x-1 py-1 min-w-max">
          {[
            { id: 'command-center', label: 'Command Center', icon: Activity },
            { id: 'digital-twins', label: 'PHC Digital Twins', icon: Shield },
            { id: 'forecasting', label: 'AI Demand Forecasting', icon: Activity },
            { id: 'stock-out', label: 'Stock-Out Warnings', icon: Flame, badge: criticalAlertCount > 0 ? `${criticalAlertCount}` : undefined },
            { id: 'redistribution', label: 'Resource Redistribution', icon: RotateCcw },
            { id: 'expiry-intelligence', label: 'Expiry Optimization', icon: Radio },
            { id: 'emergency-simulator', label: 'What-If Simulator', icon: Sparkles },
            { id: 'anomaly-detection', label: 'Outbreak Detection', icon: Flame },
            { id: 'federated-learning', label: 'Federated Learning', icon: Shield },
            { id: 'brics-network', label: 'BRICS AI Grid', icon: Globe },
            { id: 'staff-intelligence', label: 'Staff Intelligence', icon: UserCheck },
            { id: 'bed-capacity', label: 'Bed & ICU Forecast', icon: Activity },
            { id: 'alert-center', label: 'Alert Center', icon: Flame, badge: criticalAlertCount > 0 ? `${criticalAlertCount}` : undefined },
            { id: 'offline-edge', label: 'Offline PHC Edge', icon: WifiOff, badge: pendingSyncCount > 0 ? `${pendingSyncCount}` : undefined },
            { id: 'audit-logs', label: 'Audit Trail', icon: Shield },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-cyan-600/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="ml-1 px-1.5 py-0.2 bg-rose-600 text-white rounded-full text-[10px] font-bold">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
