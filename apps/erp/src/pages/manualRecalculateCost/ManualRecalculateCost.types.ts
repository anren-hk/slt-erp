/** 手动核算状态 */
export enum CalculationStatus {
  /** 初始化 */
  Init = 'init',
  /** 检查到异常 */
  CheckError = 'checkError',
  /** 核算中 */
  Calculating = 'calculating',
  /** 核算完成 */
  Finished = 'finished',
}

export enum CheckLimitedResultType {
  '存在重算任务' = 200,
  '无需重算' = 300,
}
