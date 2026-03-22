export enum LeftNoticeType {
  全部 = '0',
  图书标品更新 = '1',
  平台下架 = '2',
  分销合作申请 = '3',
  同步发货失败 = '4',
  印刷协同 = '5',
  资金服务 = '6',
}

export enum RightNoticeType {
  全部 = '0',
  未读 = '1',
  已读 = '2',
}

export const leftNoticeTypeArray = [
  { key: LeftNoticeType.全部, label: '全部' },
  { key: LeftNoticeType.图书标品更新, label: '图书标品更新' },
  { key: LeftNoticeType.平台下架, label: '平台下架' },
  { key: LeftNoticeType.分销合作申请, label: '分销合作申请' },
  { key: LeftNoticeType.同步发货失败, label: '同步发货失败' },
  { key: LeftNoticeType.印刷协同, label: '印刷协同' },
  { key: LeftNoticeType.资金服务, label: '资金服务' },
];

export const rightNoticeTypeArray = [
  {
    label: '未读',
    key: '1',
  },
  {
    label: '已读',
    key: '2',
  },
  {
    label: '全部',
    key: '0',
  },
];

export const routeInfo = [
  {
    tabName: '供应商管理',
    route: '/supplierMgmt',
    deconstruction: true,
    key: 'quickQuery',
  },
  {
    tabName: '客户管理',
    route: '/distributorMgmt',
    deconstruction: true,
    key: 'quickQuery',
  },
  {
    tabName: '平台铺货资料',
    route: '/goodsStoreInfo',
    deconstruction: false,
    key: 'materialCodes',
  },
  {
    tabName: '订单处理',
    route: '/orderManagement',
    deconstruction: false,
    key: 'saleOrderIdList',
  },
  {
    tabName: '标品更新',
    route: '/standardProductUpdate',
    deconstruction: false,
    key: '',
  },
  {
    tabName: '标品引用',
    route: '/standardProductReference',
    deconstruction: false,
    key: '',
  },
  {
    tabName: '印刷申请单',
    route: '/printingApplyForSheet',
    deconstruction: true,
    key: 'billNo',
  },
  {
    tabName: '印刷通知单',
    route: '/printingNotifySheet',
    deconstruction: true,
    key: 'billNo',
  },
  {
    tabName: '易投流',
    route: '/easyCasting',
    deconstruction: true,
    key: '',
  },
];

export type RouteInfo = {
  tabName: string;
  route: string;
  deconstruction: boolean;
  key: string;
};

export enum Icon {
  '图书标品更新' = 'icon-icon_pingtaixiajia',
  '平台下架' = 'icon-icon_biaopingengxin',
  '分销合作申请' = 'icon-icon_hezuoshenqing',
  '同步发货失败' = 'icon-icon_fahuoshibai',
  '印刷协同' = 'icon-icon_yinshuaxietong',
}

export enum MessageTitleEnum {
  商品引用的官方标品更新通知 = 1,
  准图书类商品的官方标品引用通知 = 2,
  平台下架通知 = 3,
  供应商申请合作通知 = 4,
  供应商同意合作通知 = 5,
  供应商拒绝合作通知 = 6,
  供应商终止合作通知 = 7,
  分销商申请合作通知 = 8,
  分销商同意合作通知 = 9,
  分销商拒绝合作通知 = 10,
  分销商终止合作通知 = 11,
  订单同步发货失败 = 12,
  印刷接单提醒 = 13,
  印刷通知单报价已确认 = 14,
  印刷通知单报价已拒绝 = 15,
  印刷通知单已关闭 = 16,
  印刷申请单已接单 = 17,
  印刷申请单已拒绝 = 18,
  印刷申请单已报价 = 19,
  印刷申请单样书已发货 = 20,
  印刷申请单已发货 = 21,
  易投流申请通过 = 22,
  易投流申请驳回 = 23,
  易投流提额申请通过 = 24,
  易投流提额申请驳回 = 25,
  易投流账单还款提醒 = 26,
  易投流账单还款逾期提醒 = 27,
  易投流账单逾期提醒 = 28,
  易投流账单预期提醒 = 29,
}

/** 易投流还款相关消息类型 */
export const FUND_MSG_TITLE_LIST = [
  MessageTitleEnum.易投流账单还款逾期提醒,
  MessageTitleEnum.易投流账单逾期提醒,
];
