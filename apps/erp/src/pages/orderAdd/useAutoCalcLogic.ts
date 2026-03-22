import { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { Form, Modal, type FormInstance, type IOption } from '@slt/base-ui';
import {
  basicQueryShopDetail,
  financeQueryAccountBalance,
  omsSaleOrderCalcFreight,
  type AccountBalanceDTO,
  type SaleOrderDetailRequest,
} from '@slt/services';
import { retainNumberTwoDecimal } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import { CreateBusinessType, DEFAULT_AMOUNT, DEFAULT_COUNT } from '@slt/utils';
import type { SalesOrderAddFormProps } from './type';

type Props = {
  form: FormInstance<SalesOrderAddFormProps>;
  /**判断当前所选店铺是否是自己的店铺 */
  checkIsOwnShop: (shopId: string) => boolean;
};

/**
 * 自动计算逻辑
 * - 优惠 = 明细优惠分摊金额之和（filed:wholeDiscountAmount）
 * - 优惠后金额 = 商品销售金额之和-总优惠分摊 (filed: finalDiscountAmount)
 * - 应收合计 = 优惠后金额 + 运费收入
 * - 本次欠款 = 应收合计 - 收款金额 - 预收款金额
 * - 采购应付 = 商品采购金额之和 + 运费成本
 * - 剩余应付 = 采购应付 - 采购实付 - 使用预付款金额
 */
export const useAutoCalcLogic = (props: Props) => {
  const { form, checkIsOwnShop } = props;
  const { mutate: queryShopDetail } = useMutation(basicQueryShopDetail);
  const { mutate: calcFreight, isMutating: isCalcFreighting } = useMutation(
    omsSaleOrderCalcFreight,
  );
  const [accountBalance, setAccountBalance] = useState<AccountBalanceDTO>();
  const { mutate: getFinanceQueryAccountBalance } = useMutation(
    financeQueryAccountBalance,
  );

  const previousSupplierIdRef = useRef<IOption>(); // 用于存储供应商变更前的值
  //商户id
  const [storeMerchantId, setStoreMerchantId] = useState('');
  // const userInfo = useUserInfo();
  const saleOrderDetailRequests = Form.useWatch(
    'saleOrderDetailRequests',
    form,
  ) as SaleOrderDetailRequest[];
  const saleOrderFinanceRequest = Form.useWatch(
    'saleOrderFinanceRequest',
    form,
  );
  const shopId = Form.useWatch('shopId', form);
  // const goodsTotalQuantityRef = useRef<number>(0);
  /**上一次商品信息 */
  const preGoodsList = useRef<SaleOrderDetailRequest[]>([]);
  /**上一次地址信息 */
  const preDeliveryAddress = useRef<string>('');
  /***上一次店铺的值 */
  const merchantIdRef = useRef<string>(''); // 用于存储供应商变更前的值
  const supplierId = Form.useWatch('supplierId', form);
  const distributorId = Form.useWatch('distributorId', form);
  const receiveAddressRequest = Form.useWatch('receiveAddressRequest', form);
  /*业务类型*/
  const createBusinessType = Form.useWatch('createBusinessType', form);
  const { availableAdvanceAmount = 0 } = accountBalance || {};

  /**判断商品信息的数量、采购单价有无变化 */
  const compareOrderDetailHasChange = useCallback(
    (preData: SaleOrderDetailRequest[], nextData: SaleOrderDetailRequest[]) => {
      if (preData?.length !== nextData?.length) {
        return true;
      } else if (preData?.length && nextData?.length) {
        const result = nextData?.some((item) => {
          const { uid, goodsNum, purchasePrice } = item;
          const preItem = preData?.find((item2) => item2.uid === uid);
          return (
            goodsNum !== preItem?.goodsNum ||
            purchasePrice !== preItem?.purchasePrice
          );
        });
        return !!result;
      }
    },
    [],
  );

  /**
   * 普通、分销、供销且为自己的店铺时，
   * 选择店铺后:
   * - 自动带出店铺的默认仓库和默认物流公司
   * - 自动带出店铺绑定的默认收款账户
   */
  const getShopDetail = useCallback(async () => {
    const isOwnShop = checkIsOwnShop(`${shopId?.value || ''}`);

    /**供销业务且为自己的店铺时，仅获取默认物流、仓库 */
    const isSelectedOwnShop =
      createBusinessType === CreateBusinessType.供销 && isOwnShop;

    const isFlag = [CreateBusinessType.普通, CreateBusinessType.分销].includes(
      createBusinessType,
    );

    if (shopId?.value && (isFlag || isSelectedOwnShop)) {
      const res = await queryShopDetail(`${shopId?.value || ''}`);
      const {
        settleAccountId,
        settleAccountName,
        warehouseName,
        warehouseId,
        expressName,
        expressId,
        merchantId,
      } = res.data || {};
      if (storeMerchantId && isFlag) {
        merchantIdRef.current = storeMerchantId || '';
      }
      if (merchantId && isFlag) {
        setStoreMerchantId(merchantId);
      }
      if (settleAccountId && isFlag) {
        form.setFieldValue(['saleOrderFinanceRequest', 'receiveAccountId'], {
          label: settleAccountName,
          value: settleAccountId,
        });
      }
      if (expressId && expressId !== '0') {
        form.setFieldValue('logisticsId', {
          label: expressName,
          value: expressId,
        });
      }
      if (warehouseId && warehouseId !== '0') {
        form.setFieldValue('warehouseId', {
          label: warehouseName,
          value: warehouseId,
        });
      }
    }
  }, [
    checkIsOwnShop,
    shopId?.value,
    createBusinessType,
    queryShopDetail,
    storeMerchantId,
    form,
  ]);

  /**
   * 线上供应商根据供应商运费收入模板计算
   * v1.3由于暂时去掉了供应商运费收入模板，所以暂时不计算运费
   */
  // const getUserPostAmount = useCallback(
  //   async (trigger: 'auto' | 'manual' = 'auto') => {
  //     const [province, city, area, town] =
  //       receiveAddressRequest?.deliveryAddress ?? [];
  //     const calcGoodsList = saleOrderDetailRequests?.map(
  //       ({ goodsId, purchaseAmount, weight, sourceSpuId, goodsNum }) => ({
  //         goodsId:
  //           createBusinessType === CreateBusinessType.分销 ||
  //           createBusinessType === CreateBusinessType.供销
  //             ? sourceSpuId
  //             : goodsId,
  //         goodsPrice: purchaseAmount || 0,
  //         weight: Number(weight || 0) * Number(goodsNum || 0),
  //       }),
  //     );

  //     const params = {
  //       /**商品列表*/
  //       calcGoodsList,
  //       /***市*/
  //       cityId: city?.value,
  //       /***区*/
  //       districtId: area?.value,
  //       /***街道*/
  //       townId: town?.value,
  //       /***省*/
  //       provinceId: province?.value,
  //       /**供应商**/
  //       // supplierId: supplierId?.value,
  //       /**分销商**/
  //       // distributorId: distributorId,
  //     };

  //     //分销只有供应商
  //     if (createBusinessType === CreateBusinessType.分销) {
  //       params.supplierId = supplierId?.value;
  //     }
  //     //供销只有分销商
  //     if (createBusinessType === CreateBusinessType.供销) {
  //       params.supplierId = distributorId?.value;
  //     }
  //     if (createBusinessType === CreateBusinessType.代销) {
  //       params.supplierId = distributorId?.value;
  //       params.supplierId = supplierId?.value;
  //     }

  //     //如果本次的数量和上一次的数量一致，则不进行计算
  //     /**仅地址、数量、采购单价改变时重新获取运费成本*/
  //     if (
  //       JSON.stringify(receiveAddressRequest?.deliveryAddress) ===
  //         preDeliveryAddress.current &&
  //       !compareOrderDetailHasChange(
  //         preGoodsList.current,
  //         saleOrderDetailRequests,
  //       )
  //     ) {
  //       return;
  //     }

  //     preGoodsList.current = saleOrderDetailRequests;
  //     preDeliveryAddress.current = JSON.stringify(
  //       receiveAddressRequest?.deliveryAddress,
  //     );
  //     const shouldCalcFreight = () =>
  //       saleOrderDetailRequests?.length > 0 &&
  //       saleOrderDetailRequests?.every(
  //         ({ goodsId, weight, goodsNum }: SaleOrderDetailRequest) =>
  //           goodsId && weight && Number(goodsNum) > 0,
  //       ) &&
  //       params.cityId &&
  //       params.provinceId &&
  //       (params.supplierId || params.distributorId);
  //     if (!shouldCalcFreight()) {
  //       return;
  //     }

  //     const res = await calcFreight({
  //       createBusinessType: createBusinessType,
  //       fareCalcRequestDTO: params,
  //     });
  //     if (res.success) {
  //       const totalFreight = res.data;
  //       form.setFieldValue(
  //         ['saleOrderFinanceRequest', 'userPostAmount'],
  //         totalFreight ?? 0,
  //       );
  //     } else {
  //       form.setFieldValue(['saleOrderFinanceRequest', 'userPostAmount'], 0);
  //     }
  //   },
  //   [
  //     receiveAddressRequest?.deliveryAddress,
  //     saleOrderDetailRequests,
  //     createBusinessType,
  //     compareOrderDetailHasChange,
  //     calcFreight,
  //     supplierId?.value,
  //     distributorId?.value,
  //     form,
  //   ],
  // );

  /****
   * 根据业务类型获取预收款 & 信用余额
   * 普通、分销使用店铺获取
   * 供销、代销使用分销商id去查询
   *'普通' = 1, '分销' = 2, '供销' = 3,'代销' = 4,
   */
  const getUsableCreditAmount = useCallback(async () => {
    switch (createBusinessType) {
      /***如果是分销商 */
      case CreateBusinessType.普通:
      case CreateBusinessType.分销:
        if (storeMerchantId) {
          let response = {};
          const res = await getFinanceQueryAccountBalance(storeMerchantId);
          response = {
            preGetCreditEnable: res?.data?.creditEnable,
            preGetControlCredit: res?.data?.controlCredit,
            /*** 可用预收款 */
            preGetAvailableAdvanceAmount: res?.data?.availableAdvanceAmount,
            /*** 信用余额 */
            preGetUsableCreditAmount:
              res?.data?.controlCredit === false
                ? '无限制'
                : res?.data?.usableCreditAmount,
          };
          if (
            createBusinessType === CreateBusinessType.分销 &&
            supplierId?.value
          ) {
            const res = await getFinanceQueryAccountBalance(
              `${supplierId?.value || ''}`,
            );
            if (res.success) {
              response = {
                prePayCreditEnable: res?.data?.creditEnable,
                prePayControlCredit: res?.data?.controlCredit,
                ...response,
                /*** 预付款 */
                prePayAvailableAdvanceAmount: res?.data?.availableAdvanceAmount,
              };
            }
          }

          setAccountBalance(response);
        }

        break;
      case CreateBusinessType.供销:
      case CreateBusinessType.代销:
        if (distributorId?.value) {
          let response = {};
          const res = await getFinanceQueryAccountBalance(
            `${distributorId?.value || ''}`,
          );
          response = {
            /*** 可用预收款 */
            preGetAvailableAdvanceAmount: res?.data?.availableAdvanceAmount,
            /*** 信用余额 */
            preGetUsableCreditAmount:
              res?.data?.controlCredit === false
                ? '无限制'
                : res?.data?.usableCreditAmount,
          };
          if (
            createBusinessType === CreateBusinessType.代销 &&
            supplierId?.value
          ) {
            const res = await getFinanceQueryAccountBalance(
              `${supplierId.value || ''}`,
            );
            if (res.success) {
              response = {
                ...response,
                /*** 预付款 */
                prePayAvailableAdvanceAmount: res?.data?.availableAdvanceAmount,
                /*** 信用余额 */
                prePayUsableCreditAmount:
                  res?.data?.usableCreditAmount === ''
                    ? '无限制'
                    : res?.data?.usableCreditAmount,
              };
            }
          }

          setAccountBalance(response);
        }

        break;
    }
  }, [
    createBusinessType,
    storeMerchantId,
    distributorId,
    supplierId,
    getFinanceQueryAccountBalance,
  ]);

  useEffect(() => {
    const previousSupplierId = previousSupplierIdRef.current;
    if (previousSupplierId) {
      const isChanged = previousSupplierId.value !== supplierId?.value;
      if (isChanged) {
        previousSupplierIdRef.current = supplierId;
      }
      if (supplierId && isChanged && saleOrderDetailRequests?.length > 0) {
        Modal.confirm({
          title: '更换供应商会清空当前已选商品，是否确认更换?',
          onCancel: () => {
            previousSupplierIdRef.current = previousSupplierId;
            form.setFieldsValue({
              supplierId: previousSupplierId,
            });
          },
          onOk: () => {
            form.setFieldsValue({
              saleOrderDetailRequests: undefined,
            });
            previousSupplierIdRef.current = supplierId;
          },
        });
      }
    } else {
      previousSupplierIdRef.current = supplierId;
    }
  }, [form, saleOrderDetailRequests?.length, supplierId]);

  useEffect(() => {
    getShopDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shopId]);

  useEffect(() => {
    getUsableCreditAmount();
  }, [getUsableCreditAmount]);

  useEffect(() => {
    if (saleOrderDetailRequests?.length) {
      const {
        postAmount = 0,
        receiveAmount = 0,
        userPostAmount = 0,
        purchaseRealPayAmount = 0,
        usePreReceiveAmount = 0,
        usePrePayAmount = 0,
      } = saleOrderFinanceRequest;
      /*** 销售金额合计 */
      const finalDiscountAmount = saleOrderDetailRequests.reduce(
        (total: number, item: SaleOrderDetailRequest) => {
          return (total += retainNumberTwoDecimal(
            Number(item.goodsAmount || 0),
          ));
        },
        0,
      );
      /*** 采购金额合计 */
      const finalPurchaseAmount = saleOrderDetailRequests.reduce(
        (total: number, item: SaleOrderDetailRequest) => {
          return (total += retainNumberTwoDecimal(
            Number(item.purchaseAmount || 0),
          ));
        },
        0,
      );
      //应收合计：优惠后总金额 + 快递费
      const totalReceiveAmount = retainNumberTwoDecimal(
        Number(finalDiscountAmount) + Number(postAmount),
      );
      //应收未付（本次欠款）：应收合计 - 收款金额 - 预收款
      const debtAmount = retainNumberTwoDecimal(
        Number(totalReceiveAmount) -
          Number(receiveAmount) -
          (Number(usePreReceiveAmount) || 0),
      );
      //采购应付：应付未付（本次欠款）+ 运费成本
      const purchasePayAmount = retainNumberTwoDecimal(
        Number(finalPurchaseAmount) + Number(userPostAmount),
      );
      /**剩余应付：采购应付-采购实付-使用预付款金额*/
      const leftPayAmount = retainNumberTwoDecimal(
        purchasePayAmount -
          Number(purchaseRealPayAmount) -
          (Number(usePrePayAmount) || 0),
      );

      form.setFieldsValue({
        saleOrderFinanceRequest: {
          ...saleOrderFinanceRequest,
          finalDiscountAmount,
          totalReceiveAmount,
          debtAmount,
          purchasePayAmount,
          leftPayAmount,
        },
        // saleOrderDetailRequests: saleOrderDetailRequestsWithRate,
      });
    }
  }, [
    form,
    storeMerchantId,
    availableAdvanceAmount,
    saleOrderDetailRequests,
    saleOrderFinanceRequest,
  ]);
  /***合计信息 */
  const total = useMemo(() => {
    const saleOrderDetailRequest = saleOrderDetailRequests || [];
    const total = saleOrderDetailRequest?.reduce(
      (acc, item) => {
        return {
          /***折后金额 */
          goodsAmount:
            Number(acc.goodsAmount) +
            (item?.isChild || item?.isGift
              ? 0
              : retainNumberTwoDecimal(Number(item?.goodsAmount || 0))),

          /***数量 */
          goodsNum:
            Number(acc.goodsNum) +
            (item.isChild ? 0 : Number(item.goodsNum) || 0),
          /***优惠分摊 */
          discountedAllocationAmount:
            Number(acc.discountedAllocationAmount) +
            (item?.isChild || item?.isGift
              ? 0
              : Number(item?.discountedAllocationAmount) || 0),
          /***折后金额不含分摊 */
          amountExcludeAllocationAmount:
            Number(acc.amountExcludeAllocationAmount) +
            retainNumberTwoDecimal(Number(item?.goodsAmount || 0)) +
            Number(item?.discountedAllocationAmount || 0),
        };
      },
      {
        goodsAmount: 0,
        goodsNum: 0,
        discountedAllocationAmount: 0,
        amountExcludeAllocationAmount: 0,
      },
    );
    return {
      goodsAmount:
        total.goodsAmount === 0
          ? DEFAULT_AMOUNT
          : retainNumberTwoDecimal(Number(total.goodsAmount) || 0),
      goodsNum:
        total.goodsNum === 0
          ? DEFAULT_COUNT
          : retainNumberTwoDecimal(Number(total.goodsNum) || 0),
      amountExcludeAllocationAmount:
        total.amountExcludeAllocationAmount === 0
          ? DEFAULT_AMOUNT
          : retainNumberTwoDecimal(
              Number(total.amountExcludeAllocationAmount) || 0,
            ),
      discountedAllocationAmount:
        total.discountedAllocationAmount === 0
          ? DEFAULT_AMOUNT
          : retainNumberTwoDecimal(
              Number(total.discountedAllocationAmount) || 0,
            ),
    };
  }, [saleOrderDetailRequests]);
  return {
    accountBalance,
    storeMerchantId,
    // getUserPostAmount,
    isCalcFreighting,
    merchantIdRef,
    total,
  };
};
