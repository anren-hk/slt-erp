const SYSTEM_TAG_TIP: Record<string, string> = {
  虚拟发货:
    '订单中的虚拟发货商品在审核时不推送供应商或云仓，会正常同步线上发货，且发货后按正常销售出库逻辑记账。',
};

export const getSystemTagTip = (tagName: string) => {
  return SYSTEM_TAG_TIP[tagName];
};
