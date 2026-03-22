import type { FormInstance } from '@slt/base-ui';
import type { MigrationType } from '../../types';

export interface ISelectDataStepProps {
  form: FormInstance;
  onFinish: (values: { modules: string[] }) => void;
  moduleMap: Record<string, string>;
}

export interface IModuleDataItem {
  key: string;
  type: MigrationType;
  oldModule: string;
  newModule: string;
  viewUrl: string;
  migrationRule: string;
  dependencies?: MigrationType[];
}
