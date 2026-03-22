import { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { isNil } from 'lodash-es';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import {
  Form,
  Modal,
  msgSuccess,
  type EditableTableRef,
  type IOption,
} from '@slt/base-ui';
import type {
  OutWarehouseFormValues,
  OutWarehouseInfoProps,
  SaleBillDetailDTO,
} from '../../types';
import { useMutation } from '@slt/net-query';
import { useActions, useOpenTaxRate } from '@/store/system';
import {
  basicBillCalculateExpireTime,
  basicBillNoGeneratorGen,
  basicGoodsListSkuPrice,
  basicWarehouseGetShopWarehouse,
  billAddSaleBill,
  billBillNoRepeated,
  billCheckAddOrEditSaleBill,
  billEditSaleBill,
  billQuerySaleBillDetail,
  basicDistributorMerchantGetShopCustomer,
  financeQueryCustomerAccountAdvanceAmount,
  merchantGetDefaultReceiveInfo,
  type BasicGoodsPageSkuDTO,
  type SaleBillDetailParams,
  type SkuInfosDTO,
  basicWarehouseIsQimenOwnerWarehouse,
  basicMerchantBaseInfoQueryTax,
} from '@slt/services';
import type { SaveFailedReasonModalRef } from '@/components/biz/receipt/saveFailedReasonModal/types';
import {
  defaultDateFormat,
  formatDateAndTime,
  retainNumberTwoDecimal,
  type CommonRecord,
} from '@slt/base-utils';
import {
  useDepartments,
  useEditableTableValidatorRules,
  type AddressCascaderRef,
  type PriceCalculateType,
} from '@slt/biz-ui';
import {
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

export const useOutWarehouseInfo = (props: OutWarehouseInfoProps) => {
  const { id, type, getWarehouseIsCloud } = props;
  const [dataSource, setDataSource] = useState<SaleBillDetailDTO[]>([]);
  /**客户可用预收款总额 */
  const [accountAdvanceAmount, setAccountAdvanceAmount] = useState(0);
  /**供应商剩余可用预付款总额 */
  const [restAdvancePayment, setRestAdvancePayment] = useState(0);
  const [detailInfo, setDetailInfo] = useState<Partial<SaleBillDetailParams>>();
  const [detailLoading, setDetailLoading] = useState(true);

  /**是否保存为草稿 */
  const isSaveDraftRef = useRef<boolean>(false);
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
  const { mutate: editSaleBill, isMutating: editLoading } =
    useMutation(billEditSaleBill);
  const { mutate: querySaleBillDetail } = useMutation(billQuerySaleBillDetail);
  const { mutate: queryCustomerAccountAdvanceAmount } = useMutation(
    financeQueryCustomerAccountAdvanceAmount,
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
  const { mutate: queryBillCalculateExpireTime } = useMutation(
    basicBillCalculateExpireTime,
  );
  const { mutate: merchantBaseInfoQueryTax } = useMutation(
    basicMerchantBaseInfoQueryTax,
  );

  const [form] = Form.useForm<OutWarehouseFormValues>();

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
  const { onSalesManChange } = useQueryDepartmentBySalesManId({ form });

  /**收款账户改变后查询默认结算方式 */
  const { onPaymentAccountChange } = useQuerySettlementTypeByAccountId({
    form,
    accountField: 'receivedAccountId',
    settlementTypeField: 'receivedSettlementType',
  });

  const { initReceiptNumber } = useCreateBillNo({
    request: basicBillNoGeneratorGen,
    needCreate: !id, //新增时需要自动生成
    businessType: businessType || defaultBusinessType,
    form,
    billNoFormItemName: 'billNo',
  });

  const { parentFieldName, expandColumn, onFlatList, onRestoreList } =
    useTableExpandSubList<SaleBillDetailDTO>({
      rowKey: 'uid',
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
    billType: BillTypeEnum.销售出库单,
  });

  const { batchCalcDiscountAmount } = useCalculationDiscountAmount({
    parentFieldName,
  });

  const {
    computeTotalAmount,
    computeTotalAmountByFreightAmount,
    computeArrears,
    echoRecalculateAmount,
  } = useWatchFieldsCalc({
    form,
  });

  const { computeMarkGiftStatus } = useMarkGiftStatus({
    parentFieldName,
    billType: BillTypeEnum['销售出库单'],
  });

  const { goodsListValidator } = useGoodsListValidator({
    billType: BillTypeEnum['销售出库单'],
  });

  const { queryPromotionStrategyId } = usePromotionStrategyId();

  const { checkBeforeClick, checkAfterSelected } = useCheckGoodsMaxNum({
    selectedNum: dataSource?.length,
    maxNum: maxBillDetailRows,
  });

  const { rules } = useEditableTableValidatorRules({
    emptyMsg: '请至少添加一个商品',
    editableTableRef,
  });

  const isQimenOrder = useMemo(() => {
    // 单据数据有外部单号，表示推送奇门的单子
    // NOTE: 如果是已取消，外部单号会被清空，目前的业务逻辑不影响
    return !!detailInfo?.extOriginalId;
  }, [detailInfo]);

  const { isDetail, isEdit } = useMemo(() => {
    return {
      /**仅预览 */
      isDetail: type === 'detail',
      isEdit: type === 'edit',
    };
  }, [type]);

  const qimenOrderDisabled = isQimenOrder && isEdit ? true : undefined;

  const setGoodsList = useCallback(
    (list: SaleBillDetailDTO[]) => {
      form.setFieldsValue({
        goodsList: list,
      });
      setDataSource(list);
    },
    [form],
  );

  /**查询客户可用预收款总额*/
  const getCustomerAccountAdvanceAmount = useCallback(
    async (obj: {
      /**客户id */
      consumerId?: string;
      /**是否切换客户 */
      isConsumerChange: boolean;
      /**编辑时，上一次已使用的预收款金额 */
      lastPrepaidPayment?: number;
    }) => {
      const {
        consumerId,
        isConsumerChange = false,
        lastPrepaidPayment = 0,
      } = obj;
      // caomu - 使用预收款-1.2暂时隐藏【使用预收款】字段
      const prepaidPayment =
        lastPrepaidPayment || Number(form.getFieldValue('prepaidPayment') || 0);

      if (consumerId) {
        const res = await queryCustomerAccountAdvanceAmount(consumerId);
        if (res.success && res.data) {
          const price = Number(res.data);

          const newAccountAdvanceAmount = retainNumberTwoDecimal(
            price + Number(lastPrepaidPayment),
          );
          let newRestAdvancePayment = price;

          if (isConsumerChange) {
            newRestAdvancePayment = retainNumberTwoDecimal(
              newAccountAdvanceAmount - prepaidPayment,
            );
          }

          setAccountAdvanceAmount(newAccountAdvanceAmount);
          setRestAdvancePayment(newRestAdvancePayment);
        }
      } else {
        setAccountAdvanceAmount(0);
        setRestAdvancePayment(-prepaidPayment);
      }
    },
    [form, queryCustomerAccountAdvanceAmount],
  );

  /**查询到期时间 */
  const fetchSettlementTime = useCallback(
    async (params: { billDateTime?: Dayjs; consumerId?: string }) => {
      const { billDateTime, consumerId } = params || {};
      if (billDateTime && consumerId) {
        const res = await queryBillCalculateExpireTime({
          billDateTime: formatDateAndTime(billDateTime),
          customerId: consumerId,
        });
        if (res.success) {
          const { expireTime } = res.data || {};
          form.setFieldValue(
            'settlementTime',
            expireTime ? dayjs(expireTime, defaultDateFormat.day) : '',
          );
        }
      }
    },
    [form, queryBillCalculateExpireTime],
  );

  /**查询客户默认收货信息*/
  const getCustomerDefaultReceiveInfo = useCallback(
    async (consumerId?: string) => {
      if (consumerId) {
        const res = await queryDefaultReceiveInfo(consumerId);
        if (res.success && res.data) {
          const { contactName, mobile, cascadeNodeList, detailAddress } =
            res.data || {};
          const {
            consigneeName,
            consigneePhone,
            consigneeTelephone,
            consigneeAddressId,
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

  //获取店铺客户信息
  const getCustomerInfoByShopId = useCallback(
    async (shopId?: string) => {
      const { consumerId } = form.getFieldsValue();
      if (shopId && !consumerId) {
        const res = await queryCustomerInfoByShopId(shopId);
        if (res.success && res.data) {
          const { id, merchantCustomName } = res.data;
          if (id) {
            form.setFieldValue('consumerId', {
              label: merchantCustomName,
              value: id,
            });
            void fetchSettlementTime({
              consumerId: id,
              billDateTime,
            });
            void getCustomerDefaultReceiveInfo(id);
            void getCustomerAccountAdvanceAmount({
              consumerId: id,
              isConsumerChange: false,
            });
          }
        }
      }
    },
    [
      billDateTime,
      fetchSettlementTime,
      form,
      getCustomerAccountAdvanceAmount,
      getCustomerDefaultReceiveInfo,
      queryCustomerInfoByShopId,
    ],
  );

  //获取店铺仓库信息
  const getWarehouseInfoByShopId = useCallback(
    async (shopId?: string) => {
      const { warehouseId } = form.getFieldsValue();
      if (shopId && !warehouseId) {
        const res = await queryWarehouseInfoByShopId(shopId);
        if (res.success && res.data) {
          const { id, warehouseName } = res.data;
          if (id) {
            void getWarehouseIsCloud(id);
            form.setFieldValue('warehouseId', {
              label: warehouseName,
              value: id,
            });
          }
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

  /**出库单详情 */
  const getSaleBillDetail = useCallback(
    async (id: string) => {
      setDetailLoading(true);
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
          freightAmount,
          ...rest
        } = res.data;

        const addressItems = await queryAddressIds(consigneeAddressId);
        const goodsList = handleEchoFormatGoodsList(saleBillDetailList);
        /**分销和代销需要把外层的供应商拿进来 */
        if (
          businessType === BillBusinessType['销售出库单代销'] ||
          businessType === BillBusinessType['销售出库单分销']
        ) {
          goodsList.forEach((v) => {
            v.supplierName = supplierName;
          });
        }

        // 本单应收需要重算
        const { discountTotalAmount } = echoRecalculateAmount(
          goodsList,
          freightAmount,
        );

        const values = {
          ...rest,
          businessType,
          prepaidPayment,
          supplierName,
          supplier:
            supplierName && supplierId
              ? { label: supplierName, value: supplierId }
              : undefined,
          departmentId: wholeDepartmentId,
          billDateTime: billDateTime ? dayjs(billDateTime) : undefined,
          settlementTime: settlementTime
            ? dayjs(settlementTime, defaultDateFormat.day)
            : undefined,
          consigneeAddressId: addressItems,
          goodsList,
          freightAmount,
          discountTotalAmount,
          ...formatLabelInValueEchoParams(res.data),
        };

        setGoodsList(goodsList);
        setDetailInfo(values);
        if (res.data?.warehouseId) {
          void getWarehouseIsCloud(res.data?.warehouseId);
        }
        if (!isDetail && consumerId) {
          void getCustomerAccountAdvanceAmount({
            consumerId,
            isConsumerChange: false,
            lastPrepaidPayment: prepaidPayment,
          });
        }
      }

      setDetailLoading(false);
    },
    [
      getCustomerAccountAdvanceAmount,
      handleEchoFormatGoodsList,
      isDetail,
      queryAddressIds,
      querySaleBillDetail,
      setGoodsList,
    ],
  );

  useEffect(() => {
    id && void getSaleBillDetail(id);
  }, [getSaleBillDetail, id]);

  /** 获取客户的销售税率 */
  const getDistributorTax = useCallback(
    async (
      goodsList: SaleBillDetailDTO[],
      changedList: SaleBillDetailDTO[],
      distributorId?: string | number,
    ) => {
      if (distributorId) {
        const { success, data } = await merchantBaseInfoQueryTax({
          id: distributorId,
        });
        if (success) {
          const newData = Number(data);
          const changedUidList = changedList.map((r) => r.uid);
          return goodsList.map((item) => {
            // 只有新添加的商品才修改税率
            if (changedUidList.includes(item.uid)) {
              /** 税率(优先使用客户的销售税率, 组合品的税率默认0) */
              let tax = 0;
              if (!item?.isBom) {
                tax = isNaN(newData) ? Number(item?.taxRate) || 0 : newData;
              }
              return { ...item, tax };
            } else {
              return item;
            }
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
      promotionDate?: Dayjs;
      /**客户id */
      distributorId?: string;
      /** 所有已选商品list */
      goodsList: SaleBillDetailDTO[];
      /** 有改动的商品list */
      goodsListChanged: SaleBillDetailDTO[];
      /**删除商品、标记赠品额外参数 */
      extraSkuInfos?: SkuInfosDTO[];
      /**删除商品、标记赠品额外参数 */
      extraModifiedSkuIdList?: string[];
      /**
       * 仅更新是否受促销规则影响标识
       * 切换客户时，需要重新更新下标识，但可能不改价格
       * @see http://zentao.shuliantong.cn/bug-view-7654.html
       */
      onlyUpdatePromotionFlag?: boolean;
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
        onlyUpdatePromotionFlag = false,
        isImport = false,
        reQueryTax = false,
      } = obj;

      const newGoodsList = reQueryTax
        ? await getDistributorTax(goodsList, goodsListChanged, distributorId)
        : goodsList;

      let result = newGoodsList;

      //子商品、赠品不参与价格策略
      const skuInfos = newGoodsList
        ?.map((item) => {
          return !item.isChild && !item.isGift
            ? {
                uid: item.uid,
                id: item.skuId,
                skuCount: Number(item.saleQty || 0),
              }
            : null;
        })
        ?.filter(Boolean) as SkuInfosDTO[];

      const modifiedSkuIdList = goodsListChanged
        ?.map((item) => (!item.isChild && !item.isGift ? item?.skuId : null))
        .filter(Boolean) as string[];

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
          calculatePriceType: 1, // 1-出库单、2：订单
          distributorBaseInfoId: distributorId,
          promotionDate: promotionDate
            ? formatDateAndTime(promotionDate)
            : undefined,
          skuInfos: newSkuInfos,
          modifiedSkuIdList: newModifiedSkuIdList,
        };
        const res = await queryGoodsListSkuPrice(params);
        if (res.success && res.data) {
          const newList = newGoodsList?.map((item) => {
            const promotionTarget = res.data?.salePriceList?.find(
              (item2) => item.uid === item2.uid,
            );
            if (promotionTarget) {
              const newItem = {
                ...item,
                promotionFlag: promotionTarget.promotionFlag,
              };
              // 仅更新促销标识，直接返回
              if (onlyUpdatePromotionFlag) {
                return newItem;
              }

              if (isImport) {
                /**导入场景价格策略匹配 */
                if (
                  !isNil(promotionTarget.price) &&
                  isNil(newItem.costAmount)
                ) {
                  //导入时，折前单价未填写才取价格策略
                  newItem.costAmount = Number(promotionTarget.price);
                }
                if (isNil(newItem.discount)) {
                  //导入时，折扣未填写且价格策略未匹配上则默认为1
                  newItem.discount = Number(promotionTarget.discount || 1);
                }
              } else {
                /**其他选择商品场景价格策略匹配 */
                if (!isNil(promotionTarget.price)) {
                  newItem.costAmount = Number(promotionTarget.price);
                }
                if (!isNil(promotionTarget.discount)) {
                  newItem.discount = Number(promotionTarget.discount);
                }
              }

              return newItem;
            }
            return item;
          });
          result = onlyUpdatePromotionFlag
            ? newList
            : reCalcAllGoodsPrice(newList);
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

  /**优惠金额变化-计算商品分摊优惠金额*/
  const computeDiscountAmount = useCallback(
    (apportionAmount = 0) => {
      if (dataSource?.length) {
        const newList = batchCalcDiscountAmount(apportionAmount, dataSource);
        setGoodsList(newList);
        computeTotalAmount(newList);
      }
    },
    [batchCalcDiscountAmount, computeTotalAmount, dataSource, setGoodsList],
  );

  const handleBatchModify = useCallback(
    (name: string, value: number) => {
      if (dataSource?.length && !isNil(value)) {
        const isChangeGiftStatus = !['saleQty', 'discount'].includes(name);
        const list = dataSource.map((r) => {
          return {
            ...r,
            isGift: isChangeGiftStatus ? false : r?.isGift,
          };
        });

        const newList: SaleBillDetailDTO[] = batchModifyCalcGoodsPrice(
          list,
          name,
          value,
        );

        const existPromotionFlag = newList.some((item) => item.promotionFlag);
        if (name === 'saleQty' && existPromotionFlag) {
          // 修改数量，判断当前商品列表是否有命中促销策略的，有命中再查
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
      dataSource,
      batchModifyCalcGoodsPrice,
      getGoodsSpecialPriceBySkuInfo,
      billDateTime,
      consumerIdObj?.value,
      setGoodsList,
      computeTotalAmount,
    ],
  );

  const computePriceCommon = useCallback(
    (obj: {
      row: SaleBillDetailDTO;
      list: SaleBillDetailDTO[];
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
      const result = list.map((itemA) => {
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
      const newRow: SaleBillDetailDTO = { ...row, ...obj };
      const newList = computeMarkGiftStatus(value, newRow, dataSource);

      // 取消赠品 都要调用
      // 标记赠品 普通商品不调用，促销要调用
      const isQueryPrice = !value ? true : !!row.promotionFlag;

      computePriceCommon({
        row: newRow,
        list: newList,
        changed: { isGift: value },
        isQueryPrice,
      });

      setTimeout(() => {
        void editableTableRef.current?.validateFields();
      });
    },
    [computeMarkGiftStatus, dataSource, computePriceCommon],
  );

  const onRowDataChange = useCallback(
    (
      row?: SaleBillDetailDTO,
      list?: SaleBillDetailDTO[],
      changed?: Partial<SaleBillDetailDTO>,
    ) => {
      if (row && list && changed) {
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

          /**
           * 需要查询价格策略
           * 1、数量修改且不是赠品且是促销商品
           * 2、赠品时修改了金额
           */
          const isQueryPrice =
            (!row?.isGift && 'saleQty' in changed && !!row.promotionFlag) ||
            (row?.isGift && isChangeGiftStatus);

          computePriceCommon({
            row: newRow,
            list: newList,
            changed,
            isQueryPrice,
          });
        }
      }
    },
    [setGoodsList, computeMarkGiftStatus, dataSource, computePriceCommon],
  );

  /** 商品选择弹窗选择商品完成 */
  const onSelectedGoods = useCallback(
    (list: BasicGoodsPageSkuDTO[], isImport = false) => {
      const flatList = onFlatList(list) as SaleBillDetailDTO[];
      const selectedList = flatList?.map((item) => {
        /**是否赠品 */
        const isGift = Boolean(item.gift);
        /**子商品数量 */
        const saleQty = Number(item.goodsNum) || 1;
        /**子商品分摊比例 */
        const ratio = Number(item.apportionmentRatio) || 0;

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
          costAmount: item.costAmount, //折前单价-默认为0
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
          taxRate: newTax, // 商品税率
          tax: newTax, // 税率
          ...initObj,
          ...subItem,
        };
      }) as unknown as SaleBillDetailDTO[];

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
        distributorId: consumerIdObj?.value,
        goodsList: result,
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
    ],
  );

  /**导入商品 */
  const getImportGoodsList = useCallback(
    (list: BasicGoodsPageSkuDTO[]) => {
      /**导入同时支持修改数量、折前单价、折扣，需重算 */
      if (list.length) {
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
          distributorId: consumerIdObj?.value,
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
      }
    },
    [
      billDateTime,
      consumerIdObj,
      dataSource,
      getGoodsSpecialPriceBySkuInfo,
      parentFieldName,
      setGoodsList,
    ],
  );

  /**一键分摊 */
  const handleQuickShare = useCallback(() => {
    const { discountAmount } = form.getFieldsValue();
    computeDiscountAmount(discountAmount);
  }, [computeDiscountAmount, form]);

  /**保存 */
  const handleFinish = useCallback(
    async (params: any) => {
      const api = id ? editSaleBill : addSaleBill;
      // caomu - 1.2暂时隐藏【使用预收款】字段及逻辑
      const res = await api({ ...params, prepaidPayment: 0 });
      if (res.success) {
        msgSuccess(`${id ? '编辑' : '新增'}成功`);
        const receiptId = id || res.data;
        if (receiptId) {
          closeAndRefreshPrevTab();
          openTab(routerMap.outWarehouseDetail.route, {
            search: { id: receiptId, ignoreAuth: true },
          });
        }
      }
    },
    [addSaleBill, closeAndRefreshPrevTab, editSaleBill, id, openTab],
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
      // 现在奇门推送的单据支持编辑，所以再次保存不需要再推送云仓
      if (res.success && res?.data && !qimenOrderDisabled) {
        Modal.confirm({
          title: '提示',
          content: '出库仓库为云仓仓库，单据将推送云仓',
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
      /**业务类型 */
      const { businessType } = form.getFieldsValue();
      /**单据编号 */
      const { billNo } = form.getFieldsValue();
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
      // caomu - 1.2暂时隐藏【使用预收款】字段及逻辑
      const res = await saveBeforeCheck({ ...params, prepaidPayment: 0 });
      if (res.success && res.data) {
        const { continues, continuesResultList } = res.data;

        if (continues && !continuesResultList?.length) {
          /**继续校验单据编号是否重复 */
          void handleCheckBillNoRepeat(params);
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

  // 计算billStatus的逻辑：有外部单号时使用detailInfo.billStatus，否则根据isDraft判断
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
        departmentId,
        billDateTime,
        settlementTime,
        consigneeAddressId,
        goodsList = [],
        consumerId,
        ...rest
      } = values;

      const newGoodsList = await queryPromotionStrategyId({
        calculatePriceType: 1,
        distributorId: consumerId?.value,
        promotionDate: billDateTime,
        goodsList,
      });

      const saleBillDetailList = onRestoreList(
        formatGoodsListPriceParams(newGoodsList),
      );

      //部门子级id
      const departmentIdValue = departmentId?.length
        ? departmentId[departmentId?.length - 1]
        : undefined;

      //地址子级id
      const lastItem = consigneeAddressId?.length
        ? (consigneeAddressId[consigneeAddressId?.length - 1] as IOption)
        : null;

      // 新增省、市、区、街道
      const [consigneeProvince, consigneeCity, consigneeArea, consigneeTown] =
        Array.isArray(consigneeAddressId)
          ? consigneeAddressId.map((item: { label: string }) => item.label)
          : [];

      const params = {
        ...rest,
        id,
        consigneeProvince,
        consigneeCity,
        consigneeArea,
        consigneeTown,
        billStatus: getBillStatus(isDraft),
        departmentId: departmentIdValue,
        consigneeAddressId: lastItem ? lastItem?.value : undefined,
        billDateTime: billDateTime
          ? formatDateAndTime(billDateTime)
          : undefined,
        settlementTime: settlementTime
          ? formatDateAndTime(settlementTime, 'YMDEnd')
          : undefined,
        saleBillDetailList,
        ...formatLabelInValueSaveParams(values),
      };
      return params;
    },
    [
      form,
      queryPromotionStrategyId,
      formatGoodsListPriceParams,
      onRestoreList,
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
        const params = {
          ...values,
          ...(openTaxRate ? { taxEnable: true } : {}),
        };
        if (isDraft) {
          void handleFinish(params);
        } else {
          void handleCheck(params);
        }
      }
    },
    [handleCheck, handleFinish, handleFormatValues, openTaxRate],
  );

  /**继续保存 */
  const handleSaveContinue = useCallback(
    async (list?: Partial<NewResultGoodsDTO>[]) => {
      isSaveDraftRef.current = false;
      const values = await handleFormatValues(false);
      if (list?.length && values.saleBillDetailList?.length) {
        /**
         * 将固定成本价根据行号（rowNO）追加字段（handWriteCostPrice）
         * const list = [
            { rowNo: 1, handWriteCostPrice: 1 },
            { rowNo: 3, handWriteCostPrice: 1 },
           ]
         */
        const rowNoMap = new Map(
          list.map((item) => [item.rowNo, item.handWriteCostPrice]),
        );
        const newSaleBillDetailList = values.saleBillDetailList?.map(
          (item: SaleBillDetailDTO) => {
            const newItem = {
              ...item,
              ...(rowNoMap.has(String(item.resourceRowId)) && {
                handWriteCostPrice: rowNoMap.get(String(item.resourceRowId)),
              }),
              detailList: item?.detailList?.map((item2: any) => ({
                ...item2,
                ...(rowNoMap.has(String(item2.resourceRowId)) && {
                  handWriteCostPrice: rowNoMap.get(String(item2.resourceRowId)),
                }),
              })),
            };
            return newItem;
          },
        );
        values.saleBillDetailList = newSaleBillDetailList;
        // handleFormatValues把拍平的数据恢复了，这里保存的数据需要再次拍平一下，不然后续流程会有问题
        setGoodsList(onFlatList(newSaleBillDetailList) as SaleBillDetailDTO[]);
      }

      void handleCheckBillNoRepeat(values);
    },
    [handleCheckBillNoRepeat, handleFormatValues, onFlatList, setGoodsList],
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

  /**表单值变化 */
  const onValuesChange = useCallback(
    (values: OutWarehouseFormValues) => {
      //单据编号改变
      if ('billNo' in values) {
        billNoRepeatRef.current = null;
      }

      //开单日期
      if ('billDateTime' in values) {
        const billDateTime = values['billDateTime'];
        const { consumerId: consumerIdValue } = form.getFieldsValue();
        if (billDateTime) {
          void fetchSettlementTime({
            billDateTime,
            consumerId: consumerIdValue?.value,
          });
        } else {
          // 清空单据日期，到期时间也清空
          form.setFieldsValue({ settlementTime: undefined });
        }

        if (consumerIdValue && dataSource?.length) {
          void getGoodsSpecialPriceBySkuInfo({
            promotionDate: billDateTime,
            distributorId: consumerIdValue?.value,
            goodsList: dataSource,
            goodsListChanged: dataSource,
          });
        }
      }

      // 客户改变
      if ('consumerId' in values) {
        const consumerId = values['consumerId'];
        if (consumerId) {
          void fetchSettlementTime({
            billDateTime,
            consumerId: consumerId?.value,
          });
        } else {
          // 清空客户，到期时间也清空
          form.setFieldsValue({ settlementTime: undefined });
        }

        void getCustomerDefaultReceiveInfo(consumerId?.value);
        void getCustomerAccountAdvanceAmount({
          consumerId: consumerId?.value,
          isConsumerChange: true,
        });

        if (consumerId && dataSource?.length) {
          Modal.confirm({
            title: '提示',
            content: `切换客户是否需要按新选择的客户重新匹配${openTaxRate ? '单价/折扣/税率' : '价格'}？`,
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
                reQueryTax: true,
              });
            },
            onCancel: () => {
              // 因为更换了客户，不更新价格，仅更新promotionFlag标识
              void getGoodsSpecialPriceBySkuInfo({
                promotionDate: billDateTime,
                distributorId: consumerId?.value,
                goodsList: dataSource,
                goodsListChanged: dataSource,
                onlyUpdatePromotionFlag: true,
              });
            },
          });
        }
      }

      //店铺改变
      if ('shopId' in values) {
        const shopId = values['shopId'];
        void getCustomerInfoByShopId(shopId?.value);
        void getWarehouseInfoByShopId(shopId?.value);
      }

      //优惠金额改变
      if ('discountAmount' in values) {
        computeDiscountAmount(values['discountAmount']);
      }

      //运费收入-改变
      if ('freightAmount' in values) {
        const { goodsList = [] } = form.getFieldsValue();
        computeTotalAmountByFreightAmount(goodsList);
      }

      // 收款金额改变 caomu - 1.2暂时隐藏【使用预收款】字段及相关逻辑
      if ('receivedAmount' in values) {
        computeArrears();
        void form.validateFields(['receivedAccountId']);
      }

      /**业务员改变查询所属部门信息 */
      onSalesManChange(values);
      /**付款账户改变后查询默认结算方式 */
      onPaymentAccountChange(values);

      if ('warehouseId' in values) {
        const { goodsList = [] } = form.getFieldsValue();
        // 切换仓库时，去掉handWriteCostPrice字段
        if (goodsList.some((item) => 'handWriteCostPrice' in item)) {
          setGoodsList(
            goodsList?.map(({ handWriteCostPrice, ...rest }) => ({ ...rest })),
          );
        }
      }

      // //收款金额、使用预收款改变
      // if ('receivedAmount' in values || 'prepaidPayment' in values) {
      //   computeArrears();
      //   form.validateFields(['receivedAccountId', 'prepaidPayment']);
      // }
      // //使用预收款改变
      // if ('prepaidPayment' in values) {
      //   const value = retainNumberTwoDecimal(
      //     Number(accountAdvanceAmount) - Number(values['prepaidPayment'] || 0),
      //   );
      //   setRestAdvancePayment(value);
      // }
    },
    [
      billDateTime,
      computeArrears,
      computeDiscountAmount,
      computeTotalAmountByFreightAmount,
      dataSource,
      fetchSettlementTime,
      form,
      getCustomerAccountAdvanceAmount,
      getCustomerDefaultReceiveInfo,
      getCustomerInfoByShopId,
      getGoodsSpecialPriceBySkuInfo,
      getWarehouseInfoByShopId,
      onPaymentAccountChange,
      onSalesManChange,
      setGoodsList,
    ],
  );

  const handleCancel = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  const handleAdd = useCallback(() => {
    closeAndRefreshPrevTab();
    openTab(routerMap.outWarehouseAdd.route);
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

  /***合计信息 */
  const totalInfo = useMemo(() => {
    return calcSummaryData(dataSource);
  }, [calcSummaryData, dataSource]);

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
          .filter((v) => v.skuId !== undefined && !v?.isChild)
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
        supplier?.value,
        consumerId?.value,
      );
      if (newList) {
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
    consumerId: consumerIdObj,
    billNoRepeatRef,
    saveFailedReasonModalRef,
    editableTableRef,
    addressCascaderRef,
    form,
    dataSource,
    expandColumn,
    detailLoading,
    detailInfo,
    restAdvancePayment,
    accountAdvanceAmount,
    departmentOptions,
    totalInfo,
    isLoading,
    saveLoading,
    saveDraftLoading,
    businessType,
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
    checkBeforeClick,
    getImportGoodsList,
    getPriceByFormula,
  };
};
