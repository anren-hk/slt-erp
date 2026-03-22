import type { ButtonProps, RadioChangeEvent } from '@slt/base-ui';
import type { PlatformTypeDetail } from '@slt/services';
import type { ReactElement } from 'react';
import type { BasicShopType, ShopAuthStatus } from './constants';

export type AddShopModalProps = {
  authId?: string;
  trigger?: (onClick: () => void) => ReactElement;
  id?: string;
  /**创建店铺类型 1：普通店铺 、2：面单店铺 */
  basicShopType: BasicShopType;
  /**平台类型list */
  shopTypeList?: SelectedPlatformTypeDetail[];
  onReload: () => void;
  triggerButtonProps?: ButtonProps;
  /**是否是线下店铺 */
  isOfflineShop?: boolean;
};

export type SelectedPlatformTypeDetail = PlatformTypeDetail & {
  mappingPlatformTypeCode: string;
  mappingPlatformTypeValue: string;
  mappingPlatformTypeName: string;
};

export type ShopAuthorizationProps = {
  /**创建店铺类型 1：普通店铺 、2：面单店铺 */
  basicShopType: BasicShopType;
  /**平台类型 */
  selectedPlatformType?: Partial<SelectedPlatformTypeDetail>;
  shopTypeList?: SelectedPlatformTypeDetail[];
  onPlatformTypeChange: (value: number | string) => void;
};

export type ShopTitleInfo = {
  /**平台logo */
  shopLogo?: string;
  /**平台名称 */
  shopName?: string;
  /**授权状态 */
  authStatus?: ShopAuthStatus;
  /**授权状态中文 */
  authStatusDesc?: string;
  /**授权到期时间 */
  authExpireTime?: string;
};

export type FormValues = {
  /**启用 */
  enable?: boolean;
  /**店铺名称 */
  shopName?: string;
  /**店铺简名 */
  shortName?: string;
  /**默认仓库 */
  warehouseInfo?: { label: string; value: string };
  /**默认物流 */
  expressInfo?: { label: string; value: string };
  /**默认收款账户 */
  settleAccountId?: string;
  /**默认付款账户 */
  paySettleAccountId?: string;
  /**店铺备注 */
  remark?: string;
  /**平台店铺名称*/
  extShopId?: string;
  /**平台店铺账号/ID */
  extShopName?: string;
  /**发件人姓名*/
  deliverName?: string;
  /**发件人手机*/
  deliverMobile?: string;
  /**发件人地址*/
  address?: string;
  /**详细地址*/
  deliverDetailAddress?: string;
  /**自动下载店铺商品 */
  itemDownloadStatus?: boolean;
  /**自动下载供货商商品 */
  supplyItemDownloadStatus?: boolean;
  /**自动同步库存 */
  stockSyncStatus?: boolean;
  /**自动下载店铺订单 */
  orderDownloadStatus?: boolean;
  /**下载厂家代发订单 */
  vendorProxyOrderDownloadStatus?: boolean;
  /**自动下载供货商订单 */
  supplyOrderDownloadStatus?: boolean;
  /**下载团长未支付订单（先货后款模式) */
  deliveryBeforePayStatus?: boolean;
  /**自动预发货 */
  autoDeliver?: boolean;
  /**预发货节点 */
  deliverPoint?: string;
  /**订单付款后超过多少小时自动发货 */
  afterPaidTime?: number;
  /**订单距离截止发货时间多少小时自动发货 */
  beforeDeadlineTime?: number;
  /**自动下载店铺售后单 */
  afterSaleOrderDownloadStatus?: boolean;
  /**自动下载供货商售后单 */
  supplyAfterSaleOrderDownloadStatus?: boolean;
};
