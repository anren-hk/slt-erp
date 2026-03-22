import { enumToOptions, PlatformTypeEnum } from '@slt/utils';
import { StoreGoodsDownLoadItemType } from '@/constants/common';

/** 时间类型枚举 */
export enum TimeTypeEnum {
  /** 按创建时间下载 */
  CREATE_TIME = 1,
  /** 按更新时间下载 */
  UPDATE_TIME = 2,
  /** 全部商品 */
  ALL_GOODS = 3,
}

/** 视频号小店时间类型枚举 */
export enum WxTimeTypeEnum {
  '售卖商品' = 3,

  '非卖品（赠品）' = 4,
}

/**
 * 店铺下载规则
 */
const downloadRules: Array<{
  /** 平台类型 */
  platformType: number;
  /** 时间限制天数 */
  limitDays?: number;
  /** 排除的商品状态类型 */
  excludeType?: number[];
  /** 支持的时间类型 */
  supportedTimeTypes?: TimeTypeEnum[];
  /** 默认时间类型 */
  defaultTimeType: TimeTypeEnum | WxTimeTypeEnum;
}> = [
  {
    /** 淘宝/天猫 */
    platformType: PlatformTypeEnum.淘宝,
    supportedTimeTypes: [TimeTypeEnum.UPDATE_TIME],
    defaultTimeType: TimeTypeEnum.UPDATE_TIME,
  },
  {
    /** 天猫 */
    platformType: PlatformTypeEnum.天猫,
    supportedTimeTypes: [TimeTypeEnum.UPDATE_TIME],
    defaultTimeType: TimeTypeEnum.UPDATE_TIME,
  },
  {
    /** 京东 */
    platformType: PlatformTypeEnum.京东,
    supportedTimeTypes: [TimeTypeEnum.CREATE_TIME, TimeTypeEnum.UPDATE_TIME],
    defaultTimeType: TimeTypeEnum.UPDATE_TIME,
    excludeType: [StoreGoodsDownLoadItemType.仓库中待上架的商品],
  },
  {
    /** 拼多多 */
    platformType: PlatformTypeEnum.拼多多,
    supportedTimeTypes: [TimeTypeEnum.CREATE_TIME],
    defaultTimeType: TimeTypeEnum.CREATE_TIME,
    //1.8从7改成了30
    limitDays: 30,
    excludeType: [StoreGoodsDownLoadItemType.仓库中已售完的商品],
  },
  {
    /** 抖音 */
    platformType: PlatformTypeEnum.抖音,
    supportedTimeTypes: [TimeTypeEnum.CREATE_TIME, TimeTypeEnum.UPDATE_TIME],
    defaultTimeType: TimeTypeEnum.UPDATE_TIME,
    excludeType: [StoreGoodsDownLoadItemType.仓库中已售完的商品],
  },
  {
    /** 快手 */
    platformType: PlatformTypeEnum.快手,
    defaultTimeType: TimeTypeEnum.ALL_GOODS,
    excludeType: [
      StoreGoodsDownLoadItemType.仓库中待上架的商品,
      StoreGoodsDownLoadItemType.仓库中已售完的商品,
    ],
  },
  {
    /** 小红书 */
    platformType: PlatformTypeEnum.小红书,
    supportedTimeTypes: [TimeTypeEnum.CREATE_TIME, TimeTypeEnum.UPDATE_TIME],
    defaultTimeType: TimeTypeEnum.UPDATE_TIME,
    excludeType: [StoreGoodsDownLoadItemType.仓库中已售完的商品],
  },
  {
    /** 有赞 */
    platformType: PlatformTypeEnum.有赞,
    supportedTimeTypes: [TimeTypeEnum.CREATE_TIME, TimeTypeEnum.UPDATE_TIME],
    defaultTimeType: TimeTypeEnum.UPDATE_TIME,
    excludeType: [StoreGoodsDownLoadItemType.仓库中已售完的商品],
  },
  {
    /** 快团团 */
    platformType: PlatformTypeEnum.快团团,
    supportedTimeTypes: [TimeTypeEnum.CREATE_TIME, TimeTypeEnum.UPDATE_TIME],
    defaultTimeType: TimeTypeEnum.UPDATE_TIME,
    limitDays: 180,
    excludeType: [
      StoreGoodsDownLoadItemType.仓库中待上架的商品,
      StoreGoodsDownLoadItemType.仓库中已售完的商品,
    ],
  },
  {
    /** 淘工厂 */
    platformType: PlatformTypeEnum.淘工厂,
    defaultTimeType: TimeTypeEnum.ALL_GOODS,
    excludeType: [StoreGoodsDownLoadItemType.仓库中已售完的商品],
  },
  {
    /** 微店 */
    platformType: PlatformTypeEnum.微店,
    supportedTimeTypes: [TimeTypeEnum.UPDATE_TIME],
    defaultTimeType: TimeTypeEnum.UPDATE_TIME,
    excludeType: [StoreGoodsDownLoadItemType.仓库中已售完的商品],
  },
  {
    /** 视频号小店 */
    platformType: PlatformTypeEnum.视频号小店,
    defaultTimeType: WxTimeTypeEnum.售卖商品,
    excludeType: [StoreGoodsDownLoadItemType.仓库中已售完的商品],
  },
  {
    /** 百度优选 */
    platformType: PlatformTypeEnum.百度优选,
    defaultTimeType: TimeTypeEnum.ALL_GOODS,
    excludeType: [
      StoreGoodsDownLoadItemType.仓库中待上架的商品,
      StoreGoodsDownLoadItemType.仓库中已售完的商品,
    ],
  },
  {
    /** 孔夫子 */
    platformType: PlatformTypeEnum.孔夫子,
    supportedTimeTypes: [TimeTypeEnum.CREATE_TIME, TimeTypeEnum.ALL_GOODS],
    defaultTimeType: TimeTypeEnum.CREATE_TIME,
    excludeType: [StoreGoodsDownLoadItemType.仓库中已售完的商品],
  },
];

