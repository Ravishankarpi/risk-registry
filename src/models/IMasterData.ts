export interface IMasterData {
  sources: string[];
  categories: string[];
  departments: string[];
  associatedThreats: string[];
  riskRatings: ('Critical' | 'High' | 'Medium' | 'Low')[];
  likelihoods: string[]; // "<score 1-5> - <label>", e.g. "4 - High"
  impacts: string[]; // "<score 1-5> - <label>", e.g. "5 - Critical"
  actionRequired: ('Mitigate' | 'Accept' | 'Transfer')[];
  riskStatuses: ('In Progress' | 'Accepted' | 'Closed' | 'Transferred')[];
}
