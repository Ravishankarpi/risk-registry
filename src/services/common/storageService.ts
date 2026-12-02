import { IRiskItem, IMasterData, IReminderConfig } from '../../models';
import { INITIAL_RISKS, INITIAL_MASTER_DATA, INITIAL_REMINDER_CONFIG, GENERATED_MOCK_PREFIX } from '../mockSeedData';

const STORAGE_KEYS = {
  RISKS: 'qf_risk_items_v1',
  MASTER_DATA: 'qf_master_data_v1',
  REMINDER_CONFIG: 'qf_reminder_config_v1',
};

const GENERATED_MOCK_RISKS = INITIAL_RISKS.filter((risk) => risk.id.startsWith(GENERATED_MOCK_PREFIX));

export class StorageService {
  public static getRisks(): IRiskItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.RISKS);
      if (data) {
        const risks: IRiskItem[] = JSON.parse(data);
        const generatedCount = risks.filter((risk) => risk.id.startsWith(GENERATED_MOCK_PREFIX)).length;
        if (generatedCount > GENERATED_MOCK_RISKS.length) {
          const preserved = risks.filter((risk) => !risk.id.startsWith(GENERATED_MOCK_PREFIX));
          const limited = [...preserved, ...GENERATED_MOCK_RISKS];
          this.saveRisks(limited);
          console.info(`Replaced ${generatedCount} generated mock risks with ${GENERATED_MOCK_RISKS.length}; preserved ${preserved.length} other records.`);
          return limited;
        }
        return risks;
      }
    } catch (e) {
      console.error('Error reading risks from localStorage', e);
    }
    this.saveRisks(INITIAL_RISKS);
    return INITIAL_RISKS;
  }

  public static saveRisks(risks: IRiskItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.RISKS, JSON.stringify(risks));
    } catch (e) {
      console.error('Error saving risks to localStorage', e);
    }
  }

  public static getMasterData(): IMasterData {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MASTER_DATA);
      if (data) {
        // Merge with defaults so master lists added in later versions exist for previously saved data
        return { ...INITIAL_MASTER_DATA, ...JSON.parse(data) };
      }
    } catch (e) {
      console.error('Error reading master data from localStorage', e);
    }
    this.saveMasterData(INITIAL_MASTER_DATA);
    return INITIAL_MASTER_DATA;
  }

  public static saveMasterData(data: IMasterData): void {
    try {
      localStorage.setItem(STORAGE_KEYS.MASTER_DATA, JSON.stringify(data));
    } catch (e) {
      console.error('Error saving master data to localStorage', e);
    }
  }

  public static getReminderConfig(): IReminderConfig {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.REMINDER_CONFIG);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.error('Error reading reminder config from localStorage', e);
    }
    this.saveReminderConfig(INITIAL_REMINDER_CONFIG);
    return INITIAL_REMINDER_CONFIG;
  }

  public static saveReminderConfig(config: IReminderConfig): void {
    try {
      localStorage.setItem(STORAGE_KEYS.REMINDER_CONFIG, JSON.stringify(config));
    } catch (e) {
      console.error('Error saving reminder config to localStorage', e);
    }
  }

  public static resetAllData(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.RISKS);
      localStorage.removeItem(STORAGE_KEYS.MASTER_DATA);
      localStorage.removeItem(STORAGE_KEYS.REMINDER_CONFIG);
      this.saveRisks(INITIAL_RISKS);
      this.saveMasterData(INITIAL_MASTER_DATA);
      this.saveReminderConfig(INITIAL_REMINDER_CONFIG);
    } catch (e) {
      console.error('Error resetting demo data', e);
    }
  }
}