/** 商品状态 */
const downloadTypeList = enumToOptions(StoreGoodsDownLoadItemType, [
  StoreGoodsDownLoadItemType.按链接或ID下载的商品,
]) as { label: string; value: number }[];

/** 时间类型选项 */
const timeTypeOptions = [
  {
    value: TimeTypeEnum.CREATE_TIME,
    label: '按创建时间下载',
  },
  {
    value: TimeTypeEnum.UPDATE_TIME,
    label: '按更新时间下载',
  },
  {
    value: TimeTypeEnum.ALL_GOODS,
    label: '全部商品',
  },
];

export const getDownloadRules = (platformType: number) => {
  const target = downloadRules.find(
    (item) => item.platformType === platformType,
  );

  if (!target) {
    return {
      supportedTimeTypes: [TimeTypeEnum.UPDATE_TIME, TimeTypeEnum.ALL_GOODS],
      defaultTimeType: TimeTypeEnum.UPDATE_TIME,
      timeTypeOptions: timeTypeOptions.filter(
        (option) => option.value === TimeTypeEnum.UPDATE_TIME,
      ),
      limitDays: 0,
      list: downloadTypeList,
    };
  }

  const {
    limitDays = 0,
    excludeType = [],
    supportedTimeTypes,
    defaultTimeType,
  } = target;

  return {
    supportedTimeTypes,
    defaultTimeType,
    timeTypeOptions:
      platformType === (PlatformTypeEnum.视频号小店 as number)
        ? enumToOptions(WxTimeTypeEnum)
        : timeTypeOptions.filter((option) =>
            [...(supportedTimeTypes ?? []), TimeTypeEnum.ALL_GOODS]?.includes(
              option.value,
            ),
          ),
    limitDays,
    list: downloadTypeList.filter((item) => !excludeType.includes(item.value)),
  };
};
