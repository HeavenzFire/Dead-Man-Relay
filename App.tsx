
import React, { useState, useCallback } from 'react';
import { useDeadManRelay } from './hooks/useDeadManRelay';
import { RelayStatus, RelayConfig } from './types';
import Dashboard from './components/Dashboard';
import ConfigurationModal from './components/ConfigurationModal';
import { Header } from './components/Header';
import { Footer } from './components/Footer';

const App: React.FC = () => {
  const {
    status,
    config,
    setConfig,
    lastCheckIn,
    remainingTime,
    checkIn,
    triggerRelay,
    resetRelay,
    isTestMode,
    toggleTestMode,
    logs,
  } = useDeadManRelay();

  const [isConfigOpen, setIsConfigOpen] = useState(false);

  const handleSaveConfig = useCallback((newConfig: RelayConfig) => {
    setConfig(newConfig);
    setIsConfigOpen(false);
  }, [setConfig]);

  const getStatusColor = (status: RelayStatus) => {
    switch (status) {
      case RelayStatus.ARMED:
        return 'border-cyan-500';
      case RelayStatus.DISARMED:
        return 'border-gray-600';
      case RelayStatus.TRIGGERED:
        return 'border-red-500';
      default:
        return 'border-gray-700';
    }
  };

  return (
    <div className={`min-h-screen bg-gray-900 text-gray-200 flex flex-col transition-colors duration-500`}>
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8 flex flex-col items-center justify-center">
        <div className={`w-full max-w-4xl bg-gray-900/50 backdrop-blur-sm border-2 ${getStatusColor(status)} rounded-lg shadow-2xl shadow-cyan-500/10`}>
          <Dashboard
            status={status}
            remainingTime={remainingTime}
            lastCheckIn={lastCheckIn}
            checkIn={checkIn}
            openConfig={() => setIsConfigOpen(true)}
            isTestMode={isTestMode}
            toggleTestMode={toggleTestMode}
            resetRelay={resetRelay}
            triggerRelay={triggerRelay}
            logs={logs}
            config={config}
          />
        </div>
      </main>
      <Footer />
      {isConfigOpen && (
        <ConfigurationModal
          config={config}
          onSave={handleSaveConfig}
          onClose={() => setIsConfigOpen(false)}
        />
      )}
    </div>
  );
};

export default App;