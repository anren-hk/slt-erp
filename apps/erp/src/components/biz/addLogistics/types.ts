import type { UserLogisticsDTO } from '@slt/services';
import type { ReactElement } from 'react';

export type AddLogisticsProps = {
  authId?: string;
  id?: string;
  record?: UserLogisticsDTO;
  onReload: () => void;
  addTrigger?: (onClick: () => void) => ReactElement;
};
