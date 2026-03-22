import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isNil, isEmpty } from 'lodash-es';
import dayjs from 'dayjs';
import {
  Form,
  Modal,
  msgSuccess,
  msgWarn,
  type EditableTableRef,
  type IOption,
} from '@slt/base-ui';
import type { SalesReturnedInfoProps, SaleBillDetailDTO } from '../../types';
import { useMutation } from '@slt/net-query';
import { useActions, useOpenTaxRate } from '@/store/system';
import {
  basicBillNoGeneratorGen,
  basicGoodsListSkuPrice,
  basicWarehouseGetShopWarehouse,
  billAddSaleBill,
  billBillNoRepeated,
  billCheckAddOrEditSaleBill,
  billEditSaleBill,
  billQuerySaleBillDetail,
  basicDistributorMerchantGetShopCustomer,
  basicFinanceContrastFindContrastReceivable,
  merchantGetDefaultReceiveInfo,
  type BasicGoodsPageSkuDTO,
  type SkuInfosDTO,
  type SalesReturnedDetailDTO,
  type SaleReturnBillDetailDTO,
  basicWarehouseIsQimenOwnerWarehouse,
  basicMerchantBaseInfoQueryTax,
} from '@slt/services';
import type { SaveFailedReasonModalRef } from '@/components/biz/receipt/saveFailedReasonModal/types';
import {
  formatDateAndTime,
  retainNumberTwoDecimal,
  type CommonRecord,
} from '@slt/base-utils';
import type { PriceCalculateType } from '@slt/biz-ui';
import {
  useDepartments,
  useEditableTableValidatorRules,
  type AddressCascaderRef,
} from '@slt/biz-ui';
import {
  preprocessSelectedGoods,
  useAddressEcho,
  useCalculationDiscountAmount,
  useCalculationPrice,
  useCheckGoodsMaxNum,
  useCreateBillNo,
  useGoodsListValidator,
  useMarkGiftStatus,
  useQueryDepartmentBySalesManId,
  useQuerySettlementTypeByAccountId,
  useTableExpandSubList,
} from '@/hooks/bizHooks';
import { useWatchFieldsCalc } from './useWatchFieldsCalc';
import { defaultBusinessType, initialAmount } from '../../constants';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { NewResultGoodsDTO } from '@/components/biz/receipt/types';
import type { AddressRecognitionData } from '@/components/biz';
import { usePromotionStrategyId } from '@/hooks/bizHooks/receipt/usePromotionStrategyId';
import {
  BillBusinessType,
  BillTypeEnum,
  DockingCloudWHBillStatusType,
} from '@slt/utils';
import {
  formatLabelInValueEchoParams,
  formatLabelInValueSaveParams,
} from '@/utils/bill';
import { maxBillDetailRows } from '@/constants/bill';
import type { SalesReturnedFormFields } from '../../types';
import { expandedTableRowKey } from '../../utils';

