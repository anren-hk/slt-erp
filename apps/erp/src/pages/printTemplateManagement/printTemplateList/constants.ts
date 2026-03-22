export enum PrintTemplateType {
  /*物流打印模板 */
  'LogisticsTemplate' = '1',
  /*其他打印模板 */
  'OtherTemplate' = '2',
}

export const PrintTemplateTypeTabs = [
  {
    label: '物流打印模板',
    key: PrintTemplateType.LogisticsTemplate,
  },
  {
    label: '其他打印模板',
    key: PrintTemplateType.OtherTemplate,
  },
];

/**标准模板预览图片字段名 */
export const platformLogoUrlName = 'platformLogoUrl';

export const commonInputNumberProps = {
  addonAfter: 'mm',
  min: 1,
  max: 999,
  precision: 0,
};
