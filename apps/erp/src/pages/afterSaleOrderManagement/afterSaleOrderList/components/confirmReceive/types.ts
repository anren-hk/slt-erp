import type { CommonRecord } from '@slt/base-utils';

import type { BizTableRef } from '@slt/biz-ui';

export interface ConfirmReceiveProps {
  tableRef: React.RefObject<BizTableRef<CommonRecord>>;
  onConfirm?: (ids: string[]) => void;
  onCancel?: () => void;
  open?: boolean;
  loading?: boolean;
  trigger?: React.ReactNode;

  authId?: string;
}
