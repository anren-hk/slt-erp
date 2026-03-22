import type {
  CommonAddressDTO,
  OrderStrategyDetailDTO,
  StrategyGiftLadderDTO,
  StrategyGiftLadderSkuDetailDTO,
  WarehouseListDTO,
} from '@slt/services';
import type { OrderStrategyFormValues } from './StrategyForm.types';
import type { IOption } from '@slt/base-ui';
import { parseJSON } from '@slt/base-utils';
import {
  IntelligenceWarehouseType,
  OrderStrategyType,
  StrategyGoodsMatchType,
} from './configs';

/**传参格式化收货省、市、区 */
const formatAddressInfo = (addressType: number, list: IOption[][]) => {
  if (list?.length) {
    return list.map((item: IOption[]) => {
      const { label, value } = item?.[item.length - 1] || {};
      return {
        addressType,
        lastAddressName: label,
        lastAddressId: value as string,
        extInfo: JSON.stringify(item),
      };
    });
  }
};

/**回显格式化收货省、市、区 */
const echoAddressInfo = (list?: CommonAddressDTO[]) => {
  if (list?.length) {
    const result = list.map((item: CommonAddressDTO) =>
      parseJSON<IOption[]>(item?.extInfo, 'array'),
    );
    return [...result];
  }
};

/**
 * @name 订单策略-保存传参
 */
