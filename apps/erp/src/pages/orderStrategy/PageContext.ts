import { createCtx } from '@slt/utils';

export interface OrderStrategyScreenContext {
  /**
   * 是否可以操作，免密登录的账户不可操作
   */
  isOperate: boolean;
}

const [useOrderStrategyScreenContext, OrderStrategyScreenContextProvider] =
  createCtx<OrderStrategyScreenContext>();

export { useOrderStrategyScreenContext, OrderStrategyScreenContextProvider };
