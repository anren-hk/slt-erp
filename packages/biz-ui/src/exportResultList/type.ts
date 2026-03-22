/**导出查询接口参数 */
export type ExportForm = {
  /**导出类型 */
  taskType: number;
  /** 业务类型 */
  businessTypeList?: number[];
  /** 开始时间 */
  startTime?: string;
  /** 结束时间 */
  endTime?: string;
  /**  导出结果*/
  taskStatus?: string;
};
