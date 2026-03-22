import {
  imgContactsGradient,
  imgDoubleCoinGradient,
  imgMallGradient,
  imgTruckGradient,
  mallBrowsingHistory,
  promotionMall,
} from '@slt/utils';

export enum DimonsionTabKey {
  '按商品' = '1',
  '按规格' = '2',
}

export enum EntryButtonKey {
  '联系人' = 1,
  '分销运费' = 2,
  '分销控价' = 3,
  '商城预览' = 4,
  '推广商城' = 5,
  '商城浏览记录' = 6,
}

export const entryButtonList: Array<{
  key: EntryButtonKey;
  label: string;
  icon: string;
}> = [
  {
    key: EntryButtonKey['联系人'],
    label: '联系人',
    icon: imgContactsGradient,
  },
  {
    key: EntryButtonKey['分销运费'],
    label: '分销运费',
    icon: imgTruckGradient,
  },
  {
    key: EntryButtonKey['分销控价'],
    label: '分销控价',
    icon: imgDoubleCoinGradient,
  },
  {
    key: EntryButtonKey['商城预览'],
    label: '商城预览',
    icon: imgMallGradient,
  },
];

export const mallPromotionButtonList: Array<{
  key: EntryButtonKey;
  label: string;
  icon: string;
}> = [
  {
    key: EntryButtonKey['推广商城'],
    label: '推广商城',
    icon: promotionMall,
  },
  {
    key: EntryButtonKey['商城浏览记录'],
    label: '商城浏览记录',
    icon: mallBrowsingHistory,
  },
];

export const tableSelectAlertMsg = '请勾选商品数据';

export enum BatchDelistOption {
  '仅下架商品' = '1',
  '下架商品并停止供货' = '2',
}

export enum promotionChannelsTypeEnum {
  binding = 1,
  cooperate = 2,
}

export const promotionChannelsOptions = [
  {
    label: '绑定推广渠道',
    value: promotionChannelsTypeEnum.binding,
    tips: '勾选后，分享出去的链接自带该推广渠道的业务员和联系电话信息，如果是新邀请的分销商，则在合作成功后，该分销商会自动和该业务员建立绑定关系',
  },
  {
    label: '合作需要二次审核',
    value: promotionChannelsTypeEnum.cooperate,
    tips: '勾选后，客户通过邀请链接【接受邀请】后，还需要在【客户管理】中审核接受邀请的客户，待审核同意，才会达成合作关系（未勾选时，则客户通过邀请链接【接受邀请】后，直接达成合作关系）',
  },
];

export enum promotionContentTypeEnum {
  推广商城 = 1,
  推广商品 = 2,
}

export const promotionContentOptions = [
  {
    label: '推广商城',
    value: promotionContentTypeEnum.推广商城,
  },
  {
    label: '推广商品',
    value: promotionContentTypeEnum.推广商品,
  },
];
