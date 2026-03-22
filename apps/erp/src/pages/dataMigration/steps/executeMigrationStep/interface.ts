import type { MigrationListItem } from '../../types';

interface IExecuteMigrationStepProps {
  moduleData: MigrationListItem[];
  isAllSuccess: boolean;
}

export type { IExecuteMigrationStepProps, MigrationListItem };
