export interface IFailedMigrationItem {
  key: string;
  id: string | number;
  businessType: string;
  failedReason: string;
  success: boolean;
  details: {
    code: string;
    name: string;
  }[];
  businessNo: string;
}
