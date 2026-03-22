import type { RefObject } from 'react';
import type { FormInstance } from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import type { OrderFinanceStatisticsPageDTO } from '@slt/services';
import { createCtx } from '@slt/utils';
import type { QueryFormValues } from '../types';

export interface OrderSaleStatisticsContext {
  tableRef: RefObject<BizTableRef<OrderFinanceStatisticsPageDTO>>;
  form: FormInstance<QueryFormValues>;
}

const [useOrderSaleStatisticsContext, OrderSaleStatisticsContextProvider] =
  createCtx<OrderSaleStatisticsContext>();

export { useOrderSaleStatisticsContext, OrderSaleStatisticsContextProvider };
