
import React, { useState, useCallback } from 'react';
import { RelayConfig, Guardian, VaultItem } from '../types';
import { PlusIcon, SaveIcon, TrashIcon, XMarkIcon } from './icons';

interface ConfigurationModalProps {
  config: RelayConfig;
  onSave: (newConfig: RelayConfig) => void;
  onClose: () => void;
}

const ConfigurationModal: React.FC<ConfigurationModalProps> = ({ config, onSave, onClose }) => {
  const [currentConfig, setCurrentConfig] = useState<RelayConfig>(config);

  const handleSave = useCallback(() => {
    onSave(currentConfig);
  }, [onSave, currentConfig]);

  const handleInactivityChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentConfig(prev => ({ ...prev, inactivityPeriodDays: parseInt(e.target.value, 10) }));
  }, []);

  const addGuardian = useCallback(() => {
    setCurrentConfig(prev => ({
      ...prev,
      guardians: [...prev.guardians, { id: Date.now().toString(), name: '', contact: '' }],
    }));
  }, []);

  const removeGuardian = useCallback((id: string) => {
    setCurrentConfig(prev => ({
      ...prev,
      guardians: prev.guardians.filter(g => g.id !== id),
    }));
  }, []);

  const updateGuardian = useCallback((id: string, field: 'name' | 'contact', value: string) => {
    setCurrentConfig(prev => ({
      ...prev,
      guardians: prev.guardians.map(g => (g.id === id ? { ...g, [field]: value } : g)),
    }));
  }, []);

  const addVaultItem = useCallback(() => {
    setCurrentConfig(prev => ({
      ...prev,
      vaultItems: [...prev.vaultItems, { id: Date.now().toString(), description: '', location: '' }],
    }));
  }, []);

  const removeVaultItem = useCallback((id: string) => {
    setCurrentConfig(prev => ({
      ...prev,
      vaultItems: prev.vaultItems.filter(v => v.id !== id),
    }));
  }, []);

  const updateVaultItem = useCallback((id: string, field: 'description' | 'location', value: string) => {
    setCurrentConfig(prev => ({
      ...prev,
      vaultItems: prev.vaultItems.map(v => (v.id === id ? { ...v, [field]: value } : v)),
    }));
  }, []);
  
  const handleMirroringEnabledChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentConfig(prev => ({
        ...prev,
        mirroring: { ...prev.mirroring, enabled: e.target.checked },
    }));
  }, []);

  const handleMirroringServiceChange = useCallback((service: 'ipfs' | 'arweave', isChecked: boolean) => {
      setCurrentConfig(prev => ({
          ...prev,
          mirroring: {
              ...prev.mirroring,
              services: { ...prev.mirroring.services, [service]: isChecked },
          },
      }));
  }, []);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <header className="flex justify-between items-center p-4 border-b border-gray-700">
          <h2 className="text-xl font-bold font-orbitron">Relay Configuration</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-700">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </header>
        
        <main className="p-6 space-y-6 overflow-y-auto">
          <div>
            <label htmlFor="inactivityPeriod" className="block text-sm font-medium text-gray-300">
              Inactivity Trigger Period (Days)
            </label>
            <input
              type="number"
              id="inactivityPeriod"
              value={currentConfig.inactivityPeriodDays}
              onChange={handleInactivityChange}
              className="mt-1 block w-full bg-gray-900 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-cyan-500 focus:border-cyan-500"
              min="1"
            />
          </div>

          <div className="space-y-3">
            <h3 className="text-lg font-semibold">Guardians</h3>
            {currentConfig.guardians.map((guardian) => (
              <div key={guardian.id} className="flex items-center gap-2 p-2 bg-black/30 rounded-md">
                <input type="text" placeholder="Name" value={guardian.name} onChange={(e) => updateGuardian(guardian.id, 'name', e.target.value)} className="flex-1 bg-gray-700 border-gray-600 rounded px-2 py-1 text-sm"/>
                <input type="text" placeholder="Contact (Email/ID)" value={guardian.contact} onChange={(e) => updateGuardian(guardian.id, 'contact', e.target.value)} className="flex-1 bg-gray-700 border-gray-600 rounded px-2 py-1 text-sm"/>
                <button onClick={() => removeGuardian(guardian.id)} className="p-1 text-red-500 hover:text-red-400"><TrashIcon className="w-5 h-5"/></button>
              </div>
            ))}
            <button onClick={addGuardian} className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1"><PlusIcon className="w-4 h-4"/> Add Guardian</button>
          </div>

          <div className="space-y-3">
            <h3 className="text-lg font-semibold">Vault Contents</h3>
            {currentConfig.vaultItems.map((item) => (
              <div key={item.id} className="flex items-center gap-2 p-2 bg-black/30 rounded-md">
                <input type="text" placeholder="Description" value={item.description} onChange={(e) => updateVaultItem(item.id, 'description', e.target.value)} className="flex-1 bg-gray-700 border-gray-600 rounded px-2 py-1 text-sm"/>
                <input type="text" placeholder="Location (URL/Path)" value={item.location} onChange={(e) => updateVaultItem(item.id, 'location', e.target.value)} className="flex-1 bg-gray-700 border-gray-600 rounded px-2 py-1 text-sm"/>
                <button onClick={() => removeVaultItem(item.id)} className="p-1 text-red-500 hover:text-red-400"><TrashIcon className="w-5 h-5"/></button>
              </div>
            ))}
            <button onClick={addVaultItem} className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1"><PlusIcon className="w-4 h-4"/> Add Vault Item</button>
          </div>

          <div className="space-y-3 pt-4 border-t border-gray-700/50">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Mirroring Protocol</h3>
                <label htmlFor="mirroringEnabled" className="flex items-center cursor-pointer group">
                    <span className="mr-3 text-sm font-medium text-gray-300 group-hover:text-white transition-colors">
                        {currentConfig.mirroring.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                    <div className="relative">
                        <input
                            type="checkbox"
                            id="mirroringEnabled"
                            className="sr-only peer"
                            checked={currentConfig.mirroring.enabled}
                            onChange={handleMirroringEnabledChange}
                        />
                        <div className="block bg-gray-600 w-14 h-8 rounded-full peer-checked:bg-cyan-600 transition-colors"></div>
                        <div className="absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform peer-checked:translate-x-full"></div>
                    </div>
                </label>
            </div>
            {currentConfig.mirroring.enabled && (
                <div className="p-3 bg-black/30 rounded-md space-y-2">
                    <p className="text-sm text-gray-400">Select decentralized storage services to mirror vault contents.</p>
                    <div className="flex items-center gap-6 pt-2">
                        <label className="flex items-center gap-2 cursor-pointer text-gray-200 hover:text-white">
                            <input
                                type="checkbox"
                                checked={currentConfig.mirroring.services.ipfs}
                                onChange={(e) => handleMirroringServiceChange('ipfs', e.target.checked)}
                                className="w-4 h-4 text-cyan-500 bg-gray-700 border-gray-600 rounded focus:ring-cyan-600"
                            />
                            <span>IPFS</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer text-gray-200 hover:text-white">
                            <input
                                type="checkbox"
                                checked={currentConfig.mirroring.services.arweave}
                                onChange={(e) => handleMirroringServiceChange('arweave', e.target.checked)}
                                className="w-4 h-4 text-cyan-500 bg-gray-700 border-gray-600 rounded focus:ring-cyan-600"
                            />
                            <span>Arweave</span>
                        </label>
                    </div>
                </div>
            )}
        </div>
        </main>

        <footer className="flex justify-end p-4 border-t border-gray-700">
          <button
            onClick={handleSave}
            className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-6 rounded-md flex items-center gap-2 transition-colors"
          >
            <SaveIcon className="w-5 h-5" />
            Save & Arm
          </button>
        </footer>
      </div>
    </div>
  );
};

export default ConfigurationModal;