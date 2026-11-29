import { IReminderConfig } from '../../models';
import { StorageService } from '../common/storageService';

export class ConfigService {
  public static getConfig(): IReminderConfig {
    return StorageService.getReminderConfig();
  }

  public static saveConfig(config: IReminderConfig): void {
    StorageService.saveReminderConfig(config);
  }

  public static updateIntervals(intervals: number[]): void {
    const cfg = StorageService.getReminderConfig();
    cfg.intervalsInDays = intervals;
    StorageService.saveReminderConfig(cfg);
  }
}
