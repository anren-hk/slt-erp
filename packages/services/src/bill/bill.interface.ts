export type BillBillNoRepeatedParams = {
  /**单据id，编辑保存时需要 */
  id?: string;
  /**单据编号 */
  billNo: string;
  /**单据类型 */
  businessType: string;
};

export type BillBillGoodsImportTaskCreateParams = {
  /**单据类型 */
  billType: string;
  fileUrl: string;
  /**最大支持导入行数(表单限制1000条，如果用户已经选择了5个商品，那这个地方就要用1000-5 传995) */
  supportMaxSize: number;
};

export type BillBillGoodsImportTaskResultParams = {
  /**导入任务id */
  taskId: string;
  /**单据类型 */
  billType: string;
};

export interface BillBillGoodsImportTaskResultDTO {
  /**
   * 导入状态
   * 1: 进行中
   * 2: 已结束
   * 3: 执行过程中遇到错误（通常为代码错误）
   */
  status: number;

  /**
   * 导入总数
   */
  totalNum: number;

  /**
   * 导入成功数
   */
  successNum: number;

  /**
   * 导入失败数
   */
  failNum: number;

  /**
   * 失败数据文件地址（可为空，例如初始阶段或无失败数据时）
   */
  failFileUrl?: string;

  /**
   * 执行过程中发生的错误信息（当 status = 3 时可用）
   */
  execErrorMsg?: string;
  /**导入成功数据列表 */
  successList: BillGoodsImportListDTO[];
}

export type BillGoodsImportListDTO = {
  /**数据在excel中的行号，前端可以无视 */
  rowNumber: number;
  /**商品id */
  goodsId: string;
  /**商品编码 */
  goodsCode: string;
  /**商品名称 */
  goodsName: string;
  /**规格id */
  skuId: string;
  /**规格编码 */
  skuCode: string;
  /**规格名称 */
  skuName: string;
  /**备注 */
  remark?: string;
  /**数量 */
  num: string;
  /**折前单价 */
  costPrice?: number;
  /**折扣 */
  discount?: number;
  /**是否是组合品 */
  isBom: boolean;
  /**是否是赠品 */
  isGift: boolean;
  /**子商品占比 */
  apportionmentRatio?: number;
  subGoodsList?: BillGoodsImportListDTO[];
  /**商品编码 */
  goodsNo?: string;
  /**规格id */
  id?: string;
  /**规格名称 */
  goodsSkuName?: string;
  /**规格编码 */
  goodsSkuNo?: string;
  /**数量 */
  goodsNum?: number;
  /**折前单价*/
  costAmount?: number;
};
