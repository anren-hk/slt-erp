export type OmsOrderExceptionDTO = {
  /** 订单异常id */
  id: string;
  /** 订单异常名称 */
  exceptionName: string;
  /** 异常优先级 */
  exceptionOrder: number;
};

export type OmsOrderExceptionSpecifiedDTO = {
  /** 系统异常 */
  systemExceptionList: OmsOrderExceptionDTO[];
  /** 自定义异常(后端拼写) */
  custonExceptionList: OmsOrderExceptionDTO[];
};

/** 批量修改订单自定义异常优先级(传exceptionName时为编辑自定义异常) */
export type BatchUpdateOrderExceptionParams = {
  id: string;
  exceptionOrder: number;
  exceptionName?: string;
}[];
