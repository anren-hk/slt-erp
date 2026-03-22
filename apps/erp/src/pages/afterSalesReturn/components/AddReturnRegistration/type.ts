export interface LogisticsRecord {
  logisticsCompany: string;
  logisticsNumber: string;
  remark?: string;
  registrationTime: string;
  internalNum?: string;
}

interface TabItem {
  key: string;
  label: string;
  content: React.ReactNode;
}

export interface LogisticsListProps {
  tabItems: TabItem[];
  activeKey: string;
  onChange: (key: string) => void;
  getLogisticsList: (searchVal: string) => void;
}
