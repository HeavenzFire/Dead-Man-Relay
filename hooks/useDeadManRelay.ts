
import { useState, useEffect, useCallback, useMemo } from 'react';
import { RelayStatus, RelayConfig, Guardian, VaultItem, TimeLeft } from '../types';

const INITIAL_CONFIG: RelayConfig = {
  inactivityPeriodDays: 30,
  guardians: [{ id: '1', name: 'Trusted Collaborator', contact: 'guardian@example.com' }],
  vaultItems: [{ id: '1', description: 'Primary Research Repository', location: 'github.com/user/repo' }],
  mirroring: {
    enabled: false,
    services: {
      ipfs: true,
      arweave: false,
    },
  },
};

const getInitialState = <T,>(key: string, defaultValue: T): T => {
  try {
    const storedValue = localStorage.getItem(key);
    if (storedValue) {
      return JSON.parse(storedValue);
    }
  } catch (error) {
    console.error(`Error reading from localStorage for key "${key}":`, error);
  }
  return defaultValue;
};

export const useDeadManRelay = () => {
  const [config, setConfigState] = useState<RelayConfig>(() => getInitialState('relayConfig', INITIAL_CONFIG));
  const [lastCheckIn, setLastCheckInState] = useState<Date>(() => {
    const storedDate = getInitialState<string | null>('lastCheckIn', null);
    return storedDate ? new Date(storedDate) : new Date();
  });
  const [status, setStatus] = useState<RelayStatus>(RelayStatus.ARMED);
  const [remainingTime, setRemainingTime] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 });
  const [isTestMode, setIsTestMode] = useState(false);
  const [logs, setLogs] = useState<string[]>(['[SYSTEM] Relay Initialized.']);

  const addLog = useCallback((message: string) => {
    const timestamp = new Date().toISOString();
    setLogs(prev => [`[${timestamp}] ${message}`, ...prev.slice(0, 99)]);
  }, []);
  
  const setConfig = useCallback((newConfig: RelayConfig) => {
    localStorage.setItem('relayConfig', JSON.stringify(newConfig));
    setConfigState(newConfig);
    addLog('Configuration updated.');
  }, [addLog]);

  const setLastCheckIn = useCallback((date: Date) => {
      localStorage.setItem('lastCheckIn', date.toISOString());
      setLastCheckInState(date);
  }, []);

  const triggerRelay = useCallback(() => {
    setStatus(RelayStatus.TRIGGERED);
    const mode = isTestMode ? '[SIMULATION]' : '[LIVE]';
    addLog(`${mode} RELAY TRIGGERED. Inactivity period exceeded.`);
    addLog(`${mode} Notifying ${config.guardians.length} guardians...`);
    config.guardians.forEach(g => addLog(`${mode}   - Contacting ${g.name} at ${g.contact}`));
    addLog(`${mode} Releasing ${config.vaultItems.length} vault items...`);
    config.vaultItems.forEach(v => addLog(`${mode}   - Unsealing ${v.description} from ${v.location}.`));
    
    if (config.mirroring.enabled) {
      addLog(`${mode} Activating Mirroring Protocol...`);
      if (config.mirroring.services.ipfs) {
          addLog(`${mode}   - Vault mirrored to IPFS.`);
      }
      if (config.mirroring.services.arweave) {
          addLog(`${mode}   - Vault mirrored to Arweave.`);
      }
    }
  }, [config, isTestMode, addLog]);
  
  useEffect(() => {
    if (status === RelayStatus.TRIGGERED || status === RelayStatus.DISARMED) return;

    const interval = setInterval(() => {
      const now = new Date();
      const triggerTime = new Date(lastCheckIn.getTime() + config.inactivityPeriodDays * 24 * 60 * 60 * 1000);
      const diff = triggerTime.getTime() - now.getTime();
      
      if (diff <= 0) {
        setRemainingTime({ days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 });
        triggerRelay();
        clearInterval(interval);
      } else {
        const totalSeconds = Math.floor(diff / 1000);
        const days = Math.floor(totalSeconds / (24 * 60 * 60));
        const hours = Math.floor((totalSeconds % (24 * 60 * 60)) / (60 * 60));
        const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);
        const seconds = totalSeconds % 60;
        setRemainingTime({ days, hours, minutes, seconds, totalSeconds });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [lastCheckIn, config.inactivityPeriodDays, status, triggerRelay]);

  const checkIn = useCallback(() => {
    if (status === RelayStatus.TRIGGERED) return;
    setLastCheckIn(new Date());
    setStatus(RelayStatus.ARMED);
    addLog('Presence maintained. Timer reset.');
    if (config.mirroring.enabled) {
      const activeServices = Object.entries(config.mirroring.services)
          .filter(([, active]) => active)
          .map(([name]) => name.toUpperCase())
          .join(', ');
      if (activeServices) {
          addLog(`[MIRROR] Auto-sync to ${activeServices} complete.`);
      }
    }
  }, [status, setLastCheckIn, addLog, config.mirroring]);

  const resetRelay = useCallback(() => {
    setLastCheckIn(new Date());
    setStatus(RelayStatus.ARMED);
    setLogs(['[SYSTEM] Relay manually reset.']);
  }, [setLastCheckIn, addLog]);

  const toggleTestMode = useCallback(() => {
    setIsTestMode(prev => {
        addLog(`Test mode ${!prev ? 'activated' : 'deactivated'}.`);
        return !prev;
    });
  }, [addLog]);

  return {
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
    logs
  };
};