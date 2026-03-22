export enum Availability {
  '供货中' = 1,
  '停止供货' = 3,
}

export enum DistributionPriceControl {
  '有控价' = 1,
  '无控价' = 0,
}

export const availabilityOptions = [
  {
    label: '供货中',
    value: Availability['供货中'],
  },
  {
    label: '停止供货',
    value: Availability['停止供货'],
  },
];

export enum SelectedDimension {
  '按商品' = 'SPU',
  '按规格' = 'SKU',
}

export const selectedDimensionOptions = [
  {
    label: '按商品(SPU)',
    value: SelectedDimension['按商品'],
  },
  {
    label: '按规格(SKU)',
    value: SelectedDimension['按规格'],
  },
];

export enum CreateSource {
  '手工新增' = 1,
  '导入新增' = 2,
  '店铺下载' = 3,
  'ERP抓取' = 4,
  '铺货资料生成' = 6,
  '供应商特殊价创建' = 7,
  '代供应商创建' = 8,
  '客户请求' = 9,
  '订单指定' = 10,
  '奇门同步' = 11,
  '供应商代下单创建' = 12,
  '分销订单转自发创建' = 13,
}

export const createSourceOptions = [
  {
    label: '手工新增',
    value: CreateSource['手工新增'],
  },
  {
    label: '导入新增',
    value: CreateSource['导入新增'],
  },

  {
    label: '店铺下载',
    value: CreateSource['店铺下载'],
  },
  {
    label: 'ERP抓取',
    value: CreateSource['ERP抓取'],
  },
  {
    label: '铺货资料生成',
    value: CreateSource['铺货资料生成'],
  },
  {
    label: '分销订单转自发创建',
    value: CreateSource['分销订单转自发创建'],
  },
  {
    label: '奇门同步',
    value: CreateSource['奇门同步'],
  },
  {
    label: '供应商代下单创建',
    value: CreateSource['供应商代下单创建'],
  },
];

export const getUserExportConfigs = (openTaxRate?: boolean) => {
  return [
    { exportColumn: 'categoryCodeName', exportShowName: '商家自建分类' },
    { exportColumn: 'goodsNo', exportShowName: '商品编码' },
    { exportColumn: 'goodsName', exportShowName: '商品名称' },
    { exportColumn: 'skuImageUrl', exportShowName: '规格图url' },
    { exportColumn: 'goodsSkuNo', exportShowName: '规格编码' },
    { exportColumn: 'goodsSkuName', exportShowName: '规格名称' },
    { exportColumn: 'skuBarcode', exportShowName: '规格条码' },
    { exportColumn: 'goodsShortName', exportShowName: '商品简名' },
    { exportColumn: 'barcode', exportShowName: '商品条码' },
    { exportColumn: 'costPrice', exportShowName: '固定成本价' },
    ...(openTaxRate
      ? [{ exportColumn: 'taxRate', exportShowName: '商品税率(%)' }]
      : []),
    { exportColumn: 'bookCategoryName', exportShowName: '选品市场分类' },
    { exportColumn: 'goodsTypeName', exportShowName: '商品类型' },
    { exportColumn: 'tagInfoList', exportShowName: '商品标签' },
    { exportColumn: 'presentSupplierName', exportShowName: '默认供应商' },
    { exportColumn: 'presentSupplierSkuNo', exportShowName: '供应商规格编码' },
    { exportColumn: 'presentSupplierSpuNo', exportShowName: '供应商商品编码' },
    { exportColumn: 'presentSupplierRemark', exportShowName: '供应商备注' },
    { exportColumn: 'goodsRemarks', exportShowName: '商品备注' },
    { exportColumn: 'brandName', exportShowName: '商品品牌' },
    { exportColumn: 'isbn', exportShowName: 'ISBN' },
    { exportColumn: 'bookName', exportShowName: '图书名称' },
    { exportColumn: 'pricingPrice', exportShowName: '定价' },
    { exportColumn: 'publicationTime', exportShowName: '出版时间' },
    { exportColumn: 'publisherName', exportShowName: '出版社' },
    { exportColumn: 'author', exportShowName: '作者' },
    { exportColumn: 'weight', exportShowName: '重量(kg)' },
    { exportColumn: 'cartonDimensions', exportShowName: '箱规' },
    { exportColumn: 'lowestPrice', exportShowName: '最低售价' },
    { exportColumn: 'standardPrice', exportShowName: '标准售价' },
    { exportColumn: 'basicDistributionPrice', exportShowName: '基础分销价' },
    { exportColumn: 'l1LevelDistributionPrice', exportShowName: '1级分销价' },
    { exportColumn: 'l2LevelDistributionPrice', exportShowName: '2级分销价' },
    { exportColumn: 'l3LevelDistributionPrice', exportShowName: '3级分销价' },
    { exportColumn: 'l4LevelDistributionPrice', exportShowName: '4级分销价' },
    { exportColumn: 'l5LevelDistributionPrice', exportShowName: '5级分销价' },
    { exportColumn: 'babyLink', exportShowName: '宝贝链接抓图' },
    { exportColumn: 'stockSync', exportShowName: '库存同步' },
    { exportColumn: 'mainUrlList', exportShowName: '主图url' },
    { exportColumn: 'detailUrlList', exportShowName: '详情图url' },
  ];
};

