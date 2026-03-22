export const getSupplierExportConfigs = ({
  openTaxRate,
}: {
  openTaxRate?: boolean;
}) => {
  return [
    {
      exportColumn: 'merchantCustomName',
      exportShowName: '客户名称',
    },
    {
      exportColumn: 'merchantNo',
      exportShowName: '客户编码',
    },
    {
      exportColumn: 'merchantCustomerType',
      exportShowName: '客户类型',
    },
    {
      exportColumn: 'distributorLevel',
      exportShowName: '折扣等级',
    },
    ...(openTaxRate
      ? [{ exportColumn: 'tax', exportShowName: '销售税率(%)' }]
      : []),
    {
      exportColumn: 'spellCode',
      exportShowName: '拼音码',
    },
    {
      exportColumn: 'merchantShortName',
      exportShowName: '简称',
    },
    {
      exportColumn: 'customerTagNames',
      exportShowName: '客户标签',
    },
    {
      exportColumn: 'saleName',
      exportShowName: '所属销售',
    },
    {
      exportColumn: 'remark',
      exportShowName: '备注',
    },
    {
      exportColumn: 'controlCredit',
      exportShowName: '控制信用额度',
    },
    {
      exportColumn: 'totalCreditLimit',
      exportShowName: '总信用额度',
    },
    {
      exportColumn: 'settlementRule',
      exportShowName: '结算规则',
    },
    {
      exportColumn: 'settlementDays',
      exportShowName: '结算天数',
    },
    {
      exportColumn: 'settlementDayOfMonth',
      exportShowName: '每月结算日期',
    },
    {
      exportColumn: 'contactName',
      exportShowName: '联系信息-联系人',
    },
    {
      exportColumn: 'contactMobile',
      exportShowName: '联系信息-手机号',
    },
    {
      exportColumn: 'contactAddress',
      exportShowName: '联系信息-联系地址',
    },
    {
      exportColumn: 'sender',
      exportShowName: '寄件信息-联系人',
    },
    {
      exportColumn: 'senderMobile',
      exportShowName: '寄件信息-联系电话',
    },
    {
      exportColumn: 'senderAddress',
      exportShowName: '寄件信息-省/市/区/街道',
    },
    {
      exportColumn: 'senderDetailAddress',
      exportShowName: '寄件信息-详细地址',
    },
    {
      exportColumn: 'receiver',
      exportShowName: '收件信息-联系人',
    },
    {
      exportColumn: 'receiverMobile',
      exportShowName: '收件信息-联系电话',
    },
    {
      exportColumn: 'receiverAddress',
      exportShowName: '收件信息-省/市/区/街道',
    },
    {
      exportColumn: 'receiverDetailAddress',
      exportShowName: '收件信息-详细地址',
    },
  ];
};
