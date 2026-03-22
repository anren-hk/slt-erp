import type { DefaultOptionType } from '@slt/base-ui';

export type WaybillListRef = {
  onWaybillListReload: () => void;
};

export type AddWaybillProps = {
  authId?: string;
  /**物流编码 */
  logisticsResourceNo?: string;
  /**用户物流id */
  userLogisticsId: string;
  /**电子面单id */
  id?: string;
  onReload: () => void;
};

export type WaybillListProps = {
  userLogisticsId?: string;
  /**物流编码 */
  logisticsResourceNo?: string;
};

export type LogisticsInfo = {
  /**物流名称 */
  logisticsName?: string;
  /**物流编码 */
  logisticsCode?: string;
  /**物流logo */
  logisticsLogoUrl?: string;
  /**物流类型 */
  logisticsTypeCaption?: string;
};

export type ConfigItem = {
  /**仓库 */
  warehouseList?: DefaultOptionType[];
  /**店铺 */
  shopList?: DefaultOptionType[];
  /**取号网点 */
  netSite: { title: string; value: string; key: string };
  /**关联店铺授权 */
  authorizationShop: { label: string; value: string };
};