export enum SelectedDimensionValue {
  '按商品' = 1,
  '按规格' = 2,
}

export const goodsInfoColumnSettings = {
  common: {
    action: {
      key: 'action',
      title: '操作',
    },
  },
  [SelectedDimension['按商品']]: {
    common: {
      goodsNo: {
        key: 'goodsNo',
        title: '商品编码',
      },
    },
    base: {
      mainPicUrlList: {
        key: 'mainPicUrlList',
        title: '主图',
      },
      goodsName: {
        key: 'goodsName',
        title: '商品名称',
      },
      goodsShortName: {
        key: 'goodsShortName',
        title: '商品简名',
      },
      barcode: {
        key: 'barcode',
        title: '商品条码',
      },
      referenceCost: {
        key: 'referenceCost',
        title: '固定成本价',
      },
      taxRate: {
        key: 'taxRate',
        title: '商品税率(%)',
      },
      isbn: {
        key: 'isbn',
        title: 'ISBN',
      },
      bookName: {
        key: 'bookName',
        title: '图书名称',
      },
      price: {
        key: 'price',
        title: '定价',
      },
      priceControlFlag: {
        key: 'priceControlFlag',
        title: '分销控价',
      },
      publisherName: {
        key: 'publisherName',
        title: '出版社',
      },
      publishDate: {
        key: 'publishDate',
        title: '出版时间',
      },
      author: {
        key: 'author',
        title: '作者',
      },
      productTagName: {
        key: 'productTagName',
        title: '商品标签',
      },
      goodsRemarks: {
        key: 'goodsRemarks',
        title: '商品备注',
      },
      brandName: {
        key: 'brandName',
        title: '商品品牌',
      },
      resourceId: {
        key: 'resourceId',
        title: '关联素材包',
      },
      goodsTypeName: {
        key: 'goodsTypeName',
        title: '商品类型',
      },
      categoryName: {
        key: 'categoryName',
        title: '商家自建分类',
      },
      bookCategoryName: {
        key: 'bookCategoryName',
        title: '选品市场分类',
      },
      enable: {
        key: 'enable',
        title: '状态',
      },
      createSourceName: {
        key: 'createSourceName',
        title: '创建来源',
      },
      createUserName: {
        key: 'createUserName',
        title: '创建人',
      },
      gmtCreate: {
        key: 'gmtCreate',
        title: '创建时间',
      },
      modifiedUserName: {
        key: 'modifiedUserName',
        title: '修改人',
      },
      gmtModified: {
        key: 'gmtModified',
        title: '修改时间',
      },
    },
    inventory: {
      mainPicUrlList: {
        key: 'mainPicUrlList',
        title: '主图',
      },
      goodsName: {
        key: 'goodsName',
        title: '商品名称',
      },
      goodsShortName: {
        key: 'goodsShortName',
        title: '商品简名',
      },
      referenceCost: {
        key: 'referenceCost',
        title: '固定成本价',
      },
      quantityNo: {
        key: 'quantityNo',
        title: '实际库存',
      },
      basicSellingPrice: {
        key: 'basicSellingPrice',
        title: '成本均价',
      },
      basicSellingPriceAmount: {
        key: 'basicSellingPriceAmount',
        title: '库存金额',
      },
      sellableQuantityNo: {
        key: 'sellableQuantityNo',
        title: '可销售库存',
      },
      stockDeliver: {
        key: 'stockDeliver',
        title: '可发货库存',
      },
      stockPurchaseWayBalance: {
        key: 'stockPurchaseWayBalance',
        title: '采购在途',
      },
      stockTransferWayBalance: {
        key: 'stockTransferWayBalance',
        title: '调拨在途',
      },
      stockReturnWayBalance: {
        key: 'stockReturnWayBalance',
        title: '销退在途',
      },
      salesOneDay: {
        key: 'salesOneDay',
        title: '昨日销量',
      },
      salesSevenDay: {
        key: 'salesSevenDay',
        title: '7天销量',
      },
      salesThirtyDay: {
        key: 'salesThirtyDay',
        title: '30天销量',
      },
      salesNinetyDay: {
        key: 'salesNinetyDay',
        title: '90天销量',
      },
      salesTotal: {
        key: 'salesTotal',
        title: '总销量',
      },
      returnOneDay: {
        key: 'returnOneDay',
        title: '昨日退货量',
      },
      returnSevenDay: {
        key: 'returnSevenDay',
        title: '7天退货量',
      },
      returnThirtyDay: {
        key: 'returnThirtyDay',
        title: '30天退货量',
      },
      returnNinetyDay: {
        key: 'returnNinetyDay',
        title: '90天退货量',
      },
      returnTotal: {
        key: 'returnTotal',
        title: '总退货量',
      },
    },
  },
  [SelectedDimension['按规格']]: {
    common: {
      goodsNo: {
        key: 'goodsNo',
        title: '商品编码',
      },
    },
    base: {
      specPicUrlList: {
        key: 'specPicUrlList',
        title: '规格图',
      },
      goodsSkuNo: {
        key: 'goodsSkuNo',
        title: '规格编码',
      },
      goodsSkuName: {
        key: 'goodsSkuName',
        title: '规格名称',
      },
      goodsName: {
        key: 'goodsName',
        title: '商品名称',
      },
      goodsShortName: {
        key: 'goodsShortName',
        title: '商品简名',
      },
      skuBarcode: {
        key: 'skuBarcode',
        title: '规格条码',
      },
      barcode: {
        key: 'barcode',
        title: '商品条码',
      },
      referenceCost: {
        key: 'referenceCost',
        title: '固定成本价',
      },
      taxRate: {
        key: 'taxRate',
        title: '商品税率(%)',
      },
      weight: {
        key: 'weight',
        title: '重量(kg)',
      },
      cartonDimensions: {
        key: 'cartonDimensions',
        title: '箱规',
      },
      lowestPrice: {
        key: 'lowestPrice',
        title: '最低售价',
      },
      standardPrice: {
        key: 'standardPrice',
        title: '标准售价',
      },
      basicDistributionPrice: {
        key: 'basicDistributionPrice',
        title: '基础分销价',
      },
      level1DistributionPrice: {
        key: 'level1DistributionPrice',
        title: '1级分销价',
      },
      level2DistributionPrice: {
        key: 'level2DistributionPrice',
        title: '2级分销价',
      },
      level3DistributionPrice: {
        key: 'level3DistributionPrice',
        title: '3级分销价',
      },
      level4DistributionPrice: {
        key: 'level4DistributionPrice',
        title: '4级分销价',
      },
      level5DistributionPrice: {
        key: 'level5DistributionPrice',
        title: '5级分销价',
      },
      syncStock: {
        key: 'syncStock',
        title: '库存同步',
      },
      isbn: {
        key: 'isbn',
        title: 'ISBN',
      },
      bookName: {
        key: 'bookName',
        title: '图书名称',
      },
      priceControlFlag: {
        key: 'priceControlFlag',
        title: '分销控价',
      },
      price: {
        key: 'price',
        title: '定价',
      },
      publisherName: {
        key: 'publisherName',
        title: '出版社',
      },
      productTagName: {
        key: 'productTagName',
        title: '商品标签',
      },
      supplierName: {
        key: 'supplierName',
        title: '默认供应商',
      },
      supplierSkuNo: {
        key: 'supplierSkuNo',
        title: '供应商规格编码',
      },
      supplierSpuNo: {
        key: 'supplierSpuNo',
        title: '供应商商品编码',
      },
      supplierRemark: {
        key: 'supplierRemark',
        title: '供应商备注',
      },
      goodsRemarks: {
        key: 'goodsRemarks',
        title: '商品备注',
      },
      brandName: {
        key: 'brandName',
        title: '商品品牌',
      },
      resourceId: {
        key: 'resourceId',
        title: '关联素材包',
      },
      goodsTypeName: {
        key: 'goodsTypeName',
        title: '商品类型',
      },
      categoryName: {
        key: 'categoryName',
        title: '商家自建分类',
      },
      bookCategoryName: {
        key: 'bookCategoryName',
        title: '选品市场分类',
      },
      enable: {
        key: 'enable',
        title: '状态',
      },
      createSourceName: {
        key: 'createSourceName',
        title: '创建来源',
      },
      createUserName: {
        key: 'createUserName',
        title: '创建人',
      },
      gmtCreate: {
        key: 'gmtCreate',
        title: '创建时间',
      },
      modifiedUserName: {
        key: 'modifiedUserName',
        title: '修改人',
      },
      gmtModified: {
        key: 'gmtModified',
        title: '修改时间',
      },
    },
    inventory: {
      specPicUrlList: {
        key: 'specPicUrlList',
        title: '规格图',
      },
      goodsSkuNo: {
        key: 'goodsSkuNo',
        title: '规格编码',
      },
      goodsSkuName: {
        key: 'goodsSkuName',
        title: '规格名称',
      },
      goodsName: {
        key: 'goodsName',
        title: '商品名称',
      },
      goodsShortName: {
        key: 'goodsShortName',
        title: '商品简名',
      },
      skuBarcode: {
        key: 'skuBarcode',
        title: '规格条码',
      },
      referenceCost: {
        key: 'referenceCost',
        title: '固定成本价',
      },
      quantityNo: {
        key: 'quantityNo',
        title: '实际库存',
      },
      basicSellingPrice: {
        key: 'basicSellingPrice',
        title: '成本均价',
      },
      basicSellingPriceAmount: {
        key: 'basicSellingPriceAmount',
        title: '库存金额',
      },
      sellableQuantityNo: {
        key: 'sellableQuantityNo',
        title: '可销售库存',
      },
      stockDeliver: {
        key: 'stockDeliver',
        title: '可发货库存',
      },
      stockPurchaseWayBalance: {
        key: 'stockPurchaseWayBalance',
        title: '采购在途',
      },
      stockTransferWayBalance: {
        key: 'stockTransferWayBalance',
        title: '调拨在途',
      },
      stockReturnWayBalance: {
        key: 'stockReturnWayBalance',
        title: '销退在途',
      },
      salesOneDay: {
        key: 'salesOneDay',
        title: '昨日销量',
      },
      salesSevenDay: {
        key: 'salesSevenDay',
        title: '7天销量',
      },
      salesThirtyDay: {
        key: 'salesThirtyDay',
        title: '30天销量',
      },
      salesNinetyDay: {
        key: 'salesNinetyDay',
        title: '90天销量',
      },
      salesTotal: {
        key: 'salesTotal',
        title: '总销量',
      },
      returnOneDay: {
        key: 'returnOneDay',
        title: '昨日退货量',
      },
      returnSevenDay: {
        key: 'returnSevenDay',
        title: '7天退货量',
      },
      returnThirtyDay: {
        key: 'returnThirtyDay',
        title: '30天退货量',
      },
      returnNinetyDay: {
        key: 'returnNinetyDay',
        title: '90天退货量',
      },
      returnTotal: {
        key: 'returnTotal',
        title: '总退货量',
      },
    },
  },
};

/** 批量修改价格msg展示时间，5s */
export const MSG_DURATION = 5;
