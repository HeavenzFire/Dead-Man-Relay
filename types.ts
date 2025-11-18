
export enum RelayStatus {
  ARMED = 'ARMED',
  DISARMED = 'DISARMED',
  TRIGGERED = 'TRIGGERED',
}

export interface Guardian {
  id: string;
  name: string;
  contact: string; // e.g., email or phone
}

export interface VaultItem {
  id: string;
  description: string;
  location: string; // e.g., git repo URL, file path
}

export interface MirroringConfig {
  enabled: boolean;
  services: {
    ipfs: boolean;
    arweave: boolean;
  };
}

export interface RelayConfig {
  inactivityPeriodDays: number;
  guardians: Guardian[];
  vaultItems: VaultItem[];
  mirroring: MirroringConfig;
}

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
}