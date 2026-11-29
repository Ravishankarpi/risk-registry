import { IMasterData } from '../../models';
import { StorageService } from '../common/storageService';
import { parseRiskScore } from './riskRatingService';

// Likelihood/Impact options must carry their 1-5 score prefix ("4 - High") so the rating can be calculated
const isScoredField = (field: keyof IMasterData): boolean => field === 'likelihoods' || field === 'impacts';

export class MasterDataService {
  public static getMasterData(): IMasterData {
    return StorageService.getMasterData();
  }

  public static addItem(field: keyof IMasterData, value: string): boolean {
    if (!value || !value.trim()) return false;
    if (isScoredField(field) && parseRiskScore(value) === null) return false;
    const data = StorageService.getMasterData();
    const list = data[field] as string[];
    if (list.includes(value.trim())) return false;

    list.push(value.trim());
    StorageService.saveMasterData(data);
    return true;
  }

  public static updateItem(field: keyof IMasterData, oldValue: string, newValue: string): boolean {
    if (!newValue || !newValue.trim()) return false;
    if (isScoredField(field) && parseRiskScore(newValue) === null) return false;
    const data = StorageService.getMasterData();
    const list = data[field] as string[];
    const index = list.indexOf(oldValue);
    if (index === -1) return false;

    list[index] = newValue.trim();
    StorageService.saveMasterData(data);
    return true;
  }

  public static removeItem(field: keyof IMasterData, value: string): boolean {
    const data = StorageService.getMasterData();
    const list = data[field] as string[];
    const index = list.indexOf(value);
    if (index === -1) return false;

    list.splice(index, 1);
    StorageService.saveMasterData(data);
    return true;
  }
}
