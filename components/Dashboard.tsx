
import React from 'react';
import { RelayStatus, TimeLeft, RelayConfig } from '../types';
import { CheckCircleIcon, CogIcon, ExclamationTriangleIcon, PlayIcon, PowerIcon, ShieldExclamationIcon, StopCircleIcon, CloudArrowUpIcon } from './icons';

interface DashboardProps {
  status: RelayStatus;
  remainingTime: TimeLeft;
  lastCheckIn: Date;
  checkIn: () => void;
  openConfig: () => void;
  isTestMode: boolean;
  toggleTestMode: () => void;
  resetRelay: () => void;
  triggerRelay: () => void;
  logs: string[];
  config: RelayConfig;
}

const CountdownUnit: React.FC<{ value: number; label: string }> = ({ value, label }) => (
  <div className="flex flex-col items-center">
    <span className="font-orbitron text-4xl md:text-6xl lg:text-7xl font-bold text-cyan-400 tracking-wider">
      {String(value).padStart(2, '0')}
    </span>
    <span className="text-xs md:text-sm text-gray-400 uppercase tracking-widest">{label}</span>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({
  status,
  remainingTime,
  lastCheckIn,
  checkIn,
  openConfig,
  isTestMode,
  toggleTestMode,
  resetRelay,
  triggerRelay,
  logs,
  config,
}) => {
  const getStatusInfo = () => {
    switch (status) {
      case RelayStatus.ARMED:
        return {
          text: 'SYSTEM ARMED',
          icon: <ShieldExclamationIcon className="w-8 h-8 text-cyan-400" />,
          color: 'text-cyan-400',
        };
      case RelayStatus.DISARMED:
        return {
          text: 'SYSTEM DISARMED',
          icon: <StopCircleIcon className="w-8 h-8 text-gray-500" />,
          color: 'text-gray-500',
        };
      case RelayStatus.TRIGGERED:
        return {
          text: 'RELAY TRIGGERED',
          icon: <ExclamationTriangleIcon className="w-8 h-8 text-red-500" />,
          color: 'text-red-500',
        };
      default:
        return { text: 'UNKNOWN', icon: null, color: 'text-gray-400' };
    }
  };

  const statusInfo = getStatusInfo();
  const activeMirrorServices = Object.entries(config.mirroring.services)
      .filter(([, active]) => active)
      .map(([name]) => name.toUpperCase())
      .join(' | ');

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className={`flex items-center gap-4 font-orbitron text-2xl md:text-3xl font-bold ${statusInfo.color}`}>
          {statusInfo.icon}
          <h2>{statusInfo.text}</h2>
        </div>
        <div className="flex items-center gap-2">
            <button
              onClick={toggleTestMode}
              className={`px-3 py-1.5 text-xs font-bold rounded-md flex items-center gap-2 transition-all duration-300 ${
                isTestMode ? 'bg-amber-500 text-black hover:bg-amber-400' : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              <PlayIcon className="w-4 h-4" />
              {isTestMode ? 'SIMULATION MODE' : 'LIVE MODE'}
            </button>
            <button onClick={openConfig} className="p-2 rounded-md bg-gray-800 hover:bg-gray-700 transition-colors">
              <CogIcon className="w-5 h-5" />
            </button>
        </div>
      </div>

      <div className="bg-black/50 p-6 md:p-8 rounded-lg">
        <div className="grid grid-cols-4 gap-2 md:gap-4 text-center">
          <CountdownUnit value={remainingTime.days} label="Days" />
          <CountdownUnit value={remainingTime.hours} label="Hours" />
          <CountdownUnit value={remainingTime.minutes} label="Minutes" />
          <CountdownUnit value={remainingTime.seconds} label="Seconds" />
        </div>
        <div className="mt-6 text-center text-sm text-gray-500">
          Last Activity: {lastCheckIn.toLocaleString()}
        </div>
      </div>

      {config.mirroring.enabled && activeMirrorServices && (
        <div className="w-full flex justify-center -my-4">
            <div className="bg-gray-800/50 rounded-full px-4 py-2 flex items-center gap-3 text-sm text-cyan-300 shadow-inner">
                <CloudArrowUpIcon className="w-5 h-5"/>
                <span className="font-bold tracking-wider">MIRRORING:</span>
                <span className="text-gray-300 font-mono text-xs">{activeMirrorServices}</span>
            </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row items-center gap-4">
        <button
          onClick={checkIn}
          disabled={status === RelayStatus.TRIGGERED}
          className="w-full md:w-auto flex-grow font-bold text-lg bg-cyan-600 hover:bg-cyan-500 text-white py-4 px-8 rounded-md flex items-center justify-center gap-3 transition-all duration-300 disabled:bg-gray-700 disabled:cursor-not-allowed transform hover:scale-105"
        >
          <CheckCircleIcon className="w-6 h-6" />
          MAINTAIN PRESENCE
        </button>
        {status === RelayStatus.TRIGGERED ? (
             <button onClick={resetRelay} className="w-full md:w-auto font-bold bg-amber-600 hover:bg-amber-500 text-white py-3 px-6 rounded-md flex items-center justify-center gap-2 transition-colors">
                <PowerIcon className="w-5 h-5" />
                Reset Relay
            </button>
        ) : isTestMode && (
            <button onClick={triggerRelay} className="w-full md:w-auto font-bold bg-red-700 hover:bg-red-600 text-white py-3 px-6 rounded-md flex items-center justify-center gap-2 transition-colors">
                <ExclamationTriangleIcon className="w-5 h-5" />
                Simulate Trigger
            </button>
        )}
      </div>

      <div className="bg-black/50 p-4 rounded-lg h-48 overflow-y-auto">
        <h3 className="font-bold text-gray-400 uppercase tracking-wider text-sm mb-2">System Log</h3>
        <div className="text-xs text-gray-400 font-mono space-y-1">
          {logs.map((log, index) => (
            <p key={index} className="whitespace-pre-wrap">{log}</p>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;