export const formatOrderStrategyFormValues = ({
  values,
  strategyType,
  editId,
}: {
  values: OrderStrategyFormValues;
  strategyType: OrderStrategyType;
  editId?: string;
}) => {
  const {
    weight,
    goodsNumbers,
    sellerRealIncome,
    freight,
    goodsTotal,
    paid,
    validateTime,
    shopIds,
    sellerNoteKeywords,
    buyerRemarkKeywords,
    spuTagExcludeList,
    spuTagIncludeList,
    spuIncludeList,
    skuIncludeList,
    skuExcludeList,
    tagExcludeList,
    tagIncludeList,
    includeFlagList,
    excludeFlagList,
    exceptionInclude,
    goodsMatchType,
    preprocessAddTagList,
    warehouseIdList,
    srcChannelType,
    srcChannelTypeList,
    businessType,
    businessTypeList,
    strategyDistributorId,
    distributorIdList,
    supplierIdList,
    reachableAreaList,
    disabledAddress,
    shopSpuIds,
    stairInfo,
    exceptionOption,
    shopSkuIds,
    platformTypes,
    provinceList,
    cityList,
    areaList,
    detailAddress,
    warehouseAssignPriorityList,
    ...rest
  } = values;
  const params: OrderStrategyDetailDTO = {
    strategyType,
    ...rest,
    ...weight,
    ...goodsNumbers,
    ...sellerRealIncome,
    ...freight,
    ...goodsTotal,
    ...paid,
    ...validateTime,
    // noGoodsMapping: !!goodsMatchType?.includes(
    //   StrategyGoodsMatchType['无商品对应关系'],
    // ),
    // existSkuNo: !!goodsMatchType?.includes(
    //   StrategyGoodsMatchType['商品信息中不存在'],
    // ),
    // supportShopSkuNo: !!goodsMatchType?.includes(
    //   StrategyGoodsMatchType['未维护店铺规格编码'],
    // ),
    goodsNotFit: !!goodsMatchType?.includes(
      StrategyGoodsMatchType['商品不一致'],
    ),
  };

  if (editId) {
    // 编辑策略
    params.id = editId;
  }

  if (exceptionOption?.length) {
    // 转异常
    params.exceptionId = exceptionOption[0]?.value;
  }
  if (shopIds?.length) {
    // 店铺
    params.shopList = shopIds.map((id) => ({ shopId: id }));
  }
  if (warehouseIdList?.length) {
    // 仓库-多选
    params.warehouseList = warehouseIdList.map((r) => ({
      warehouseId: r,
    }));
  }
  if (srcChannelType) {
    // 订单来源
    params.srcChannelList = [{ srcChannelType }];
  }
  if (srcChannelTypeList?.length) {
    // 订单来源-多选
    params.srcChannelList = srcChannelTypeList.map((r) => ({
      srcChannelType: r,
    }));
  }
  if (businessType) {
    // 订单类型
    params.businessList = [{ businessType }];
  }
  if (businessTypeList?.length) {
    // 订单类型-多选
    params.businessList = businessTypeList.map((r) => ({
      businessType: r,
    }));
  }
  if (sellerNoteKeywords) {
    // 卖家备注
    params.buyerNoteList = sellerNoteKeywords.split(',').map((r) => ({
      content: r,
      type: 2, // 备注
    }));
  }
  if (buyerRemarkKeywords) {
    // 买家留言（后端拼写遗漏）
    params.buyerRmarkList = buyerRemarkKeywords.split(',').map((r) => ({
      content: r,
      type: 1, // 留言
    }));
  }
  if (includeFlagList?.length) {
    // 包含旗帜
    params.flagList = includeFlagList.map((r) => ({ type: r }));
  }
  if (excludeFlagList?.length) {
    // 排除旗帜
    params.flagExcludeList = excludeFlagList.map((r) => ({ type: r }));
  }
  if (spuIncludeList?.length) {
    // 包含商品编码
    params.spuIncludeList = spuIncludeList.map((r) => ({
      spuNo: r.code,
      spuId: r.goodsId,
      skuId: r.key,
    }));
  }
  if (skuIncludeList?.length) {
    // 包含规格编码/指定规格编码
    params.skuIncludeList = skuIncludeList.map((r) => ({
      skuNo: r.code,
      skuId: r.key,
    }));
  }
  if (skuExcludeList?.length) {
    // 排除规格编码
    params.skuExcludeList = skuExcludeList.map((r) => ({
      skuNo: r.code,
      skuId: r.key,
    }));
  }
  if (spuTagIncludeList?.length) {
    // 包含商品标签
    params.spuTagIncludeList = spuTagIncludeList.map((r) => ({
      spuTagId: r.value,
    }));
  }
  if (spuTagExcludeList?.length) {
    // 排除商品标签
    params.spuTagExcludeList = spuTagExcludeList.map((r) => ({
      spuTagId: r.value,
    }));
  }
  if (tagExcludeList?.length) {
    // 排除订单标签(合并规则、拆单策略、智能审核)
    params.tagExcludeList = tagExcludeList.map((r) => ({
      tagId: r.value + '',
      tagName: r.label,
    }));
  }
  if (tagIncludeList?.length) {
    // 包含订单标签
    params.tagIncludeList = tagIncludeList.map((r) => ({
      tagId: r.value + '',
      tagName: r.label,
    }));
  }

  if (exceptionInclude?.length) {
    // 允许合并异常
    const list = exceptionInclude?.map((item) => {
      return {
        orderExceptionName: item.label,
        orderExceptionId: item.value + '',
      };
    });
    params.exceptionIncludeList = list;
  }

  if (preprocessAddTagList?.length) {
    // 添加标签
    params.preprocessAddTagList = preprocessAddTagList.map((r) => ({
      tagId: r.value + '',
    }));
  }
  if (strategyDistributorId) {
    // 分销商
    params.distributionList = [{ distributionId: strategyDistributorId }];
  }
  if (distributorIdList?.length) {
    // 分销商-多选
    params.distributionList = distributorIdList.map((r) => ({
      distributionId: r,
    }));
  }
  if (supplierIdList?.length) {
    // 供应商-多选
    params.merchantList = supplierIdList.map((r) => ({
      merchantId: r,
    }));
  }
  if (reachableAreaList?.length) {
    // 快递可到地
    params.reachableAreaList = reachableAreaList.map((r) => {
      const { label, value } = r[r.length - 1];
      const areaArr = r.map((o) => `${o.value}_${o.label}`);
      return {
        reachableAreaId: value,
        reachableAreaWords: label,
        fatherAddressId: areaArr.join(),
      };
    });
  }
  if (disabledAddress?.length) {
    // 禁发地址
    params.prohibitShippingAddressList = disabledAddress
      .split(',')
      .map((r) => ({
        prohibitShippingAddress: r,
      }));
  }

  /**预处理策略-店铺规格ID、赠品策略-指定店铺商品id */
  if (shopSpuIds) {
    params.shopSpuList = shopSpuIds.split(/[,\uff0c]/g).map((r) => ({
      shopSpuId: r,
    }));
  }

  /**预处理策略-店铺规格ID */
  if (shopSkuIds) {
    params.shopSkuList = shopSkuIds.split(',').map((r) => ({
      shopSkuId: r,
    }));
  }

  if (stairInfo?.length) {
    // 赠品阶梯
    params.ladderList = stairInfo.reduce(
      (total: StrategyGiftLadderDTO[], r) => {
        const { fullNumber = 1, totalLimitation = false, giftData = [] } = r;
        const ladderSkuDetails = giftData.map((o) => {
          const { skuId, id, once, total } = o;
          const item: StrategyGiftLadderSkuDetailDTO = {
            skuId,
            eachGiftNumber: once || 1,
            totalGiftNumber: totalLimitation ? total : '',
          };
          if (id) {
            item.id = id;
          }
          return item;
        });

        total.push({
          fullNumber,
          totalLimitation,
          ladderSkuDetails,
          skuIdSet: ladderSkuDetails.map((o) => o.skuId ?? ''),
        });
        return total;
      },
      [],
    );
  }

  if (platformTypes?.length) {
    // 智能分仓策略-平台类型
    params.platformTypeList = platformTypes.map((r) => ({
      platformTypeId: Number(r.value),
    }));
  }

  /**预处理策略-收货省 */
  if (provinceList?.length) {
    params.receiveProvinceList = formatAddressInfo(1, provinceList);
  }

  /**预处理策略-收货市 */
  if (cityList?.length) {
    params.receiveCityList = formatAddressInfo(2, cityList);
  }

  /**预处理策略-收货区 */
  if (areaList?.length) {
    params.receiveAreaList = formatAddressInfo(3, areaList);
  }

  /**预处理策略-详细地址 */
  if (detailAddress) {
    const result = detailAddress.split(',')?.map((item) => {
      return {
        /**详细地址 */
        addressType: 5,
        lastAddressName: item,
      };
    });
    params.receiveDetailAddressList = result;
  }

  /**智能分仓策略(按库存)-仓库分配优先级 */
  if (strategyType === OrderStrategyType['智能分仓策略']) {
    if (warehouseAssignPriorityList?.length) {
      const warehouseList = warehouseAssignPriorityList?.map((item) => {
        const { provinces = [], ...rest } = item;
        const orderStrategyAddressDetailVOList = provinces?.map((item2) => {
          return {
            addressType: 1, //省份
            lastAddressName: item2.label,
            lastAddressId: item2.value,
            extInfo: JSON.stringify(item2),
          };
        });
        return {
          ...rest,
          orderStrategyAddressDetailVOList,
        };
      }) as WarehouseListDTO[];

      params.warehouseIds = undefined;
      params.warehouseList = warehouseList;
      params.intelligenceWarehouseType = IntelligenceWarehouseType[
        '按库存分配'
      ] as number;
    } else {
      params.intelligenceWarehouseType = IntelligenceWarehouseType[
        '普通智能分仓'
      ] as number;
    }
  }

  return params;
};

