import type { BizTableRef } from '@slt/biz-ui';
import type { PlatformStatementPageDataDTO } from '@slt/services';
import type { RefObject } from 'react';

export enum AppendFlagEnum {
  Cover = 0,
  Append = 1,
}

export type BatchAddCustomRemarkProps = {
  tableRef: RefObject<BizTableRef<PlatformStatementPageDataDTO>>;
};

export type AddRemarkFormValues = {
  appendFlag: AppendFlagEnum;
  remark: string;
};

export type AddRemarkOperateType = 'select' | 'query';
