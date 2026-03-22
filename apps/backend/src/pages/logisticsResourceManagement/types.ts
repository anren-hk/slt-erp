import type { ProductTypeItemDTO } from '@slt/services';
import type { CodeType } from './constants';

export type AddLogisticsResourceProps = {
  authId?: string;
  id?: string;
  onReload: () => void;
};

export type AddCodeProps = {
  authId?: string;
  /**物流资源id */
  logisticsResourcesId?: string;
  type: CodeType;
  onReload: () => void;
};

/**平台发货代码、电子面单代码列表 */
export type CodeTableListProps = {
  /**选择物流资源id */
  logisticsResourcesId?: string;
};

/**店铺列表 */
export type ProductTypeListProps = CodeTableListProps & {
  /**电子面单代码id */
  waybillCodeId?: string;
};

export type AddProductTypeProps = {
  authId?: string;
  id?: string;
  detailInfo?: ProductTypeItemDTO;
  onReload: () => void;
} & ProductTypeListProps;

export type CodeFormItems = {
  /**平台类型名称 */
  platformName?: string;
  platformTypeId?: string;
  /**发货代码 */
  platformShippingCode?: string;
  /**面单渠道名称 */
  waybillChannelName?: string;
  /**面单代码 */
  waybillChannelCode?: string;
  /**平台类型名称 */
  platformInfo: {
    label: string;
    value: string;
  };
  /**面单渠道 */
  waybillChannelInfo: {
    label: string;
    value: string;
  };
};

export type ProductTypeFormItems = {
  /**产品类型类型 */
  productName: string;
  /**产品类型代码 */
  productCode: string;
};