/**
 * @name 订单策略-处理回显数据
 */
export const formatEchoStrategyDetail = (
  data: OrderStrategyDetailDTO,
  strategyType?: OrderStrategyType,
) => {
  const {
    startEffectiveTime,
    endEffectiveTime,
    permanentValidity = false,
    strategyName,
    minWeight,
    maxWeight,
    minGoodsNumbers,
    maxGoodsNumbers,
    minSellerRealIncome,
    maxSellerRealIncome,
    minGoodsTotal,
    maxGoodsTotal,
    minPaid,
    maxPaid,
    minFee,
    maxFee,
    spuIncludeList,
    spuTagIncludeList,
    spuTagExcludeList,
    flagList,
    flagExcludeList,
    buyerNoteList,
    buyerRmarkList,
    skuIncludeList,
    tagExcludeList,
    tagIncludeList,
    shopList,
    distributionList,
    // noGoodsMapping,
    // existSkuNo,
    // supportShopSkuNo,
    goodsNotFit,
    preprocessAddTagList,
    srcChannelList,
    businessList,
    skuExcludeList,
    exceptionIncludeList,
    warehouseList,
    merchantList,
    prohibitShippingAddressList,
    reachableAreaList,
    ladderList,
    shopSpuList,
    exceptionId,
    exceptionName,
    shopSkuList,
    platformTypeList,
    receiveProvinceList,
    receiveCityList,
    receiveAreaList,
    receiveDetailAddressList,
    intelligenceWarehouseType,
    ...rest
  } = data;

  const goodsMatchType = Object.entries({
    goodsNotFit,
  }).reduce((total: string[], [key, value]) => {
    if (value) {
      total.push(key);
    }
    return total;
  }, []);

  const formValues: OrderStrategyFormValues = {
    ...rest,
    strategyName,
    goodsMatchType,
    maxWeight, // 合并规则-限制订单重量
    validateTime: {
      startEffectiveTime,
      endEffectiveTime,
      permanentValidity,
    },
  };

  if (minWeight || maxWeight) {
    // 订单重量
    formValues.weight = {
      minWeight,
      maxWeight,
    };
  }
  if (minGoodsNumbers || maxGoodsNumbers) {
    // 商品件数
    formValues.goodsNumbers = {
      minGoodsNumbers,
      maxGoodsNumbers,
    };
  }
  if (minSellerRealIncome || maxSellerRealIncome) {
    // 商家实收
    formValues.sellerRealIncome = {
      minSellerRealIncome,
      maxSellerRealIncome,
    };
  }
  if (minGoodsTotal || maxGoodsTotal) {
    // 商品总数
    formValues.goodsTotal = {
      minGoodsTotal,
      maxGoodsTotal,
    };
  }
  if (minPaid || maxPaid) {
    // 买家实付
    formValues.paid = {
      minPaid,
      maxPaid,
    };
  }
  if (minFee || maxFee) {
    //运费收入
    formValues.freight = {
      minFee,
      maxFee,
    };
  }
  if (skuIncludeList?.length) {
    // 包含规格编码/指定规格编码
    formValues.skuIncludeList = skuIncludeList.map((r) => ({
      code: r.skuNo,
      key: r.skuId,
    }));
  }
  if (spuIncludeList?.length) {
    // 包含商品编码
    formValues.spuIncludeList = spuIncludeList.map((r) => ({
      code: r.spuNo,
      key: r.skuId,
      goodsId: r.spuId,
    }));
  }
  if (spuTagIncludeList?.length) {
    // 包含商品标签
    formValues.spuTagIncludeList = spuTagIncludeList.map((r) => ({
      value: r.spuTagId,
      label: r.spuTagName,
    }));
  }
  if (spuTagExcludeList?.length) {
    // 排除商品标签
    formValues.spuTagExcludeList = spuTagExcludeList.map((r) => ({
      value: r.spuTagId,
      label: r.spuTagName,
    }));
  }
  if (flagList?.length) {
    // 包含旗帜
    formValues.includeFlagList = flagList.map((r) => r.type);
  }
  if (flagExcludeList?.length) {
    // 排除旗帜
    formValues.excludeFlagList = flagExcludeList.map((r) => r.type);
  }
  if (buyerNoteList?.length) {
    // 卖家备注
    formValues.sellerNoteKeywords = buyerNoteList.map((r) => r.content).join();
  }
  if (buyerRmarkList?.length) {
    // 买家留言
    formValues.buyerRemarkKeywords = buyerRmarkList
      .map((r) => r.content)
      .join();
  }
  if (tagExcludeList?.length) {
    // 排除订单标签
    formValues.tagExcludeList = tagExcludeList
      .map((r) => ({
        value: r.tagId,
        label: r?.tagName || '',
      }))
      .filter((r) => !!r.label);
  }
  if (tagIncludeList?.length) {
    // 包含订单标签
    formValues.tagIncludeList = tagIncludeList
      .map((r) => ({
        value: r.tagId,
        label: r?.tagName || '',
      }))
      .filter((r) => !!r.label);
  }
  if (shopList?.length) {
    // 排除订单标签
    formValues.shopIds = shopList.map((r) => r.shopId);
  }
  if (distributionList?.length) {
    // 分销商
    formValues.strategyDistributorId = distributionList[0]?.distributionId;
    formValues.distributorIdList = distributionList.map(
      (r) => r.distributionId,
    );
  }
  if (preprocessAddTagList?.length) {
    // 添加标签 回显名称
    formValues.preprocessAddTagList = preprocessAddTagList
      .map((r) => ({
        value: r.tagId,
        label: r?.tagName || '',
      }))
      .filter((r) => !!r.label);
  }
  if (srcChannelList?.length) {
    // 订单来源
    formValues.srcChannelType = srcChannelList[0]?.srcChannelType;
    formValues.srcChannelTypeList = srcChannelList.map((r) => r.srcChannelType);
  }
  if (businessList?.length) {
    // 订单类型/业务类型
    formValues.businessType = businessList[0]?.businessType;
    formValues.businessTypeList = businessList.map((r) => r.businessType);
  }
  if (skuExcludeList?.length) {
    // 排除规格编码
    formValues.skuExcludeList = skuExcludeList.map((r) => ({
      code: r.skuNo,
      key: r.skuId,
    }));
  }
  if (exceptionIncludeList?.length) {
    // 允许合并异常
    const list = exceptionIncludeList?.map((item) => {
      return {
        label: item.orderExceptionName || '',
        value: item.orderExceptionId,
      };
    });
    formValues.exceptionInclude = list;
  }
  if (warehouseList?.length) {
    // 仓库-多选
    formValues.warehouseIdList = warehouseList.map((r) => r.warehouseId);
  }
  if (merchantList?.length) {
    // 供应商-多选
    formValues.supplierIdList = merchantList.map((r) => r.merchantId);
  }
  if (prohibitShippingAddressList?.length) {
    // 禁发地址
    formValues.disabledAddress = prohibitShippingAddressList
      .map((r) => r.prohibitShippingAddress)
      .join();
  }
  if (reachableAreaList?.length) {
    // 快递可到地
    formValues.reachableAreaList = reachableAreaList.map((r) => {
      const areaArr = r?.fatherAddressId.split(',') || [];
      return areaArr.map((r) => {
        const [id, label] = r.split('_') || [];
        return { value: Number(id), label };
      });
    });
  }

  /**预处理策略-店铺规格ID、赠品策略-指定店铺商品id */
  if (shopSpuList?.length) {
    formValues.shopSpuIds = shopSpuList.map((r) => r.shopSpuId).join();
  }

  /**预处理策略-店铺规格ID */
  if (shopSkuList?.length) {
    formValues.shopSkuIds = shopSkuList.map((r) => r.shopSkuId).join();
  }

  if (ladderList?.length) {
    // 赠品阶梯
    formValues.stairInfo = ladderList.map((r) => {
      const {
        fullNumber = 1,
        totalLimitation = false,
        ladderSkuDetails = [],
      } = r;
      const giftData = ladderSkuDetails.map((o) => ({
        ...o,
        key: o.skuId,
        goodsSkuNo: o.skuNo,
        goodsSkuName: o.skuName,
        once: Number(o.eachGiftNumber) || 1,
        total: o.totalGiftNumber,
        remain: o.remainingGiftNumber,
        limit: totalLimitation,
      }));
      return {
        fullNumber,
        totalLimitation,
        giftData,
      };
    });
  }
  if (exceptionId && exceptionName) {
    formValues.exceptionOption = [
      {
        label: exceptionName,
        value: exceptionId,
      },
    ];
  }

  if (platformTypeList?.length) {
    // 智能分仓策略-平台类型
    formValues.platformTypes = platformTypeList
      .map((r) => ({
        value: r.platformTypeId,
        label: r?.platformTypeName ?? '',
      }))
      .filter(Boolean);
  }
  /**预处理策略-收货省 */
  if (receiveProvinceList?.length) {
    formValues.provinceList = echoAddressInfo(receiveProvinceList);
  }

  /**预处理策略-收货市 */
  if (receiveCityList?.length) {
    formValues.cityList = echoAddressInfo(receiveCityList);
  }

  /**预处理策略-收货区 */
  if (receiveAreaList?.length) {
    formValues.areaList = echoAddressInfo(receiveAreaList);
  }

  /**预处理策略-详细地址 */
  if (receiveDetailAddressList?.length) {
    formValues.detailAddress = receiveDetailAddressList
      ?.map((item) => item.lastAddressName)
      ?.join();
  }

  /**智能分仓策略(按库存)-仓库分配优先级 */
  if (
    strategyType === OrderStrategyType['智能分仓策略'] &&
    intelligenceWarehouseType === IntelligenceWarehouseType['按库存分配'] &&
    warehouseList?.length
  ) {
    const warehouseAssignPriorityList = warehouseList?.map((item) => {
      const { orderStrategyAddressDetailVOList = [], ...rest } = item;
      const provinces = orderStrategyAddressDetailVOList?.map((item2) => {
        return {
          label: item2.lastAddressName,
          value: item2.lastAddressId,
        };
      });
      return {
        ...rest,
        provinces,
      };
    });

    const warehouseIds = warehouseList?.map((item) => {
      return {
        label: item.warehouseName,
        value: item.warehouseId,
      };
    });

    formValues.warehouseIds = warehouseIds;
    formValues.warehouseAssignPriorityList = warehouseAssignPriorityList;
  }

  return formValues;
};
