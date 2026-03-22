/**支付类型 */

export enum PayType {
  '月结' = 0,
  '现结' = 1,
  '到付' = 2,
}

/**网点配置 */
export enum NetSiteConfig {
  /**按仓库 */
  'ByWarehouse' = '1',
  /**按店铺 */
  'ByShop' = '2',
}

export const netSiteConfigOptions = [
  {
    key: NetSiteConfig.ByWarehouse,
    label: '按仓库',
  },
  {
    key: NetSiteConfig.ByShop,
    label: '按店铺',
  },
];

export const configListName = 'configList';
