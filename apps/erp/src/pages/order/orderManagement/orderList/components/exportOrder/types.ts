export type ExportCheckCallbackParams = {
  /**验证码 */
  code: string;
  /**手机号 */
  mobile?: string;
};

export type ExportCheckParams = {
  exportVerificationDTO: {
    verificationType: number; //短信验证固定传1
    smsCodeScene: number; //数据导出固定传9
  } & ExportCheckCallbackParams;
};

export type ExportFormParams = {
  /**导出范围 1：选中订单、2：查询条件 */
  orderRangeType: number;
  /**是否包含收货信息 1：不包含、2：包含*/
  includeReceiptInfo: number;
  /**组合商品 1：按组合导出、2：按组合明细导出*/
  bomExportType?: number;
};