export const useSalesReturnedInfo = (props: SalesReturnedInfoProps) => {
  const { id, type, getWarehouseIsCloud } = props;
  const [dataSource, setDataSource] = useState<SaleReturnBillDetailDTO[]>([]);
  /**客户可用预收款总额 */
  const [accountAdvanceAmount, setAccountAdvanceAmount] = useState(0);
  /**供应商剩余可用预付款总额 */
  const [restAdvancePayment, setRestAdvancePayment] = useState(0);
  /***此前应收 */
  const [preReceivable, setPreReceivable] = useState(0);
  const [detailInfo, setDetailInfo] =
    useState<Partial<SalesReturnedDetailDTO>>();
  const [detailLoading, setDetailLoading] = useState(true);

  /**是否保存为草稿 */
  const isSaveDraftRef = useRef<boolean>(false);
  const customIdRef = useRef<IOption>(); // 用于存储客户变更前的值
  /**单据编号是否重复 */
  const billNoRepeatRef = useRef<string | null>(null);
  const saveFailedReasonModalRef = useRef<SaveFailedReasonModalRef>(null);
  const editableTableRef = useRef<EditableTableRef>(null);
  const addressCascaderRef = useRef<AddressCascaderRef>(null);

  /** 是否开启管税 */
  const openTaxRate = useOpenTaxRate();

  /**新增/编辑保存前校验 */
  const { mutate: saveBeforeCheck, isMutating: checkLoading } = useMutation(
    billCheckAddOrEditSaleBill,
  );
  /**校验单据编号是否重复 */
  const { mutate: checkBillNoRepeated, isMutating: checkBillNoLoading } =
    useMutation(billBillNoRepeated);
  const { mutate: addSaleBill, isMutating: addLoading } =
    useMutation(billAddSaleBill);
  const { mutate: editSaleReturnBill, isMutating: editLoading } =
    useMutation(billEditSaleBill);
  const { mutate: querySaleBillDetail } = useMutation(billQuerySaleBillDetail);
  const { mutate: queryCustomerAccountAdvanceAmount } = useMutation(
    basicFinanceContrastFindContrastReceivable,
  );
  const { mutate: queryCustomerInfoByShopId } = useMutation(
    basicDistributorMerchantGetShopCustomer,
  );
  const { mutate: queryWarehouseInfoByShopId } = useMutation(
    basicWarehouseGetShopWarehouse,
  );
  const { mutate: queryGoodsListSkuPrice, isMutating: isLoading } = useMutation(
    basicGoodsListSkuPrice,
  );
  const { mutate: queryDefaultReceiveInfo } = useMutation(
    merchantGetDefaultReceiveInfo,
  );
  const { mutate: merchantBaseInfoQueryTax } = useMutation(
    basicMerchantBaseInfoQueryTax,
  );

  const [form] = Form.useForm<SalesReturnedFormFields>();

  /**业务类型 */
  const businessType = Form.useWatch('businessType', form);
  /**客户 */
  const consumerIdObj = Form.useWatch('consumerId', form);
  /** 单据日期 */
  const billDateTime = Form.useWatch('billDateTime', form);
  const { openTab } = useOpenTab();
  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();
  const { departmentOptions } = useDepartments();
  const { queryAddressIds } = useAddressEcho({ labelInValue: true });

  /**业务员改变后查询对应部门信息 */
  const { onSalesManChange } = useQueryDepartmentBySalesManId({
    form,
  });

  /**收款账户改变后查询默认结算方式 */
  const { onPaymentAccountChange } = useQuerySettlementTypeByAccountId({
    form,
    accountField: 'payableAccountId',
    settlementTypeField: 'payableSettlementType',
  });

  const { queryPromotionStrategyId } = usePromotionStrategyId();
  const { initReceiptNumber } = useCreateBillNo({
    request: basicBillNoGeneratorGen,
    needCreate: !id, //新增时需要自动生成
    businessType: businessType || defaultBusinessType,
    form,
    billNoFormItemName: 'billNo',
  });

  const { parentFieldName, expandColumn, onFlatList, onRestoreList } =
    useTableExpandSubList<SaleReturnBillDetailDTO>({
      rowKey: expandedTableRowKey,
      dataSource,
      setDataSource,
    });

  const {
    calcSingleGoodsPrice,
    calcBomGoodsPrice,
    calcBomSubGoodsPrice,
    batchModifyCalcGoodsPrice,
    reCalcAllGoodsPrice,
    calcSummaryData,
    formatGoodsListPriceParams,
    calcPriceByFormula,
  } = useCalculationPrice({
    parentFieldName,
    billType: BillTypeEnum.销售退货单,
  });

  const { batchCalcDiscountAmount } = useCalculationDiscountAmount({
    parentFieldName,
  });

  const { computeTotalAmount, computeArrears, echoRecalculateAmount } =
    useWatchFieldsCalc({
      form,
    });

  const { computeMarkGiftStatus } = useMarkGiftStatus({
    parentFieldName,
    billType: BillTypeEnum['销售退货单'],
  });

  const { goodsListValidator } = useGoodsListValidator({
    billType: BillTypeEnum['销售退货单'],
  });

  const { checkBeforeClick, checkAfterSelected } = useCheckGoodsMaxNum({
    selectedNum: dataSource?.length,
    maxNum: maxBillDetailRows,
  });

  const { rules } = useEditableTableValidatorRules({
    emptyMsg: '请至少添加一个商品',
    editableTableRef,
  });

  const { isDetail, isEdit } = useMemo(() => {
    return {
      /**仅预览 */
      isDetail: type === 'detail',
      isEdit: type === 'edit',
    };
  }, [type]);

  const isQimenOrder = useMemo(() => {
    // 单据数据有外部单号，表示推送奇门的单子
    // NOTE: 如果是已取消，外部单号会被清空，目前的业务逻辑不影响
    return !!detailInfo?.extOriginalId;
  }, [detailInfo]);

  const qimenOrderDisabled = isQimenOrder && isEdit ? true : undefined;

  const setGoodsList = useCallback(
    (list: SaleReturnBillDetailDTO[]) => {
      form.setFieldsValue({
        goodsList: list,
      });
      setDataSource(list);
    },
    [form],
  );

  /***合计信息 */
  const total = useMemo(() => {
    return calcSummaryData(dataSource);
  }, [calcSummaryData, dataSource]);

  /**查询客户此前应收*/
  const getCustomerAccountAdvanceAmount = useCallback(
    async (obj: {
      /**客户id */
      consumerId?: string;
      /**是否切换客户 */
      isConsumerChange: boolean;
      /**编辑时，上一次单据前本单的金额*/
      lastPrepaidPayment?: number;
      /***详情时默认数据 */
      detailInfo?: SalesReturnedDetailDTO;
    }) => {
      const {
        consumerId,
        isConsumerChange = false,
        lastPrepaidPayment = 0,
        detailInfo,
      } = obj;
      /**使用预收款，退货单暂未使用 */
      if (consumerId) {
        const res = await queryCustomerAccountAdvanceAmount({
          consumerId,
        });
        if (res.success && res.data) {
          /***查询的此前应收 */
          const price = Number(res.data);
          setPreReceivable(price);
          const newAccountAdvanceAmount = retainNumberTwoDecimal(
            price - Number(lastPrepaidPayment),
          );
          setPreReceivable(newAccountAdvanceAmount);

          if (detailInfo && !isConsumerChange) {
            setDetailInfo({
              ...detailInfo,
              // preReceivableAmount: res.data,
              // totalReceivableAmount: retainNumberTwoDecimal(
              //   Number(newAccountAdvanceAmount) +
              //     Number(detailInfo?.receivedArrears),
              // ),
            });
            setGoodsList(detailInfo?.goodsList || []);

            // form.setFieldValue('preReceivableAmount', newAccountAdvanceAmount);
          } else {
            // form.setFieldValue('preReceivableAmount', newAccountAdvanceAmount);

            computeArrears({
              sumAmount: Number(total?.discountTotalAmount) || 0,
              payAmount: detailInfo?.returnFreightIncomeAmount,
            });
          }
        }
      } else {
        if (detailInfo && !isEmpty(detailInfo)) {
          setDetailInfo({
            ...detailInfo,
            // preReceivableAmount: 0,
            // totalReceivableAmount: retainNumberTwoDecimal(
            //   Number(0) + Number(detailInfo?.receivedArrears),
            // ),
          });

          setGoodsList(detailInfo?.goodsList || []);
        }

        setAccountAdvanceAmount(0);
        setPreReceivable(0);
        // form.setFieldValue('preReceivableAmount', 0);
        // computeArrears(total.discountTotalAmount, detailInfo?.payableAmount);
        // setRestAdvancePayment(-prepaidPayment);
      }

      setDetailLoading(false);
    },
    [
      queryCustomerAccountAdvanceAmount,
      computeArrears,
      total?.discountTotalAmount,
      setDetailInfo,
      setGoodsList,
    ],
  );

  /**查询客户默认收货信息*/
  const getCustomerDefaultReceiveInfo = useCallback(
    async (consumerId: string) => {
      if (consumerId) {
        const res = await queryDefaultReceiveInfo(consumerId);
        if (res.success && res.data) {
          const { contactName, mobile, cascadeNodeList, detailAddress } =
            res?.data || {};
          const {
            /**收货人姓名 */
            consigneeName,
            /**收货人手机号 */
            consigneePhone,
            /**收货人电话 */
            consigneeTelephone,
            /**收货人地址 */
            consigneeAddressId,
            /** 详细地址 */
            consigneeDetailAddress,
          } = form.getFieldsValue();

          if (
            !consigneeName &&
            !consigneePhone &&
            !consigneeTelephone &&
            !consigneeDetailAddress &&
            (!consigneeAddressId || consigneeAddressId?.length === 0)
          ) {
            contactName && form.setFieldValue('consigneeName', contactName);
            mobile && form.setFieldValue('consigneePhone', mobile);
            detailAddress &&
              form.setFieldValue('consigneeDetailAddress', detailAddress);
            cascadeNodeList?.length &&
              addressCascaderRef?.current?.onManualTriggerEcho(cascadeNodeList);
          }
        }
      }
    },
    [form, queryDefaultReceiveInfo],
  );

  //获取店铺仓库信息
  const getWarehouseInfoByShopId = useCallback(
    async (shopId?: string) => {
      const { warehouseId } = form.getFieldsValue();
      if (shopId && !warehouseId) {
        const res = await queryWarehouseInfoByShopId(shopId);
        if (res.success && res.data) {
          const { id, warehouseName } = res.data;
          void getWarehouseIsCloud(id);
          form.setFieldValue('warehouseId', {
            label: warehouseName,
            value: id,
          });
        }
      }
    },
    [form, queryWarehouseInfoByShopId, getWarehouseIsCloud],
  );

  const handleEchoFormatGoodsList = useCallback(
    (list: CommonRecord[]) => {
      const flatGoodsList = onFlatList(list) as SaleBillDetailDTO[];
      return flatGoodsList;
    },
    [onFlatList],
  );

  /**退货单详情 */
  const getSaleBillDetail = useCallback(
    async (id: string) => {
      const res = await querySaleBillDetail({ id });
      if (res.success && res.data) {
        const {
          businessType,
          saleBillDetailList = [],
          consigneeAddressId,
          billDateTime,
          settlementTime,
          wholeDepartmentId,
          supplierId,
          supplierName,
          consumerId,
          prepaidPayment,
          billStatus,
          payableAmount,
          returnFreightIncomeAmount,
          ...rest
        } = res.data;
        const addressItems = await queryAddressIds(
          consigneeAddressId?.toString(),
        );
        const goodsList = handleEchoFormatGoodsList(saleBillDetailList);
        /**分销和代销需要把外层的供应商拿进来 */
        if (
          businessType === BillBusinessType['销售退货单代销退货'] ||
          businessType === BillBusinessType['销售退货单分销退货']
        ) {
          goodsList.forEach((v) => {
            v.supplierName = supplierName;
          });
        }

        // 本单应收、本单欠款需要重算
        const { discountTotalAmount, payableArrears } = echoRecalculateAmount(
          goodsList,
          returnFreightIncomeAmount,
          payableAmount,
        );

        const values = {
          ...rest,
          businessType,
          supplierName,
          supplier:
            supplierName && supplierId
              ? { label: supplierName, value: supplierId }
              : undefined,
          prepaidPayment,
          payableAmount,
          billStatus,
          departmentId: wholeDepartmentId,
          billDateTime: billDateTime ? dayjs(billDateTime) : undefined,
          settlementTime: settlementTime ? dayjs(settlementTime) : undefined,
          consigneeAddressId: addressItems,
          goodsList,
          returnFreightIncomeAmount,
          discountTotalAmount,
          payableArrears,
          ...formatLabelInValueEchoParams(res.data),
        };

        void getCustomerAccountAdvanceAmount({
          consumerId,
          isConsumerChange: false,
          lastPrepaidPayment:
            billStatus === 2 ? Number(discountTotalAmount) : 0,
          detailInfo: values,
        });
        if (res.data?.warehouseId) {
          void getWarehouseIsCloud(res.data?.warehouseId);
        }
      } else {
        setDetailLoading(false);
      }
    },
    [
      echoRecalculateAmount,
      getCustomerAccountAdvanceAmount,
      handleEchoFormatGoodsList,
      queryAddressIds,
      querySaleBillDetail,
    ],
  );

  useEffect(() => {
    id && getSaleBillDetail(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  /** 获取客户的销售税率 */
  const getDistributorTax = useCallback(
    async (
      goodsList: SaleReturnBillDetailDTO[],
      distributorId?: string | number,
    ) => {
      if (distributorId) {
        const { success, data } = await merchantBaseInfoQueryTax({
          id: distributorId,
        });
        if (success) {
          const newData = Number(data);
          return goodsList.map((item) => {
            /** 税率(优先使用客户的销售税率) */
            let tax = 0;
            if (!item?.isBom) {
              tax = isNaN(newData) ? Number(item?.taxRate) || 0 : newData;
            }

            return { ...item, tax };
          });
        }
      }

      return goodsList;
    },
    [merchantBaseInfoQueryTax],
  );

  /**根据客户和当前商品的规格id和数量，去获取最新的折前单价
   * 子商品、赠品不参与匹配
   */
  const getGoodsSpecialPriceBySkuInfo = useCallback(
    async (obj: {
      /**开单日期 */
      promotionDate?: Date;
      /**客户id */
      distributorId?: string;
      /** 所有已选商品list */
      goodsList: SaleReturnBillDetailDTO[];
      /** 有改动的商品list */
      goodsListChanged: SaleReturnBillDetailDTO[];
      /**删除商品、标记赠品额外参数 */
      extraSkuInfos?: SkuInfosDTO[];
      /**删除商品、标记赠品额外参数 */
      extraModifiedSkuIdList?: string[];
      /**是否是导入,导入时折扣、折前单价未填写时才取价格策略 */
      isImport?: boolean;
      /** 是否重新匹配客户销售税率 */
      reQueryTax?: boolean;
    }) => {
      const {
        distributorId,
        promotionDate,
        goodsList,
        goodsListChanged,
        extraSkuInfos = [],
        extraModifiedSkuIdList = [],
        isImport = false,
        reQueryTax = false,
      } = obj;
      const newGoodsList = reQueryTax
        ? await getDistributorTax(goodsList, distributorId)
        : goodsList;

      let result = newGoodsList;
      //子商品、赠品、原单商品不参与价格策略
      const skuInfos = newGoodsList
        ?.map((item) => {
          return !item.isChild && !item.isGift && !item.returnBillNo
            ? {
                uid: item.uid,
                id: item.skuId,
                skuCount: Number(item.saleQty || 0),
              }
            : null;
        })
        ?.filter(Boolean) as SkuInfosDTO[];
      const modifiedSkuIdList = goodsListChanged
        ?.map((item) =>
          !item.isChild && !item.isGift && !item.returnBillNo
            ? item?.skuId
            : null,
        )
        .filter(Boolean);
      const newSkuInfos = [...skuInfos, ...extraSkuInfos];
      const newModifiedSkuIdList = [
        ...modifiedSkuIdList,
        ...extraModifiedSkuIdList,
      ];
      if (
        distributorId &&
        newSkuInfos?.length &&
        newModifiedSkuIdList?.length
      ) {
        const params = {
          calculatePriceType: 1,
          distributorBaseInfoId: distributorId,
          promotionDate: promotionDate
            ? formatDateAndTime(promotionDate)
            : undefined,
          skuInfos: newSkuInfos,
          modifiedSkuIdList: newModifiedSkuIdList,
        };
        const res = await queryGoodsListSkuPrice(params);
        if (res.success && res.data?.salePriceList?.length) {
          const newList = newGoodsList?.map((item) => {
            const resResult = res.data?.salePriceList?.find(
              (item2) => item.uid === item2.uid,
            );
            if (resResult) {
              const newItem = {
                ...item,
                promotionFlag: resResult.promotionFlag,
              };

              if (isImport) {
                /**导入场景价格策略匹配 */
                if (!isNil(resResult.price) && isNil(newItem.costAmount)) {
                  //导入时，折前单价未填写才取价格策略
                  newItem.costAmount = Number(resResult.price);
                }
                if (isNil(newItem.discount)) {
                  //导入时，折扣未填写且价格策略未匹配上则默认为1
                  newItem.discount = Number(resResult.discount || 1);
                }
              } else {
                /**其他选择商品场景价格策略匹配 */
                if (!isNil(resResult.price)) {
                  newItem.costAmount = Number(resResult.price);
                }
                if (!isNil(resResult.discount)) {
                  newItem.discount = Number(resResult.discount);
                }
              }

              return newItem;
            }
            return item;
          });
          result = reCalcAllGoodsPrice(newList);
        }
      }

      setGoodsList(result);
      computeTotalAmount(result);
    },
    [
      computeTotalAmount,
      getDistributorTax,
      queryGoodsListSkuPrice,
      reCalcAllGoodsPrice,
      setGoodsList,
    ],
  );

  //获取店铺客户信息
  const getCustomerInfoByShopId = useCallback(
    async (shopId?: string) => {
      const { consumerId } = form.getFieldsValue();
      if (shopId && !consumerId) {
        const res = await queryCustomerInfoByShopId(shopId);
        if (res.success && res.data) {
          const { id, merchantCustomName = '' } = res.data;
          if (id) {
            const newConsumer = {
              label: merchantCustomName,
              value: id,
            };
            form.setFieldValue('consumerId', newConsumer);
            customIdRef.current = newConsumer;

            void getCustomerDefaultReceiveInfo(id);
            void getCustomerAccountAdvanceAmount({
              consumerId: id,
              isConsumerChange: false,
            });
            if (dataSource.length) {
              Modal.confirm({
                title: '提示',
                content: '切换客户是否需要按新选择的客户重新匹配价格',
                onOk: () => {
                  /**切换客户后，将所有折前单价设为0再去获取最新的折前单价 */
                  const newList = dataSource?.map((item) => {
                    return {
                      ...item,
                      costAmount: 0,
                    };
                  });
                  void getGoodsSpecialPriceBySkuInfo({
                    promotionDate: billDateTime,
                    distributorId: consumerId?.value,
                    goodsList: newList,
                    goodsListChanged: newList,
                  });
                },
              });
            }
          }
        }
      }
    },
    [
      form,
      billDateTime,
      queryCustomerInfoByShopId,
      dataSource,
      getCustomerAccountAdvanceAmount,
      getCustomerDefaultReceiveInfo,
      getGoodsSpecialPriceBySkuInfo,
    ],
  );
  /**优惠金额变化-计算商品分摊优惠金额*/
  const computeDiscountAmount = useCallback(
    (apportionAmount = 0) => {
      if (dataSource?.length) {
        const newList: SaleReturnBillDetailDTO[] = batchCalcDiscountAmount(
          apportionAmount,
          dataSource,
        );
        setGoodsList(newList);
        computeTotalAmount(newList);
      }
    },
    [batchCalcDiscountAmount, computeTotalAmount, dataSource, setGoodsList],
  );

  /**批量修改数量、折扣 */
  const handleBatchModify = useCallback(
    (name: string, value?: number) => {
      if (dataSource?.length && !isNil(value)) {
        const isChangeGiftStatus = !['saleQty', 'discount'].includes(name);
        const list = dataSource.map((r) => {
          return {
            ...r,
            isGift: isChangeGiftStatus ? false : r?.isGift,
          };
        });

        const newList: SaleReturnBillDetailDTO[] = batchModifyCalcGoodsPrice(
          list,
          name,
          value,
        );

        if (
          name === 'saleQty' &&
          newList.some((item) => item.promotionFlag) // 判断当前商品列表是否有命中促销策略的，有命中再查
        ) {
          void getGoodsSpecialPriceBySkuInfo({
            promotionDate: billDateTime,
            distributorId: consumerIdObj?.value,
            goodsList: newList,
            goodsListChanged: newList,
          });
        } else {
          setGoodsList(newList);
          computeTotalAmount(newList);
        }
      }
    },
    [
      billDateTime,
      computeTotalAmount,
      consumerIdObj?.value,
      dataSource,
      getGoodsSpecialPriceBySkuInfo,
      batchModifyCalcGoodsPrice,
      setGoodsList,
    ],
  );

  const computePriceCommon = useCallback(
    (obj: {
      row: SaleReturnBillDetailDTO;
      list: SaleReturnBillDetailDTO[];
      changed: CommonRecord;
      isQueryPrice?: boolean;
    }) => {
      const { row, list, changed, isQueryPrice } = obj;
      const { isBom, isChild } = row;

      /**其他金额、数量修改 */
      let newList = [];
      if (isBom) {
        //组合品
        newList = calcBomGoodsPrice(row, list, changed);
      } else if (isChild) {
        //组合品--子商品
        newList = calcBomSubGoodsPrice(row, list, changed);
      } else {
        //单品
        newList = calcSingleGoodsPrice(row, changed);
      }

      //保证原始列表数据顺序
      const result: SaleReturnBillDetailDTO[] = list.map((itemA) => {
        const itemB = newList.find((itemB) => itemB.uid === itemA.uid);
        return itemB ? itemB : itemA;
      });
      setGoodsList(result);
      computeTotalAmount(result);
      // 额外需要判断是否命中促销策略才查策略价格
      if (isQueryPrice) {
        const extraSkuInfos = [];
        const extraModifiedSkuIdList = [];
        //标记为赠品时特殊处理-将当前行商品数量传0
        if ('isGift' in changed && row?.isGift) {
          extraSkuInfos.push({
            uid: row?.uid,
            id: row?.skuId,
            skuCount: 0,
          });
          extraModifiedSkuIdList.push(row.skuId);
        }

        void getGoodsSpecialPriceBySkuInfo({
          promotionDate: billDateTime,
          distributorId: consumerIdObj?.value,
          goodsList: result,
          goodsListChanged: [row],
          extraSkuInfos,
          extraModifiedSkuIdList,
        });
      }
    },
    [
      billDateTime,
      calcBomGoodsPrice,
      calcBomSubGoodsPrice,
      calcSingleGoodsPrice,
      computeTotalAmount,
      consumerIdObj,
      getGoodsSpecialPriceBySkuInfo,
      setGoodsList,
    ],
  );

  /**标记赠品 */
  const handleMarkGift = useCallback(
    (value: boolean, row: SaleBillDetailDTO) => {
      const obj = {
        ...initialAmount,
        isGift: value,
      };
      const newRow = { ...row, ...obj };
      const newList = computeMarkGiftStatus(value, newRow, dataSource);

      // 退货单商品不调用
      let isQueryPrice = false;
      if (!row.returnBillId) {
        // 取消赠品 都要调用
        // 标记赠品 普通商品不调用，促销要调用
        isQueryPrice = !value || !!row.promotionFlag;
      }

      computePriceCommon({
        row: newRow,
        list: newList,
        changed: {
          isGift: value,
        },
        isQueryPrice,
      });

      setTimeout(() => {
        editableTableRef.current?.validateFields();
      });
    },
    [computeMarkGiftStatus, dataSource, computePriceCommon],
  );

  const onRowDataChange = useCallback(
    (
      row: SaleReturnBillDetailDTO,
      list: SaleReturnBillDetailDTO[],
      changed: CommonRecord,
    ) => {
      /**备注 */
      if ('remark' in changed) {
        setGoodsList(list);
        return;
      } else {
        /**其他金额、数量修改 */
        /**一旦修改金额则取消标记为赠品，修改数量、折扣除外 */
        const isChangeGiftStatus = !(
          'saleQty' in changed || 'discount' in changed
        );
        let newList = list;
        const newRow = {
          ...row,
          isGift: isChangeGiftStatus ? false : row?.isGift,
        };

        /**一旦修改金额则取消标记赠品*/
        if (newRow?.isBom && isChangeGiftStatus) {
          newList = computeMarkGiftStatus(false, newRow, dataSource);
        }

        /**需要查询价格策略
         * 1、数量修改且不是赠品
         * 2、赠品时修改了金额
         * 3、不是选单商品
         */
        const isQueryPrice: boolean =
          ((!row?.isGift && 'saleQty' in changed && row.promotionFlag) ||
            (row?.isGift && isChangeGiftStatus)) &&
          !row?.returnBillNo;
        computePriceCommon({
          row: newRow,
          list: newList,
          changed,
          isQueryPrice,
        });
      }
    },
    [setGoodsList, computeMarkGiftStatus, dataSource, computePriceCommon],
  );

  /***查看所选商品是否已经存在 */
  // const checkGoodsIsExist = useCallback(
  //   (list: SaleReturnBillDetailDTO[]) => {
  //     const existGoods = dataSource.filter((item) =>
  //       list.some(
  //         (listItem) =>
  //           listItem.billId === item.returnBillId &&
  //           listItem.skuId === item.skuId,
  //       ),
  //     );
  //     if (existGoods.length > 0) {
  //       msgInfo('已自动过滤重复商品');

  //       return list.filter(
  //         (listItem) =>
  //           !existGoods.some(
  //             (existItem) =>
  //               listItem.billId === existItem.returnBillId &&
  //               listItem.skuId === existItem.skuId,
  //           ),
  //       );
  //     } else {
  //       return list;
  //     }
  //   },
  //   [dataSource],
  // );

  /***
   * 单据内部排序
   */
  const sortedDataSource = useCallback((dataSource: SaleBillDetailDTO[]) => {
    return dataSource.sort((a, b) => {
      // 判断单号是否存在
      const hasBillNoA = a.billNo !== undefined && a.billNo !== null;
      const hasBillNoB = b.billNo !== undefined && b.billNo !== null;

      if (hasBillNoA && !hasBillNoB) {
        return -1; // 单号存在排在前面
      } else if (!hasBillNoA && hasBillNoB) {
        return 1; // 单号不存在排在后面
      } else if (hasBillNoA && hasBillNoB) {
        // 单号都存在，按单号排序
        if (a?.billNo < b?.billNo) {
          return -1;
        } else if (a?.billNo > b?.billNo) {
          return 1;
        } else {
          return 0; // 单号相同，保持原有顺序
        }
      } else {
        return 0; // 单号都不存在，保持原有顺序
      }
    });
  }, []);
  /**弹窗选择订单*/
  const onSelectedBillFromBill = useCallback(
    (v: SalesReturnedDetailDTO[]) => {
      const {
        shopId: shopIdFromBill,
        shopName,
        warehouseId: warehouseIdFromBill,
        warehouseName,
      } = v[0];
      const { shopId, warehouseId } = form.getFieldsValue();

      if (!shopId) {
        form.setFieldValue('shopId', {
          value: shopIdFromBill,
          label: shopName,
        });
      }
      if (!warehouseId) {
        if (warehouseIdFromBill) {
          void getWarehouseIsCloud(warehouseIdFromBill);
        }

        form.setFieldValue('warehouseId', {
          value: warehouseIdFromBill,
          label: warehouseName,
        });
      }
    },
    [form, getWarehouseIsCloud],
  );

  const goodsSelectCheck = useCallback(
    (list: SaleBillDetailDTO[]) => {
      // 校验通过原单添加的商品是否有重复的
      const isExistGoods = list.find((item) => {
        // 过滤销售出库单选择的商品，根据出库单编号和商品明细id过滤
        return !!dataSource.find(
          (ele) =>
            ele.returnBillNo &&
            ele.returnBillNo === item.returnBillNo &&
            ele.returnBillDetailId === item.returnBillDetailId, // 销售出库单可能存在多个相同商品
        );
      });
      if (isExistGoods) {
        msgWarn(`【${isExistGoods.goodsName}】已添加，请勿重复添加`);
        return false;
      }

      const newConsumerId = list.find((item) => !!item.consumerId)?.consumerId;
      const existConsumerId = dataSource.find(
        (item) => !!item.consumerId,
      )?.consumerId;
      /** 存在销售出库单的商品且未清除与退货客户的联系 */
      const existReturnBill = dataSource.some(
        (r) => !!r?.returnBillNo || !!r?.returnBillId,
      );

      // 校验是否是同一个供应商的入库单
      if (
        newConsumerId &&
        existConsumerId &&
        newConsumerId !== existConsumerId &&
        existReturnBill
      ) {
        msgWarn(`仅支持选择同一退货客户的销售出库单`);
        return false;
      }

      return true;
    },
    [dataSource],
  );

  /** 弹窗添加销售出库单的商品*/
  const onSelectedGoodsFromBill = useCallback(
    (list: SaleReturnBillDetailDTO[]) => {
      const flatList = preprocessSelectedGoods(list);
      /***如果店铺和仓库没有选择则将所选订单 */
      const selectedList = flatList?.map((item) => {
        /**是否赠品 */
        const isGift = Boolean(item.isGift);
        /**子商品数量 */
        const saleQty = Number(item.saleQty) || 1;
        //赠品的金额默认全部为0
        const initObj = isGift ? initialAmount : {};

        const {
          tax, // 税率
          taxAmount, // 税额
          taxCostAmount, // 折前不含税单价
          taxTotalAmount, // 折前不含税金额
          taxDiscountCostAmount, // 折后不含税单价
          taxDiscountTotalAmount, // 折后不含税金额
          ...rest
        } = item;

        return {
          ...rest,
          id: null,
          uid: item.uid,
          [parentFieldName]: item[parentFieldName], //组合品id，用于子商品和组合品关联（子商品才有该字段）
          goodsId: item.goodsId, //商品id
          skuId: item.skuId, //规格id
          discount: Number(item.discount) || 1, //折扣-默认为1
          saleQty, //子商品数量
          returnBillNo: item.billNo,
          returnBillId: item.billId,
          returnBillDetailId: item.id,
          ...initObj,
          // 未开启税率时，后端依然会存税率相关的值，但前端保存时不需要，这里不存
          ...(openTaxRate
            ? {
                tax,
                taxAmount,
                taxCostAmount,
                taxTotalAmount,
                taxDiscountCostAmount,
                taxDiscountTotalAmount,
              }
            : {}),
        };
      }) as unknown as SaleBillDetailDTO[];

      /**校验添加商品后判断单据是否会超过最大限制  */
      if (!checkAfterSelected(selectedList?.length)) {
        return;
      }

      if (!goodsSelectCheck(selectedList)) {
        return;
      }

      const originList = [...dataSource, ...selectedList];
      const newList = originList;
      //保证原始列表数据顺序
      const result = originList.map((itemA) => {
        const itemB = newList.find((itemB) => itemB.uid === itemA.uid);
        return itemB ? itemB : itemA;
      });
      const { consumerId } = form.getFieldsValue();
      void getGoodsSpecialPriceBySkuInfo({
        promotionDate: billDateTime,
        distributorId: consumerId?.value,
        goodsList: sortedDataSource(result),
        goodsListChanged: selectedList,
      });
    },
    [
      checkAfterSelected,
      goodsSelectCheck,
      dataSource,
      getGoodsSpecialPriceBySkuInfo,
      billDateTime,
      form,
      sortedDataSource,
      parentFieldName,
      openTaxRate,
    ],
  );

  const onSelectedGoods = useCallback(
    (list: BasicGoodsPageSkuDTO[], isImport = false) => {
      const flatList = onFlatList(list) as SaleReturnBillDetailDTO[];
      const selectedList = flatList?.map((item) => {
        /**是否赠品 */
        const isGift = Boolean(item.gift);
        /**子商品数量 */
        const saleQty = Number(item.goodsNum) || 1;
        /**子商品分摊比例 */
        const ratio = Number(item.apportionmentRatio) || 0;
        /**折前单价 */
        const costAmount = !isNil(item.costAmount)
          ? Number(item.costAmount)
          : undefined;

        /**折扣 */
        let newDiscount: number | undefined = !isNil(item.discount)
          ? Number(item.discount)
          : 1;
        /* 导入商品时，未设置折扣且未匹配到价格策略时才设置默认折扣为1 */
        if (isImport && isNil(item.discount) && consumerIdObj?.value) {
          newDiscount = undefined;
        }

        //赠品的金额默认全部为0
        const initObj = isGift ? initialAmount : {};
        /**子商品分摊比例、数量 */
        const subItem = {
          ratio: item.isChild ? ratio : undefined, //子商品分摊比例（子商品才有该字段）
          originQuality: item.isChild ? saleQty : undefined, //子商品原始数量
        };
        /** 商品税率(回显时优先取tax字段) */
        const newTax =
          isNil(item?.tax || item?.taxRate) || item?.isBom
            ? 0
            : Number(item?.tax || item?.taxRate);

        return {
          uid: item.uid,
          [parentFieldName]: item[parentFieldName] as string, //组合品id，用于子商品和组合品关联（子商品才有该字段）
          goodsId: item.goodsId, //商品id
          skuId: item.id, //规格id
          goodsName: item.goodsName, //商品名称
          goodsCode: item.goodsNo, //商品编码
          skuName: item.goodsSkuName, //规格名称
          skuCode: item.goodsSkuNo, //规格编码
          remark: item.remark, //备注
          costAmount, //折前单价-默认为0
          discountAmount: 0, //优惠分摊金额-默认为0
          discount: newDiscount, //折扣
          saleQty, //子商品数量
          isGift, //是否是赠品
          isBom: item.isBom, //是否组合品
          isChild: item.isChild, //是否组合品-子商品
          expand: item.expand, //子商品-展开/收起状态
          pricingPrice: item.pricingPrice || item.price, // 定价
          isbn: item.isbn, // isbn
          publisherName: item.publisherName, // 出版社
          brandName: item.brandName, // 品牌
          returnBillId: null,
          returnBillNo: null,
          taxRate: newTax, // 商品税率
          tax: newTax, // 税率
          ...initObj,
          ...subItem,
        };
      }) as unknown as SaleReturnBillDetailDTO[];

      /**校验添加商品后判断单据是否会超过最大限制  */
      if (!checkAfterSelected(selectedList?.length)) {
        return;
      }

      const originList = [...dataSource, ...selectedList];
      const newList = reCalcAllGoodsPrice(originList);
      //保证原始列表数据顺序
      const result = originList.map((itemA) => {
        const itemB = newList.find((itemB) => itemB.uid === itemA.uid);
        return itemB ? itemB : itemA;
      });

      void getGoodsSpecialPriceBySkuInfo({
        promotionDate: billDateTime,
        distributorId: consumerIdObj?.value?.toString(),
        goodsList: sortedDataSource(result),
        goodsListChanged: selectedList,
        isImport,
        reQueryTax: true,
      });
    },
    [
      billDateTime,
      checkAfterSelected,
      consumerIdObj?.value,
      dataSource,
      getGoodsSpecialPriceBySkuInfo,
      onFlatList,
      parentFieldName,
      reCalcAllGoodsPrice,
      sortedDataSource,
    ],
  );

  /**导入商品 */
  const getImportGoodsList = useCallback(
    (list: BasicGoodsPageSkuDTO[]) => {
      /**导入同时支持修改数量、折前单价、折扣，需重算 */
      if (list?.length) {
        onSelectedGoods(list, true);
      }
    },
    [onSelectedGoods],
  );

  const handleDelete = useCallback(
    (row: SaleBillDetailDTO) => {
      const { uid } = row;
      //删除套餐时需同时删除套餐中子商品
      const newList = dataSource?.filter((item) => {
        return uid !== item?.uid && uid !== item?.[parentFieldName];
      });

      if (row.promotionFlag) {
        //删除商品时特殊处理--将当前行商品数量传0
        void getGoodsSpecialPriceBySkuInfo({
          promotionDate: billDateTime,
          distributorId: form.getFieldValue('consumerId')?.value as string,
          goodsList: newList,
          goodsListChanged: [row],
          extraSkuInfos: [
            {
              uid: row?.uid,
              id: row?.skuId,
              skuCount: 0,
            },
          ],
        });
      } else {
        setGoodsList(newList);
        computeTotalAmount(newList);
      }
    },
    [
      billDateTime,
      computeTotalAmount,
      dataSource,
      form,
      getGoodsSpecialPriceBySkuInfo,
      parentFieldName,
      setGoodsList,
    ],
  );

  /**一键分摊 */
  const handleQuickShare = useCallback(() => {
    const { discountAmount } = form.getFieldsValue();
    computeDiscountAmount(Number(discountAmount || 0));
  }, [computeDiscountAmount, form]);

  /**保存 */
  const handleFinish = useCallback(
    async (params: any) => {
      const api = id ? editSaleReturnBill : addSaleBill;
      const res = await api(params);
      if (res.success) {
        msgSuccess(`${id ? '编辑' : '新增'}成功`);
        const receiptId = id || res.data;
        if (receiptId) {
          closeAndRefreshPrevTab();
          openTab(routerMap.salesReturnedDetail.route, {
            search: { id: receiptId, ignoreAuth: true },
          });
        }
      }
    },
    [addSaleBill, closeAndRefreshPrevTab, editSaleReturnBill, id, openTab],
  );

  /**判断是不是云仓 */
  const { mutate: isQimenOwnerWarehouse } = useMutation(
    basicWarehouseIsQimenOwnerWarehouse,
  );

  const handleCheckCloudWarehouse = useCallback(
    async (values: any) => {
      const { warehouseId: warehouseIdLabelInValue } = form.getFieldsValue();
      const warehouseId = warehouseIdLabelInValue?.value;
      if (isNil(warehouseId)) {
        await handleFinish(values);
      }

      const res = await isQimenOwnerWarehouse({ id: warehouseId });
      if (res.success && res?.data && !qimenOrderDisabled) {
        Modal.confirm({
          title: '提示',
          content: '退货仓为云仓仓库，单据将推送云仓',
          okText: '推送云仓',
          onOk: () => {
            void handleFinish({
              ...values,
              billStatus: DockingCloudWHBillStatusType['待云仓处理'],
            });
          },
        });
      } else {
        await handleFinish(values);
      }
    },
    [form, handleFinish, isQimenOwnerWarehouse, qimenOrderDisabled],
  );

  /**前置条件校验都通过后再去校验单据编号*/
  const handleCheckBillNoRepeat = useCallback(
    async (values: any) => {
      const { businessType, billNo } = form.getFieldsValue();
      if (businessType && billNo) {
        const params = {
          id,
          businessType,
          billNo,
        };
        const res = await checkBillNoRepeated(params);
        if (res.success && res.data) {
          const { continues, continuesResultList } = res.data;
          if (continues && !continuesResultList?.length) {
            // 校验通过判断云仓，推送云仓
            await handleCheckCloudWarehouse(values);
          } else {
            //展示校验不通过信息
            if (saveFailedReasonModalRef?.current) {
              saveFailedReasonModalRef?.current?.showModal(res.data);
            }
          }
        }
      }
    },
    [checkBillNoRepeated, form, handleCheckCloudWarehouse, id],
  );

  /**新增编辑保存前校验 */
  const handleCheck = useCallback(
    async (params: any) => {
      const res = await saveBeforeCheck(params);
      if (res.success && res.data) {
        const { continues, continuesResultList } = res.data;

        if (continues && !continuesResultList?.length) {
          /**继续校验单据编号是否重复 */
          await handleCheckBillNoRepeat(params);
        } else {
          //展示校验不通过信息
          if (saveFailedReasonModalRef?.current) {
            saveFailedReasonModalRef?.current?.showModal(res.data);
          }
        }
      }
    },
    [handleCheckBillNoRepeat, saveBeforeCheck],
  );

  const formatGoodsList = useCallback(
    (goodsList: SaleBillDetailDTO[]) => {
      const newList = formatGoodsListPriceParams(goodsList);
      const goodsListValue = newList.map((item) => {
        const {
          goodsId,
          skuId,
          saleQty,
          costAmount,
          discountAmount,
          discountCostAmount,
          discountTotalAmount,
          remark,
          ...rest
        } = item;

        let returnBillDetailId;
        if (rest?.returnBillId) {
          returnBillDetailId = rest?.returnBillDetailId
            ? rest?.returnBillDetailId
            : rest?.id;
        } else {
          returnBillDetailId = null;
        }

        return {
          ...rest,
          goodsId,
          skuId,
          saleQty,
          costAmount,
          remark,
          discountTotalAmount,
          returnBillId: rest?.returnBillId,
          returnBillDetailId: returnBillDetailId,
          discountAmount,
          discountCostAmount,
        };
      });
      return goodsListValue;
    },
    [formatGoodsListPriceParams],
  );

  const getBillStatus = useMemo(
    () => (isDraft: boolean) => {
      if (detailInfo?.extOriginalId) {
        return detailInfo.billStatus;
      }
      return isDraft
        ? DockingCloudWHBillStatusType['草稿']
        : DockingCloudWHBillStatusType['已确认']; // 草稿箱=1，直接保存=2
    },
    [detailInfo],
  );

  const handleFormatValues = useCallback(
    async (isDraft: boolean) => {
      const values = isDraft
        ? form.getFieldsValue()
        : await form.validateFields();
      const {
        aiAddress,
        departmentId,
        billDateTime,
        settlementTime,
        consigneeAddressId,
        goodsList = [],
        discountTotalAmount,
        shopId,
        consumerId,
        warehouseId,
        ...rest
      } = values;
      const newGoodsList = await queryPromotionStrategyId({
        calculatePriceType: 1,
        distributorId: consumerId?.value?.toString() || '',
        promotionDate: values.billDateTime,
        goodsList,
      });
      const saleBillDetailList = onRestoreList(formatGoodsList(newGoodsList));

      //部门子级id
      const departmentIdValue = departmentId?.length
        ? departmentId[departmentId?.length - 1]
        : undefined;

      //地址子级id
      const lastItem = consigneeAddressId?.length
        ? consigneeAddressId[consigneeAddressId?.length - 1]
        : {};

      // 新增省、市、区、街道
      const [consigneeProvince, consigneeCity, consigneeArea, consigneeTown] =
        consigneeAddressId?.map((item: { label: string }) => item.label) ?? [];

      const params = {
        ...rest,
        id,
        consigneeProvince,
        consigneeCity,
        consigneeArea,
        consigneeTown,
        billStatus: getBillStatus(isDraft),
        departmentId: departmentIdValue,
        consigneeAddressId: lastItem?.value,
        billDateTime: billDateTime
          ? formatDateAndTime(billDateTime)
          : undefined,
        settlementTime: settlementTime
          ? formatDateAndTime(settlementTime)
          : undefined,
        saleBillDetailList,
        discountTotalAmount,
        ...formatLabelInValueSaveParams(values),
      };
      return params;
    },
    [
      form,
      queryPromotionStrategyId,
      onRestoreList,
      formatGoodsList,
      id,
      getBillStatus,
    ],
  );

  /**保存 */
  const handleSave = useCallback(
    async (isDraft = false) => {
      isSaveDraftRef.current = isDraft;
      const values = await handleFormatValues(isDraft);
      if (values) {
        if (isDraft) {
          await handleFinish(values);
        } else {
          await handleCheck(values);
        }
      }
    },
    [handleCheck, handleFinish, handleFormatValues],
  );

  /**继续保存 */
  const handleSaveContinue = useCallback(
    async (list?: NewResultGoodsDTO[]) => {
      if (list?.length && dataSource.length) {
        /**
         * 将固定成本价根据行号（rowNO）追加字段（handWriteCostPrice）
         * const list = [
            { rowNo: 1, handWriteCostPrice: 1 },
            { rowNo: 3, handWriteCostPrice: 1 },
            ]
         */

        list?.forEach((item) => {
          // 行号转换成索引
          const rowIndex = +item.rowNo - 1;
          dataSource[rowIndex].handWriteCostPrice = item.handWriteCostPrice;
        });
        setGoodsList(dataSource);
      }

      isSaveDraftRef.current = false;
      const values = await handleFormatValues(false);
      await handleCheckBillNoRepeat(values);
    },
    [handleCheckBillNoRepeat, handleFormatValues, setGoodsList, dataSource],
  );

  /**保存校验不通过-生成新的单据编号 */
  const onCreateReceiptNo = useCallback(async () => {
    const { businessType } = form.getFieldsValue();
    businessType && (await initReceiptNumber(businessType));
  }, [form, initReceiptNumber]);

  /**保存校验不通过-手动修改单据编号 */
  const onEditReceiptNo = useCallback(() => {
    const msg = '请重新填写单据编号';
    form.setFields([
      {
        name: 'billNo',
        errors: [msg],
      },
    ]);
    billNoRepeatRef.current = msg;
  }, [form]);

  const modifyPriceAndDiscountByModal = useCallback(
    (
      values: Partial<SalesReturnedFormFields>,
      list: SaleReturnBillDetailDTO[],
    ) => {
      /** 查看是否有关联原单的商品 */
      const isConnectBills = list?.some((item) => item.returnBillId);
      /** 客户 */
      const consumerId = values['consumerId'];

      void getCustomerDefaultReceiveInfo(consumerId?.value?.toString() || '');
      void getCustomerAccountAdvanceAmount({
        consumerId: consumerId?.value?.toString(),
        isConsumerChange: true,
      });

      if (consumerId && list?.length && !isConnectBills) {
        Modal.confirm({
          title: '提示',
          content: `切换客户是否需要按新选择的客户重新匹配${openTaxRate ? '单价/折扣/税率' : '价格'}？`,
          onOk: () => {
            // 切换客户后，将所有折前单价设为0再去获取最新的折前单价
            const newList = list?.map((item) => {
              return {
                ...item,
                costAmount: 0,
                returnBillId: undefined,
                returnBillNo: undefined,
                returnBillDetailId: undefined,
                consumerId: undefined,
                consumerName: undefined,
              } as SaleReturnBillDetailDTO;
            });
            void getGoodsSpecialPriceBySkuInfo({
              promotionDate: billDateTime,
              distributorId: consumerId?.value?.toString(),
              goodsList: newList,
              goodsListChanged: newList,
              reQueryTax: true,
            });
          },
        });
      }
    },
    [
      billDateTime,
      getCustomerAccountAdvanceAmount,
      getCustomerDefaultReceiveInfo,
      getGoodsSpecialPriceBySkuInfo,
      openTaxRate,
    ],
  );

  const handleConfirmConsumerChange = useCallback(
    (consumer?: IOption) => {
      const preCustomerId = customIdRef.current;
      if (preCustomerId) {
        const isChanged = preCustomerId?.value !== consumer?.value;
        if (isChanged) {
          customIdRef.current = consumer;
        }

        //查看是否有关联原单的商品
        const isConnectBills = dataSource?.some((item) => item.returnBillId);
        if (isChanged && dataSource?.length > 0 && isConnectBills) {
          Modal.confirm({
            title: '提示',
            content: '切换客户后，将清除与原单的关联，是否继续？',
            onCancel: () => {
              form.setFieldsValue({
                consumerId: preCustomerId,
              });
              customIdRef.current = preCustomerId;
            },
            onOk: () => {
              // 切换客户后，将所有折前单价设为0再去获取最新的折前单价，并清除原单客户信息
              customIdRef.current = consumer;
              const newList = dataSource?.map((item) => {
                return {
                  ...item,
                  costAmount: 0,
                  returnBillId: undefined,
                  returnBillNo: undefined,
                  returnBillDetailId: undefined,
                  discountAmount: 0,
                  consumerId: undefined,
                  consumerName: undefined,
                };
              }) as SaleReturnBillDetailDTO[];
              modifyPriceAndDiscountByModal({ consumerId: consumer }, newList);
            },
          });
        }
      } else {
        customIdRef.current = consumer;
        modifyPriceAndDiscountByModal({ consumerId: consumer }, dataSource);
      }
    },
    [dataSource, form, modifyPriceAndDiscountByModal],
  );

  /**表单值变化 */
  const onValuesChange = useCallback(
    (values: SalesReturnedFormFields) => {
      //单据编号改变
      if ('billNo' in values) {
        billNoRepeatRef.current = null;
      }

      //开单日期
      if ('billDateTime' in values) {
        const billDateTime = values['billDateTime'];
        const { consumerId } = form.getFieldsValue();
        if (consumerId && dataSource?.length) {
          void getGoodsSpecialPriceBySkuInfo({
            promotionDate: billDateTime,
            distributorId: consumerId?.value?.toString(),
            goodsList: dataSource,
            goodsListChanged: dataSource,
          });
        }
      }

      //客户改变
      if ('consumerId' in values) {
        handleConfirmConsumerChange(values['consumerId']);
      }

      //店铺改变
      if ('shopId' in values) {
        const shopId = values['shopId'];
        void getCustomerInfoByShopId(shopId?.value);
        void getWarehouseInfoByShopId(shopId?.value);
      }

      //优惠金额改变
      if ('discountAmount' in values) {
        computeDiscountAmount(Number(values['discountAmount'] || 0));
      }

      //运费收入-改变
      if ('returnFreightIncomeAmount' in values) {
        computeArrears({ sumAmount: Number(total.discountTotalAmount || 0) });
      }

      //付款金额改变
      if ('payableAmount' in values) {
        computeArrears({
          sumAmount: Number(total.discountTotalAmount || 0),
          payAmount: Number(values['payableAmount'] || 0),
        });
        form.validateFields(['payableAccountId']);
      }

      /**业务员改变查询所属部门信息 */
      onSalesManChange(values);
      /**付款账户改变后查询默认结算方式 */
      onPaymentAccountChange(values);
    },
    [
      onSalesManChange,
      onPaymentAccountChange,
      form,
      dataSource,
      getGoodsSpecialPriceBySkuInfo,
      handleConfirmConsumerChange,
      getCustomerInfoByShopId,
      getWarehouseInfoByShopId,
      computeDiscountAmount,
      computeArrears,
      total.discountTotalAmount,
    ],
  );

  const handleCancel = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  const handleAdd = useCallback(() => {
    closeAndRefreshPrevTab();
    openTab(routerMap.salesReturnedAdd.route);
  }, [closeAndRefreshPrevTab, openTab]);

  /**智能识别 */
  const handleAddressRecognitionEcho = useCallback(
    (obj: AddressRecognitionData) => {
      const { name, phone, tel, lastNode, detailAddress } = obj;
      form?.setFieldValue('consigneeName', name);
      form?.setFieldValue('consigneePhone', phone);
      form?.setFieldValue('consigneeTelephone', tel);
      form?.setFieldValue('consigneeDetailAddress', detailAddress);
      if (lastNode) {
        form?.setFieldValue('consigneeAddressId', [lastNode]);
        addressCascaderRef?.current?.onManualTriggerEcho([lastNode]);
      }
    },
    [form],
  );

  /**保存、保存草稿按钮loading */
  const { saveLoading, saveDraftLoading } = useMemo(() => {
    const loading =
      checkLoading || checkBillNoLoading || addLoading || editLoading;
    return {
      saveLoading: !isSaveDraftRef.current && loading,
      saveDraftLoading: isSaveDraftRef.current && loading,
    };
  }, [addLoading, checkBillNoLoading, checkLoading, editLoading]);

  const getPriceByFormula = useCallback(
    async (value: PriceCalculateType, fieldName: string) => {
      const skuIdList =
        dataSource
          .filter((v) => v?.skuId !== undefined && !v?.isChild)
          .map((v) => v.skuId) || [];
      const {
        warehouseId: warehouse,
        supplier,
        consumerId,
      } = form.getFieldsValue();

      const newList = await calcPriceByFormula(
        skuIdList,
        value,
        dataSource,
        fieldName,
        warehouse?.value,
        supplier?.value ? `${supplier?.value}` : undefined,
        consumerId?.value ? `${consumerId?.value}` : undefined,
      );

      if (newList) {
        // 需要把已经标记为赠品的改成未赠品
        const list = newList.map((r) => ({
          ...r,
          isGift: false,
        }));
        setGoodsList(list);
      }
    },
    [calcPriceByFormula, dataSource, form, setGoodsList],
  );
  return {
    ...props,
    isDetail,
    isEdit,
    isQimenOrder,
    businessType,
    consumerId: consumerIdObj,
    billNoRepeatRef,
    saveFailedReasonModalRef,
    editableTableRef,
    addressCascaderRef,
    form,
    dataSource,
    expandColumn,
    detailInfo,
    detailLoading,
    restAdvancePayment,
    getPriceByFormula,
    accountAdvanceAmount,
    departmentOptions,
    isLoading,
    saveLoading,
    saveDraftLoading,
    rules,
    openTaxRate,
    onRowDataChange,
    onSelectedGoods,
    handleBatchModify,
    handleDelete,
    handleMarkGift,
    handleSave,
    handleSaveContinue,
    handleCancel,
    goodsListValidator,
    onCreateReceiptNo,
    onEditReceiptNo,
    onValuesChange,
    handleAdd,
    handleQuickShare,
    handleAddressRecognitionEcho,
    onSelectedGoodsFromBill,
    onSelectedBillFromBill,
    total,
    checkBeforeClick,
    getImportGoodsList,
  };
};
