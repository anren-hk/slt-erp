import { Flex, Tag, Tooltip } from '@slt/base-ui';
import { parseJSON, type CommonRecord } from '@slt/base-utils';
import {
  UserTagType,
  type DistributorExtraType,
  type SupplierExtraType,
  type TagInfoListDTO,
} from '@slt/services';
import type { MerchantSourceTypeEnum } from '@slt/utils';
import { getMerchantType } from './merchant';
import clsx from 'clsx';

enum CommodityType {
  '自由' = 1,
  '组合' = 2,
}

enum DistributionType {
  '自由' = 1,
  '分销' = 2,
}

/** 获取客户/供应商类型tag */
export const getTagByUserType = (options: {
  type?: UserTagType;
  collaborateTagTip?: string;
  shopTagTip?: string;
  tagClassName?: string;
}) => {
  const { type, collaborateTagTip, shopTagTip, tagClassName } = options;
  if (type === UserTagType.协同) {
    const TagEle = (
      <Tag
        color="blue"
        className={clsx('pe-xxs ps-xxs text-[11px] leading-snug', tagClassName)}
      >
        协同
      </Tag>
    );
    if (collaborateTagTip) {
      return <Tooltip title={collaborateTagTip}>{TagEle}</Tooltip>;
    }
    return TagEle;
  }
  if (type === UserTagType.店铺) {
    const TagEle = (
      <Tag
        color="red"
        className={clsx('pe-xxs ps-xxs text-[11px] leading-snug', tagClassName)}
      >
        店铺
      </Tag>
    );
    if (shopTagTip) {
      return <Tooltip title={shopTagTip}>{TagEle}</Tooltip>;
    }
    return TagEle;
  }
  return;
};

/**
 * @Desc: 获取商品类型tag
 * @param {CommodityType} commodityType 商品类型
 * @param {DistributionType} distributionType 分销类型
 */
export const getTagByGoodsType = (
  commodityType?: number,
  distributionType?: number,
) => {
  if (commodityType === CommodityType.组合) {
    if (distributionType === DistributionType.分销) {
      return (
        <Flex>
          <Tag color="blue">组合</Tag>
          <Tag color="blue">分销</Tag>
        </Flex>
      );
    }
    return <Tag color="red">组合</Tag>;
  }
  if (distributionType === DistributionType.分销) {
    return <Tag color="blue">分销</Tag>;
  }
  return null;
};

export type TagSelectType = CommonRecord & {
  extra?: SupplierExtraType | DistributorExtraType | string;
  billSynergy?: boolean;
  source?: MerchantSourceTypeEnum;
};

/**
 * @Desc: 根据下拉选择的值，获取对应的协同tag
 *  @param {CommonRecord} option 下拉选择的值
 * @param {string} collaborateTagTip 协同tag的提示信息
 * @param {string} shopTagTip 店铺tag的提示信息
 * @return {JSX.Element} tag
 */
export const getTagBySelect = (options: {
  option?: TagSelectType;
  collaborateTagTip?: string;
  shopTagTip?: string;
  /** 是否是下拉tag */
  isSelectTag?: boolean;
}) => {
  const { option, collaborateTagTip, shopTagTip, isSelectTag = true } = options;
  const { extra, billSynergy, source } = option || {};

  let extraOptions: DistributorExtraType;
  if (extra) {
    if (typeof extra === 'string') {
      extraOptions = parseJSON<DistributorExtraType>(extra, 'object');
    } else {
      extraOptions = extra;
    }
  } else {
    extraOptions = {
      billSynergy,
      source,
    };
  }

  const type = getMerchantType(extraOptions);
  return getTagByUserType({
    type,
    collaborateTagTip,
    shopTagTip,
    tagClassName: isSelectTag ? undefined : 'm-0',
  });
};

/**订单-虚拟发货标签 */
export const getVirtualDeliveryTag = (tagInfoList?: TagInfoListDTO[]) =>
  tagInfoList?.find(
    (item) => item?.type === 10 && item?.productTagName === '虚拟发货',
  );
