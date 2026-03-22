import { BillTypeEnum } from '@slt/utils';

export enum ImportBusinessType {
  '期初库存导入' = '2',
  '供应商期初导入' = '3',
  '客户期初导入' = '4',
  '物流公司期初导入' = '5',
  '标品导入' = '6',
  '组合商品导入' = '7',
  '商品导入新增' = '8',
  '订单导入' = '9',
  '平台铺货资料导入新增' = '10',
  '平台铺货资料导入修改' = '11',
  '商品导入修改' = '12',
  '物流对账导入' = '14',
  '导入发货' = '15',
  '商品导入图片' = '16',
  '商品导入抓取图片' = '17',
  '平台铺货资料导入图片' = '18',
  '平台铺货资料导入抓取图片' = '19',
  '供应商价格本导入' = '21',
  '售后单导入' = '22',
  '导入重新发货' = '23',
  '淘系微信账单导入' = '24',
  '拼多多-货款账单导入' = '25',
  '其他平台账单导入' = '26',
  '客户特殊价导入新增' = '27',
  '客户特殊价导入修改' = '28',
  '组合品导入修改' = '29',
  '组合商品导入图片' = '30',
  '组合商品导入抓取图片' = '31',
  '商品导入多供应商' = '32',
  '费用单导入' = '33',
  '京东日账单导入' = '34',
  '京东钱包导入' = '35',
  '运费成本模板导入' = '36',
  '供应商导入新增' = '37',
  '供应商导入修改' = '38',
  '客户导入新增' = '39',
  '客户导入修改' = '40',
}

export const importTemplateUrl: Record<string, string> = {
  [ImportBusinessType['期初库存导入']]:
    'https://staticcdn.shuliantong.cn/import/template/%E6%9C%9F%E5%88%9D%E5%BA%93%E5%AD%98%E5%AF%BC%E5%85%A5.xlsx',
  [ImportBusinessType['供应商期初导入']]:
    'https://staticcdn.shuliantong.cn/slt/common/2025/02/27/8e7b7bab-a7ba-4247-90ed-3de8f9431621.xlsx',
  [ImportBusinessType['物流公司期初导入']]:
    'https://staticcdn.shuliantong.cn/slt/common/2025/02/27/a5e07bb1-ad0e-4ca6-a1e4-898de254ca8f.xlsx',
  [ImportBusinessType['客户期初导入']]:
    'https://staticcdn.shuliantong.cn/slt/common/2025/02/27/7b06f111-a2b6-429b-acac-1315a3dc4ae0.xlsx',
  [ImportBusinessType['订单导入']]:
    'https://staticcdn.shuliantong.cn/slt/common/2025/05/27/423b65a7-7f05-4a26-b9c4-5c9095046113.xls',
  [ImportBusinessType['物流对账导入']]:
    'https://staticcdn.shuliantong.cn/import/template/物流账单导入模板.xlsx',
  [ImportBusinessType['导入发货']]:
    'https://staticcdn.shuliantong.cn/import/template/导入发货模板.xlsx',
  [ImportBusinessType['导入重新发货']]:
    'https://staticcdn.shuliantong.cn/import/template/重新发货/重新发货导入模版.xlsx',
  [ImportBusinessType['售后单导入']]:
    'https://staticcdn.shuliantong.cn/import/after/sale/order/售后单导入模板.xls',
  [ImportBusinessType['费用单导入']]:
    'https://staticcdn.shuliantong.cn/import/template/费用单/费用单批量导入模板.xlsx',
  [ImportBusinessType['供应商价格本导入']]:
    'https://staticcdn.shuliantong.cn/import/template/%E4%BE%9B%E5%BA%94%E5%95%86%E4%BB%B7%E6%A0%BC%E6%9C%AC%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF/%E4%BE%9B%E5%BA%94%E5%95%86%E4%BB%B7%E6%A0%BC%E6%9C%AC%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF.xlsx',
  [ImportBusinessType['客户特殊价导入新增']]:
    'https://staticcdn.shuliantong.cn/import/template/客户特殊价导入/导入新增客户特殊价.xlsx',
  [ImportBusinessType['客户特殊价导入修改']]:
    'https://staticcdn.shuliantong.cn/import/template/客户特殊价导入/导入修改客户特殊价.xlsx',
  [ImportBusinessType['淘系微信账单导入']]:
    'https://staticcdn.shuliantong.cn/import/template/platformbillimport/微信账单导入模板.xlsx',
  [ImportBusinessType['京东日账单导入']]:
    'https://staticcdn.shuliantong.cn/import/template/platformbillimport/京东日账单导入模板.xlsx',
  [ImportBusinessType['京东钱包导入']]:
    'https://staticcdn.shuliantong.cn/import/template/platformbillimport/京东钱包导入模板.xlsx',
  [ImportBusinessType['拼多多-货款账单导入']]:
    'https://staticcdn.shuliantong.cn/import/template/platformbillimport/拼多多货款账单导入模板.xlsx',
  [ImportBusinessType['其他平台账单导入']]:
    'https://staticcdn.shuliantong.cn/import/template/platformbillimport/其他平台账单导入模板.xlsx',
  [ImportBusinessType['商品导入多供应商']]:
    'https://staticcdn.shuliantong.cn/import/template/商品导入/商品多供应商导入模板.xlsx',
  [ImportBusinessType['运费成本模板导入']]:
    'https://staticcdn.shuliantong.cn/import/template/运费成本模板导入.xlsx',
};

