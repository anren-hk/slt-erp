export const getSupplierExportConfigs = ({
  openTaxRate,
}: {
  openTaxRate?: boolean;
}) => {
  return [
    {
      exportColumn: 'merchantCustomName',
      exportShowName: '供应商名称',
    },
    {
      exportColumn: 'merchantNo',
      exportShowName: '供应商编码',
    },
    ...(openTaxRate
      ? [{ exportColumn: 'tax', exportShowName: '采购税率(%)' }]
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
      exportColumn: 'supplierTagNames',
      exportShowName: '供应商标签',
    },
    {
      exportColumn: 'saleName',
      exportShowName: '所属销售',
    },
    {
      exportColumn: 'purchaseDiscount',
      exportShowName: '采购折扣',
    },
    {
      exportColumn: 'remark',
      exportShowName: '备注',
    },
    {
      exportColumn: 'taxNumber',
      exportShowName: '税号',
    },
    {
      exportColumn: 'openingBank',
      exportShowName: '开户银行',
    },
    {
      exportColumn: 'bankAccount',
      exportShowName: '银行账户',
    },
    {
      exportColumn: 'openingAddress',
      exportShowName: '开户地址',
    },
    {
      exportColumn: 'mobile',
      exportShowName: '电话',
    },
    {
      exportColumn: 'bankInfoAccountName',
      exportShowName: '银行信息-账户名称',
    },
    {
      exportColumn: 'bankInfoOpeningBank',
      exportShowName: '银行信息-开户银行',
    },
    {
      exportColumn: 'bankInfoAccount',
      exportShowName: '银行信息-银行账号',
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
