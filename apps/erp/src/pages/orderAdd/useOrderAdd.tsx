import { useCallback, useRef, useState } from 'react';
import { isNil } from 'lodash-es';
import {
  Form,
  Modal,
  msgSuccess,
  type EditableTableRef,
  type IOption,
} from '@slt/base-ui';
import { useActions, useTabSearchParams, useUserInfo } from '@/store/system';
import {
  basicSupplierMerchantGetRelationStatus,
  omsSaleOrderCreate,
  type OmsSaleOrderCreateParams,
} from '@slt/services';
import { useMutation, useQuery } from '@slt/net-query';
import { parseJSON, retainNumberTwoDecimal } from '@slt/base-utils';
import {
  defaultGoodsImgUrl,
  GoodsCombineType,
  CreateBusinessType,
  CooperativeStatusEnum,
  maxInputDecimal,
} from '@slt/utils';
import { useAutoCalcLogic } from './useAutoCalcLogic';
import type {
  SaleAddOrderFormDetailRequest,
  SalesOrderAddFormProps,
} from './type';
import { getVirtualDeliveryTag } from '@/utils/tags';

export const useOrderAdd = () => {
  const searchParams = useTabSearchParams();
  const orderId = searchParams.get('id') ?? '';
  const [form] = Form.useForm<SalesOrderAddFormProps>();
  const editableTableRef = useRef<EditableTableRef>(null);
  /**店铺下拉框数据 */
  const shopOptionsRef = useRef<IOption[]>([]);
  /***当前客户信息 */
  const [customer, setCustomer] = useState<{
    cooperationStatus: CooperativeStatusEnum;
  } | null>(null);
  const { closeActiveTab, closeAndRefreshPrevTab } = useActions();

  const { mutate: createSaleOrder, isMutating } =
    useMutation(omsSaleOrderCreate);

  const userInfo = useUserInfo();

  const supplierId = Form.useWatch('supplierId', form);

  const createBusinessType = Form.useWatch('createBusinessType', form);

  /**
   * 获取供应商合作状态并判断运费成本是否支持编辑
   * 线上供应商根据供应商运费收入模板计算
   * 线下供应商允许手动输入
   */
  const { data: supplierRelationStatusRes } = useQuery(
    supplierId?.value
      ? basicSupplierMerchantGetRelationStatus(`${supplierId.value}`)
      : null,
  );

  // cooperationStatus=4 表示线上合作
  const isDisabledPostAmount =
    supplierRelationStatusRes?.cooperationStatus ===
    CooperativeStatusEnum.已合作;

  /**判断当前所选店铺是否是自己的店铺 */
  const checkIsOwnShop = useCallback(
    (shopId?: string) => {
      const { extra } =
        (shopOptionsRef.current?.find((item) => item.value === shopId) as {
          extra?: string;
        }) || {};

      const { tenantId } = parseJSON<{ tenantId: number }>(extra, 'object');

      return tenantId === userInfo?.tenantId;
    },
    [userInfo?.tenantId],
  );

  const {
    accountBalance,
    storeMerchantId,
    isCalcFreighting,
    total,
    merchantIdRef,
  } = useAutoCalcLogic({
    form,
    checkIsOwnShop,
  });

  const handleCancel = () => {
    closeActiveTab();
  };

  const onFormValuesChange = (values: SalesOrderAddFormProps) => {
    if ('createBusinessType' in values) {
      form.setFieldsValue({
        shopId: undefined,
        distributorId: undefined,
      });
    }
    if ('distributorId' in values) {
      form.setFieldValue('shopId', undefined);
      // 如果是供销/代销业务类型，并且选择了线上合作的分销商，则清空仓库和物流公司
      const { createBusinessType } = form.getFieldsValue();
      const isGxOrDx =
        createBusinessType === CreateBusinessType['供销'] ||
        createBusinessType === CreateBusinessType['代销'];

      if (isGxOrDx) {
        form.setFieldsValue({
          warehouseId: undefined,
          logisticsId: undefined,
        });
      }
    }
  };

  const handleCreateOrder = async (values: SalesOrderAddFormProps) => {
    const {
      extOriginalId,
      createBusinessType,
      shopId,
      warehouseId,
      deliveryMethod,
      logisticsId,
      remark,
      buyerWords,
      salesManId,
      sellerWords,
      receiveAddressRequest,
      saleOrderDetailRequests = [],
      saleOrderFinanceRequest,
      supplierId,
      distributorId,
    } = values;
    if (!receiveAddressRequest) {
      return;
    }

    const { deliveryAddress, ...restReceiveAddressRequest } =
      receiveAddressRequest;
    const [province, city, area, town] = deliveryAddress ?? [];
    const lastAddressId = (deliveryAddress || [])[deliveryAddress?.length - 1]
      .value;
    const newSaleOrderDetailRequests = saleOrderDetailRequests.map((item) => {
      const {
        spec,
        goodsNum,
        goodsPic,
        goodsId,
        goodsCode,
        goodsName,
        skuId,
        skuCode,
        skuName,
        weight,
        combine,
        price,
        amount,
        goodsAmount,
        originalPrice,
        giftFlag,
        discountRate,
        discountedAllocationAmount,
        purchasePrice,
        purchaseAmount,
        id,
        type,
        sourceSpuId,
        sourceSkuId,
        distributionType,
        orderDisplayType,
        tagInfoList,
        virtualDelivery,
      } = item;
      const newGoodsAmount = giftFlag ? 0 : goodsAmount;

      let virtualDeliveryValue = virtualDelivery;
      if (isNil(virtualDelivery)) {
        virtualDeliveryValue = getVirtualDeliveryTag(tagInfoList) ? 1 : 0;
      }

      return {
        spec,
        goodsNum,
        goodsPic: goodsPic ? goodsPic : defaultGoodsImgUrl,
        goodsId,
        goodsCode,
        goodsName,
        skuId: skuId ?? id,
        skuCode,
        skuName,
        weight,
        combine: type === GoodsCombineType['组合'],
        price,
        amount,
        goodsAmount: isNil(newGoodsAmount)
          ? undefined
          : retainNumberTwoDecimal(newGoodsAmount),
        originalPrice,
        giftFlag,
        discountRate,
        purchasePrice,
        purchaseAmount,
        discountedAllocationAmount: discountedAllocationAmount || 0,
        supplierGoodsId: sourceSpuId,
        supplierSkuId: sourceSkuId,
        distributionType,
        orderDisplayType,
        virtualDelivery: virtualDeliveryValue,
      };
    });
    // const { receiveAccountId, payAccountName, ...restSaleOrderFinanceRequest } = saleOrderFinanceRequest;
    const params: OmsSaleOrderCreateParams = {
      extOriginalId,
      copyFlag: orderId ? true : false,
      createBusinessType,
      salesManId,
      shopId: `${shopId?.value || ''}`,
      shopName: shopId?.label,
      warehouseId: `${warehouseId?.value || ''}`,
      logisticsId: `${logisticsId?.value || ''}`,
      deliveryMethod,
      remark,
      buyerWords,
      sellerWords,
      supplierId: `${supplierId?.value || ''}`,
      supplierName: supplierId?.label,
      distributorId: `${distributorId?.value || ''}`,
      distributorName: distributorId?.label,
      receiveAddressRequest: {
        ...restReceiveAddressRequest,
        province: province?.label || '',
        city: city?.label || '',
        area: area?.label || '',
        town: town?.label || '',
        lastAddressId: `${lastAddressId}`,
      },
      saleOrderDetailRequests: newSaleOrderDetailRequests,
      saleOrderFinanceRequest,
      // saleOrderFinanceRequest: {
      //   ...restSaleOrderFinanceRequest,
      //   receiveAccountId: receiveAccountId?.value,
      //   receiveAccountName: receiveAccountId?.label,
      //   payAccountName: payAccountName?.label,
      //   payAccountId: payAccountName?.value,
      // },
    };
    // v1.2 财务信息仅展示优惠, 运费收入, 本单应收
    // /** 最后一遍校验
    //  * 3. 收款+使用预收 不能大于应收合计
    //  */
    // const { receiveAmount, usePreReceiveAmount, totalReceiveAmount } = restSaleOrderFinanceRequest;
    // if (Number(receiveAmount || 0) + Number(usePreReceiveAmount || 0) > Number(totalReceiveAmount) || 0) {
    //   msgWarn('收款金额+使用预收,不能大于应收合计');
    //   return;
    // }

    const res = await createSaleOrder(params);
    if (res.success) {
      msgSuccess('创建成功');
      closeAndRefreshPrevTab();
    }
  };

  const handleSave = () => {
    void form.validateFields().then((values) => {
      if (
        (values?.createBusinessType === CreateBusinessType.供销 ||
          values?.createBusinessType === CreateBusinessType.代销) &&
        customer?.cooperationStatus === CooperativeStatusEnum.已合作
      ) {
        Modal.confirm({
          title:
            '新建供销/代销单会为下游分销商自动创建分销商品和分销订单，是否确认?',
          onOk: () => {
            handleSaveAction();
          },
        });
      } else {
        handleSaveAction();
      }
    });
  };

  const handleSaveAction = () => {
    void form.validateFields().then((values) => {
      void editableTableRef.current
        ?.validateFields()
        .then((success: boolean) => {
          if (success) {
            handleCreateOrder(values);
          }
        });
    });
  };

  /**获取店铺下拉框数据 */
  const getShopOptions = useCallback((options: IOption[]) => {
    shopOptionsRef.current = options;
  }, []);

  /**商品信息校验 */
  const goodsListValidator = useCallback(
    (_: unknown, list: SaleAddOrderFormDetailRequest[]) => {
      if (!list?.length) {
        return Promise.reject(new Error('请至少添加一个商品'));
      }

      /**必填项 */
      const hasEmptyField = list.some(
        (item) =>
          isNil(item.originalPrice) ||
          isNil(item.discountRate) ||
          isNil(item.goodsNum) ||
          isNil(item.price) ||
          isNil(item.goodsAmount) ||
          ([CreateBusinessType['分销'], CreateBusinessType['代销']].includes(
            createBusinessType,
          ) &&
            isNil(item.purchasePrice)),
      );
      if (hasEmptyField) {
        return Promise.reject(new Error('存在必填项未填写'));
      }

      /**金额超过最大值 */
      const hasMaxInputDecimal = list.some(
        (item) =>
          Number(item?.originalPrice || 0) > maxInputDecimal ||
          Number(item?.goodsNum || 0) > maxInputDecimal ||
          Number(item?.price || 0) > maxInputDecimal ||
          Number(item?.goodsAmount || 0) > maxInputDecimal ||
          Number(item?.purchasePrice || 0) > maxInputDecimal,
      );
      if (hasMaxInputDecimal) {
        return Promise.reject(new Error('存在数量或金额超过系统范围'));
      }

      return Promise.resolve();
    },
    [createBusinessType],
  );

  return {
    form,
    storeMerchantId,
    isMutating,
    editableTableRef,
    createBusinessType,
    isDisabledPostAmount,
    accountBalance,
    handleCancel,
    handleSave,
    isCalcFreighting,
    merchantIdRef,
    total,
    onFormValuesChange,
    getShopOptions,
    setCustomer,
    goodsListValidator,
  };
};
