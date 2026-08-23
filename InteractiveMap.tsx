import React, { useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip, useMap } from 'react-leaflet';
import { PHCNode, RiskLevel } from '../types';
import { Shield, Activity, Users, AlertTriangle, ArrowRight, Bed } from 'lucide-react';

interface InteractiveMapProps {
  phcs: PHCNode[];
  selectedPhcId?: string;
  onSelectPhc: (phcId: string) => void;
}

// Sub-component to center map when selected PHC changes
const MapRecenter: React.FC<{ phc?: PHCNode }> = ({ phc }) => {
  const map = useMap();
  React.useEffect(() => {
    if (phc) {
      map.flyTo([phc.latitude, phc.longitude], 11, { duration: 1.2 });
    }
  }, [phc, map]);
  return null;
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  phcs,
  selectedPhcId,
  onSelectPhc,
}) => {
  const [filterRisk, setFilterRisk] = useState<string>('ALL');
  const [filterDistrict, setFilterDistrict] = useState<string>('ALL');

  const districts = Array.from(new Set(phcs.map((p) => p.district)));

  const filteredPhcs = phcs.filter((p) => {
    const matchesRisk = filterRisk === 'ALL' || p.status === filterRisk;
    const matchesDistrict = filterDistrict === 'ALL' || p.district === filterDistrict;
    return matchesRisk && matchesDistrict;
  });

  const selectedPhc = phcs.find((p) => p.id === selectedPhcId);

  const getMarkerColor = (status: RiskLevel) => {
    switch (status) {
      case 'CRITICAL':
        return '#f43f5e'; // Red
      case 'HIGH':
        return '#f97316'; // Orange
      case 'WARNING':
        return '#eab308'; // Yellow
      case 'HEALTHY':
      default:
        return '#10b981'; // Green
    }
  };

  const centerLat = selectedPhc ? selectedPhc.latitude : 16.8;
  const centerLng = selectedPhc ? selectedPhc.longitude : 81.2;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl flex flex-col h-[520px]">
      {/* Map Control Toolbar */}
      <div className="bg-slate-950/80 px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex items-center space-x-2">
          <div className="h-2.5 w-2.5 rounded-full bg-cyan-400 animate-ping"></div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Geographic Risk & Digital Twin Map
          </span>
          <span className="text-xs text-slate-500">
            ({filteredPhcs.length} Nodes Displayed)
          </span>
        </div>

        {/* Filters & Legend */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Status filter */}
          <select
            value={filterRisk}
            onChange={(e) => setFilterRisk(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-300 rounded px-2 py-1 text-xs focus:outline-none"
          >
            <option value="ALL">All Risk Tiers</option>
            <option value="CRITICAL">🔴 Critical (Immediate Aid)</option>
            <option value="HIGH">🟠 High Risk</option>
            <option value="WARNING">🟡 Warning (Monitoring)</option>
            <option value="HEALTHY">🟢 Healthy (Donor Capable)</option>
          </select>

          {/* District Filter */}
          <select
            value={filterDistrict}
            onChange={(e) => setFilterDistrict(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-300 rounded px-2 py-1 text-xs focus:outline-none"
          >
            <option value="ALL">All Districts ({districts.length})</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          {/* Legend Badges */}
          <div className="hidden lg:flex items-center space-x-2 text-[11px] bg-slate-950 px-2 py-1 rounded border border-slate-800">
            <span className="flex items-center text-emerald-400 font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-500 mr-1"></span> Healthy
            </span>
            <span className="flex items-center text-yellow-400 font-medium">
              <span className="h-2 w-2 rounded-full bg-yellow-500 mr-1"></span> Warning
            </span>
            <span className="flex items-center text-orange-400 font-medium">
              <span className="h-2 w-2 rounded-full bg-orange-500 mr-1"></span> High Risk
            </span>
            <span className="flex items-center text-rose-400 font-medium">
              <span className="h-2 w-2 rounded-full bg-rose-500 mr-1 animate-pulse"></span> Critical
            </span>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative flex-1 w-full bg-slate-950">
        <MapContainer
          center={[centerLat, centerLng]}
          zoom={8}
          scrollWheelZoom={true}
          className="h-full w-full z-0"
          style={{ background: '#090d16' }}
        >
          <MapRecenter phc={selectedPhc} />
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />

          {filteredPhcs.map((phc) => {
            const isSelected = phc.id === selectedPhcId;
            const color = getMarkerColor(phc.status);
            const isCritical = phc.status === 'CRITICAL';
            const radius = isSelected ? 16 : isCritical ? 14 : 11;

            return (
              <CircleMarker
                key={phc.id}
                center={[phc.latitude, phc.longitude]}
                radius={radius}
                pathOptions={{
                  fillColor: color,
                  fillOpacity: isSelected ? 0.95 : 0.85,
                  color: isSelected ? '#ffffff' : color,
                  weight: isSelected ? 3 : 1.5,
                }}
                eventHandlers={{
                  click: () => onSelectPhc(phc.id),
                }}
              >
                <Tooltip direction="top" offset={[0, -10]} opacity={0.95}>
                  <div className="text-slate-900 font-sans p-1">
                    <div className="font-bold text-xs flex items-center justify-between gap-2">
                      <span>{phc.name}</span>
                      <span
                        className="px-1.5 py-0.5 rounded text-[10px] text-white font-bold"
                        style={{ backgroundColor: color }}
                      >
                        {phc.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-700 mt-1">
                      Health Score: <strong>{phc.healthScore.overall}/100</strong> • Beds: {phc.beds.overallOccupancyPercent}% • Footfall: {phc.dailyPatientFootfall}/day
                    </div>
                  </div>
                </Tooltip>

                <Popup className="custom-phc-popup">
                  <div className="p-2 min-w-[220px] text-slate-900 font-sans">
                    <div className="flex items-center justify-between border-b pb-1.5 mb-2">
                      <span className="font-bold text-sm text-slate-900">{phc.name}</span>
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded text-white"
                        style={{ backgroundColor: color }}
                      >
                        {phc.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mb-2">
                      District: <strong>{phc.district}</strong> • Code: {phc.code}
                    </p>

                    <div className="grid grid-cols-2 gap-1.5 text-xs bg-slate-100 p-2 rounded mb-2">
                      <div>
                        <span className="text-slate-500 text-[10px] block">Health Score</span>
                        <span className="font-bold text-slate-900">{phc.healthScore.overall}/100</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Bed Occupancy</span>
                        <span className="font-bold text-slate-900">{phc.beds.overallOccupancyPercent}%</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Staff Present</span>
                        <span className="font-bold text-slate-900">{phc.staff.presentStaff}/{phc.staff.totalStaff}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Stockout Risk</span>
                        <span className="font-bold text-rose-600">
                          {phc.medicines.filter((m) => m.stockoutRisk === 'CRITICAL').length} Critical
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => onSelectPhc(phc.id)}
                      className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold flex items-center justify-center space-x-1 cursor-pointer transition-colors"
                    >
                      <span>Open Full Digital Twin</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>

        {/* Selected PHC Quick Floating Bar */}
        {selectedPhc && (
          <div className="absolute bottom-3 left-3 right-3 bg-slate-900/95 backdrop-blur-md border border-slate-700 p-3 rounded-lg flex flex-wrap items-center justify-between gap-3 shadow-2xl z-20">
            <div className="flex items-center space-x-3">
              <div
                className="h-9 w-9 rounded-lg flex items-center justify-center font-bold text-white text-sm"
                style={{ backgroundColor: getMarkerColor(selectedPhc.status) }}
              >
                {selectedPhc.healthScore.overall}
              </div>
              <div>
                <h4 className="text-sm font-bold text-white flex items-center">
                  {selectedPhc.name}
                  <span className="ml-2 text-xs font-normal text-slate-400">({selectedPhc.code})</span>
                </h4>
                <p className="text-xs text-slate-400 truncate max-w-md">
                  {selectedPhc.healthScore.explanation}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => onSelectPhc(selectedPhc.id)}
                className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-xs font-semibold flex items-center space-x-1 cursor-pointer shadow"
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Launch Digital Twin</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