/**单据-导入商品模板,不显示在"导入结果查询"中 */
export const billImportGoodsTemplateUrl: Record<string, string> = {
  [BillTypeEnum['采购订单']]:
    'https://staticcdn.shuliantong.cn/import/template/%E9%87%87%E8%B4%AD%E8%AE%A2%E5%8D%95%E6%98%8E%E7%BB%86%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF.xlsx',
  [BillTypeEnum['采购入库单']]:
    'https://staticcdn.shuliantong.cn/import/template/%E9%87%87%E8%B4%AD%E5%85%A5%E5%BA%93%E5%8D%95%E6%98%8E%E7%BB%86%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF.xlsx',
  [BillTypeEnum['采购退货单']]:
    'https://staticcdn.shuliantong.cn/import/template/%E9%87%87%E8%B4%AD%E9%80%80%E8%B4%A7%E5%8D%95%E6%98%8E%E7%BB%86%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF.xlsx',
  [BillTypeEnum['销售退货单']]:
    'https://staticcdn.shuliantong.cn/import/template/%E9%94%80%E5%94%AE%E9%80%80%E8%B4%A7%E5%8D%95%E6%98%8E%E7%BB%86%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF.xlsx',
  [BillTypeEnum['销售出库单']]:
    'https://staticcdn.shuliantong.cn/import/template/%E9%94%80%E5%94%AE%E5%87%BA%E5%BA%93%E5%8D%95%E6%98%8E%E7%BB%86%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF.xlsx',
  [BillTypeEnum['报损单']]:
    'https://staticcdn.shuliantong.cn/import/template/单据商品导入/报损单导入模板.xlsx',
  [BillTypeEnum['报溢单']]:
    'https://staticcdn.shuliantong.cn/import/template/%E6%8A%A5%E6%BA%A2%E5%8D%95%E6%98%8E%E7%BB%86%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF.xlsx',
  [BillTypeEnum['盘点单']]:
    'https://staticcdn.shuliantong.cn/import/template/单据商品导入/盘点单导入模板.xlsx',
  [BillTypeEnum['库存调价单']]:
    'https://staticcdn.shuliantong.cn/import/template/单据商品导入/库存调价单导入模板.xlsx',
  [BillTypeEnum['其他入库单']]:
    'https://staticcdn.shuliantong.cn/import/template/单据商品导入/其他入库单导入模板.xlsx',
  [BillTypeEnum['其他出库单']]:
    'https://staticcdn.shuliantong.cn/import/template/单据商品导入/其他出库单导入模板.xlsx',
};

/** [开启管税]单据-导入商品模板,不显示在"导入结果查询"中 */
export const billImportGoodsTemplateUrlWithTax: Record<string, string> = {
  [BillTypeEnum['采购订单']]:
    'https://staticcdn.shuliantong.cn/import/template/%E9%87%87%E8%B4%AD%E8%AE%A2%E5%8D%95%E6%98%8E%E7%BB%86%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF_%E5%90%AB%E7%A8%8E.xlsx',
  [BillTypeEnum['采购入库单']]:
    'https://staticcdn.shuliantong.cn/import/template/%E9%87%87%E8%B4%AD%E5%85%A5%E5%BA%93%E5%8D%95%E6%98%8E%E7%BB%86%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF_%E5%90%AB%E7%A8%8E.xlsx',
  [BillTypeEnum['采购退货单']]:
    'https://staticcdn.shuliantong.cn/import/template/%E9%87%87%E8%B4%AD%E9%80%80%E8%B4%A7%E5%8D%95%E6%98%8E%E7%BB%86%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF_%E5%90%AB%E7%A8%8E.xlsx',
  [BillTypeEnum['销售出库单']]:
    'https://staticcdn.shuliantong.cn/import/template/%E9%94%80%E5%94%AE%E5%87%BA%E5%BA%93%E5%8D%95%E6%98%8E%E7%BB%86%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF_%E5%90%AB%E7%A8%8E.xlsx',
  [BillTypeEnum['销售退货单']]:
    'https://staticcdn.shuliantong.cn/import/template/%E9%94%80%E5%94%AE%E9%80%80%E8%B4%A7%E5%8D%95%E6%98%8E%E7%BB%86%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF_%E5%90%AB%E7%A8%8E.xlsx',
};

/** 供应商导入模板（不含税） */
export const supplierImportTemplateUrl =
  'https://staticcdn.shuliantong.cn/import/template/供应商导入新增模板-未开启税率.xlsx';

/** 供应商导入模板（含税） */
export const supplierImportWithTaxTemplateUrl =
  'https://staticcdn.shuliantong.cn/import/template/供应商导入新增模板-开启税率.xlsx';

/** 客户导入模板（不含税） */
export const distributorImportTemplateUrl =
  'https://staticcdn.shuliantong.cn/import/template/客户导入新增模板-未开启税率.xlsx';

/** 客户导入模板（含税） */
export const distributorImportWithTaxTemplateUrl =
  'https://staticcdn.shuliantong.cn/import/template/客户导入新增模板-开启税率.xlsx';
