export const expressTableId = 'logisticsResourceList';

/**物流logo字段名 */
export const logisticsLogoName = 'logisticsLogoUrl';

export const logisticsTypeOptions = [
  {
    label: '加盟',
    value: 1,
  },
  {
    label: '直营',
    value: 2,
  },
];

export enum CodeType {
  /**平台发货代码 */
  DeliveryCode = '1',
  /**电子面单代码 */
  ExpressCode = '2',
}

export const CodeTypeOptions = [
  {
    label: '平台发货代码',
    key: CodeType.DeliveryCode,
  },
  {
    label: '电子面单代码',
    key: CodeType.ExpressCode,
  },
];
