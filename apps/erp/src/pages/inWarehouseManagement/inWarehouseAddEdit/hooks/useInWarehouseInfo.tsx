import type { SaveFailedReasonModalRef } from '@/components/biz/receipt/saveFailedReasonModal/types';
import {
  useCreateBillNo,
  usePreDiscountPrice,
  useGoodsListValidator,
  useMarkGiftStatus,
  useTableExpandSubList,
  useQueryDepartmentBySalesManId,
  useQuerySettlementTypeByAccountId,
  useCalculationPrice,
  useCheckGoodsMaxNum,
  useCalculationStock,
} from '@/hooks/bizHooks';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useActions, useOpenTaxRate } from '@/store/system';
import {
  Form,
  Modal,
  msgSuccess,
  msgWarn,
  type EditableTableRef,
  type IOption,
  type StrOption,
} from '@slt/base-ui';
import {
  formatDateAndTime,
  retainFixedDecimalPlaces,
  retainNumberSixDecimal,
  retainNumberTwoDecimal,
  type CommonRecord,
  type DecimalPlacesType,
} from '@slt/base-utils';
import {
  useDepartments,
  useEditableTableValidatorRules,
  type PriceCalculateType,
} from '@slt/biz-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicBillNoGeneratorGen,
  basicWarehouseSelectInputMore,
  billAddPurchaseBill,
  billBillNoRepeated,
  billCheckAddOrEditPurchaseBill,
  billEditPurchaseBill,
  billQueryPurchaseBillDetail,
  financeQueryCustomerAccountAdvanceAmount,
  purchaseConfigQueryService,
  type AddPurchaseBillParams,
  type BasicGoodsPageSkuDTO,
  type PurchaseBillDetailGoodsDetailDTO,
  type PurchaseBillGoodsDTO,
  type PurchaseOrderBillDetailDTO,
} from '@slt/services';
import { BillBusinessType, BillCreateTypeEnum, BillTypeEnum } from '@slt/utils';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { initialAmount } from '../../constants';
import {
  type InWarehouseInfoProps,
  type PurchaseInWarehouseBillDetailInfo,
  type WarehouseIdType,
} from '../../types';
import { useWatchFieldsCalc } from './useWatchFieldsCalc';
import {
  formatLabelInValueEchoParams,
  formatLabelInValueSaveParams,
} from '@/utils/bill';
import { maxBillDetailRows } from '@/constants/bill';
import type { OriginalSelectedGoodsDTO } from '@/hooks/bizHooks/receipt/types';
import {
  useCostAuthContext,
  useClearDeletedRowReveal,
} from '@/components/context/CostAuthContextProvider';

const rowKey = 'uid';

/**
 * 处理NaN和保留两位小数
 * NaN返回undefined
 */
const formatPrice = (
  price?: number | string,
  precision?: DecimalPlacesType,
) => {
  const value = Number(price);
  if (Number.isNaN(value)) {
    return undefined;
  }

  return retainFixedDecimalPlaces(value, precision);
};

export const useInWarehouseInfo = (props: InWarehouseInfoProps) => {
  const { id, type, sourceBillType } = props;
  const [dataSource, setDataSource] = useState<PurchaseBillGoodsDTO[]>([]);
  /**供应商可用预付款总额 */
  const [accountAdvanceAmount, setAccountAdvanceAmount] = useState(0);
  /**供应商剩余可用预付款总额 */
  const [restAdvancePayment, setRestAdvancePayment] = useState(0);
  const [detailInfo, setDetailInfo] =
    useState<PurchaseInWarehouseBillDetailInfo>();
  const [detailLoading, setDetailLoading] = useState(true);
  /***仓库信息 */
  const [warehouseInfo, setWarehouseInfo] = useState<IOption[]>([]);

  /**是否保存为草稿 */
  const isSaveDraftRef = useRef<boolean>(false);
  /**单据编号是否重复 */
  const billNoRepeatRef = useRef<string | null>(null);
  const saveFailedReasonModalRef = useRef<SaveFailedReasonModalRef>(null);
  const editableTableRef = useRef<EditableTableRef>(null);
  /**仓库 */
  const prevWareHouseRef = useRef<WarehouseIdType>();

  /** 管税状态 */
  const openTaxRate = useOpenTaxRate();

  /** 判断【系统配置采购设置-印刷协同】是否开启 */
  const { data: purchaseData } = useQuery(purchaseConfigQueryService());
  /**新增/编辑保存前校验 */
  const { mutate: saveBeforeCheck, isMutating: checkLoading } = useMutation(
    billCheckAddOrEditPurchaseBill,
  );
  /**校验单据编号是否重复 */
  const { mutate: checkBillNoRepeated, isMutating: checkBillNoLoading } =
    useMutation(billBillNoRepeated);
  const { mutate: addPurchaseBill, isMutating: addLoading } =
    useMutation(billAddPurchaseBill);
  const { mutate: editPurchaseBill, isMutating: editLoading } =
    useMutation(billEditPurchaseBill);
  const { mutate: queryPurchaseBillDetail } = useMutation(
    billQueryPurchaseBillDetail,
  );
  const { mutate: queryCustomerAccountAdvanceAmount } = useMutation(
    financeQueryCustomerAccountAdvanceAmount,
  );
  const { mutate: getWarehouseInfo } = useMutation(
    basicWarehouseSelectInputMore,
  );

  const { batchSetRevealWhileEditing } = useCostAuthContext();

  // 监听 dataSource 变化，自动清理被删除行的状态
  useClearDeletedRowReveal(dataSource);

  const [form] = Form.useForm<PurchaseInWarehouseBillDetailInfo>();

  /**业务类型 */
  const businessType = Form.useWatch('businessType', form);
  const supplierId = Form.useWatch('supplierId', form)?.value;
  const warehouseId = Form.useWatch('warehouseId', form)?.value;

  /**仅预览 */
  const { isDetail, isEdit } = useMemo(() => {
    return {
      isDetail: type === 'detail',
      isEdit: type === 'edit',
    };
  }, [type]);

  const defaultBusinessType = useMemo(() => {
    if (sourceBillType && sourceBillType === BillTypeEnum.印刷申请单) {
      return BillBusinessType.印刷申请单;
    }
    return BillBusinessType.采购入库单采购;
  }, [sourceBillType]);

  const { openTab } = useOpenTab();
  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();
  const { departmentOptions } = useDepartments();

  /**业务员改变后查询对应部门信息 */
  const { onSalesManChange } = useQueryDepartmentBySalesManId({
    form,
  });

  /**付款账户改变后查询默认结算方式 */
  const { onPaymentAccountChange } = useQuerySettlementTypeByAccountId({
    form,
  });

  const {
    prevSupplierIdRef,
    modifyPriceAndDiscount,
    modifyPriceAndDiscountByModal,
  } = usePreDiscountPrice({
    originOrderId: 'orderId',
    form,
    openTaxRate,
  });
  const { handleUpdateActualStock, handleQueryActualStock } =
    useCalculationStock();

  const { initReceiptNumber } = useCreateBillNo({
    request: basicBillNoGeneratorGen,
    needCreate: !id, //新增时需要自动生成
    businessType: businessType || defaultBusinessType,
    form,
    billNoFormItemName: 'billNo',
  });

  const { parentFieldName, expandColumn, onFlatList, onRestoreList } =
    useTableExpandSubList<PurchaseBillGoodsDTO>({
      rowKey,
      dataSource,
      setDataSource,
    });

  const {
    computeBoxNum,
    computePartNum,
    calcSingleGoodsPrice,
    calcBomGoodsPrice,
    calcBomSubGoodsPrice,
    batchModifyCalcGoodsPrice,
    calcImportGoodsPrice,
    calcSummaryData,
    formatGoodsListPriceParams,
    calcPriceByFormula,
  } = useCalculationPrice({
    parentFieldName,
    billType: BillTypeEnum.采购入库单,
  });

  const { computeTotalAmount, computeArrears } = useWatchFieldsCalc({
    form,
  });

  const { computeMarkGiftStatus } = useMarkGiftStatus({
    parentFieldName,
    billType: BillTypeEnum['采购入库单'],
  });

  const { goodsListValidator } = useGoodsListValidator({
    billType: BillTypeEnum['采购入库单'],
  });

  const { checkBeforeClick, checkAfterSelected } = useCheckGoodsMaxNum({
    selectedNum: dataSource?.length,
    maxNum: maxBillDetailRows,
  });

  const { rules } = useEditableTableValidatorRules({
    emptyMsg: '请至少添加一个商品',
    editableTableRef,
  });

  const getWarehouseInfoCallback = useCallback(async () => {
    const isQimenOrder =
      detailInfo?.billCreateType === BillCreateTypeEnum.奇门推送;
    const res = await getWarehouseInfo({
      ...(isQimenOrder
        ? {}
        : {
            enable: true,
            filterCloudWarehouse: true,
          }),
    });
    if (res.success) {
      setWarehouseInfo(res.data.tableList);
    }
  }, [getWarehouseInfo, detailInfo?.billCreateType]);

  /**查询供应商可用预付款总额*/
  const getCustomerAccountAdvanceAmount = useCallback(
    async (obj: {
      /**供应商id */
      supplierId: string;
      /**是否切换供应商 */
      isSupplierChange: boolean;
      /**编辑时，上一次已使用的预付款金额 */
      lastAdvancePayment?: number;
    }) => {
      const {
        supplierId,
        isSupplierChange = false,
        lastAdvancePayment = 0,
      } = obj;
      // caomu - 使用预付款金额-1.2暂时隐藏【使用预付款】字段
      const values = form.getFieldsValue();
      const advancePayment = Number(values?.advancePayment || 0);

      if (supplierId) {
        const res = await queryCustomerAccountAdvanceAmount(supplierId);
        if (res.success && res.data) {
          const price = Number(res.data);

          const newAccountAdvanceAmount = retainNumberTwoDecimal(
            price + Number(lastAdvancePayment),
          );
          let newRestAdvancePayment = price;

          if (isSupplierChange) {
            newRestAdvancePayment = retainNumberTwoDecimal(
              newAccountAdvanceAmount - advancePayment,
            );
          }

          setAccountAdvanceAmount(newAccountAdvanceAmount);
          setRestAdvancePayment(newRestAdvancePayment);
        }
      } else {
        setAccountAdvanceAmount(0);
        setRestAdvancePayment(-advancePayment);
      }
    },
    [form, queryCustomerAccountAdvanceAmount],
  );

  const setGoodsList = useCallback(
    (list: PurchaseBillGoodsDTO[]) => {
      form.setFieldsValue({
        goodsList: list,
      });
      setDataSource(list);
    },
    [form],
  );

  const handleEchoFormatGoodsList = useCallback(
    (list: PurchaseBillDetailGoodsDetailDTO[]) => {
      const flatGoodsList = onFlatList(list) as PurchaseBillGoodsDTO[];
      return flatGoodsList;
    },
    [onFlatList],
  );

  /**采购入库单详情 */
  const getPurchaseBillDetail = useCallback(
    async (id: string) => {
      const res = await queryPurchaseBillDetail({ id });
      if (res.success && res.data) {
        const {
          purchaseBillDetailList = [],
          wholeDepartmentId,
          billDateTime,
          supplierId,
          supplierName,
          // advancePayment,
          ...rest
        } = res.data;

        const goodsList = handleEchoFormatGoodsList(purchaseBillDetailList);
        const values = {
          ...rest,
          advancePayment: 0, // caomu - 1.2暂时隐藏【使用预付款】字段
          departmentId: wholeDepartmentId,
          billDateTime: billDateTime ? dayjs(billDateTime) : undefined,
          goodsList,
          ...formatLabelInValueEchoParams(res.data),
        };

        if (supplierName && supplierId) {
          prevSupplierIdRef.current = {
            label: supplierName,
            value: supplierId,
          };
        }

        if (values?.warehouseId) {
          // values中的warehouseId已经拼成IOption格式
          const { warehouseId } = values;
          prevWareHouseRef.current = warehouseId;
          setWarehouseInfo((prev) => {
            // 在函数内部检查是否已存在
            if (!prev.some(({ value }) => value === warehouseId?.value)) {
              return [
                ...prev,
                { label: warehouseId?.label, value: warehouseId?.value },
              ];
            }
            return prev;
          });
        }

        const list = await handleUpdateActualStock(
          goodsList,
          'skuId',
          res.data.warehouseId,
        );
        setGoodsList(list);
        setDetailInfo(values);
        if (!isDetail && supplierId) {
          void getCustomerAccountAdvanceAmount({
            supplierId,
            isSupplierChange: false,
            // lastAdvancePayment: advancePayment,
            lastAdvancePayment: 0, // caomu - 1.2暂时隐藏【使用预付款】字段
          });
        }
      }

      setDetailLoading(false);
    },
    [
      queryPurchaseBillDetail,
      handleEchoFormatGoodsList,
      handleUpdateActualStock,
      setGoodsList,
      isDetail,
      prevSupplierIdRef,
      getCustomerAccountAdvanceAmount,
    ],
  );

  useEffect(() => {
    if (id) {
      getPurchaseBillDetail(id);
    }

    getWarehouseInfoCallback();
  }, [getPurchaseBillDetail, id, getWarehouseInfoCallback]);

  const handleReplaceGoodsList = useCallback(
    (originList: PurchaseBillGoodsDTO[], newList: PurchaseBillGoodsDTO[]) => {
      //保证原始列表数据顺序
      const result = originList.map((itemA) => {
        const itemB = newList.find((itemB) => itemB.uid === itemA.uid);
        return itemB ? itemB : itemA;
      });

      setGoodsList(result);
      computeTotalAmount(result);
    },
    [computeTotalAmount, setGoodsList],
  );

  /**批量修改数量、折扣 */
  const handleBatchModify = useCallback(
    (name: string, value?: number) => {
      if (
        [
          'costAmount',
          'totalAmount',
          'discountCostAmount',
          'discountTotalAmount',
        ].includes(name)
      ) {
        // 修改了折前金额，或者折后金额，修改编辑时可查看标识
        batchSetRevealWhileEditing(dataSource, 'uid', true);
      }

      if (dataSource?.length && !isNil(value)) {
        /** 一旦修改金额则取消标记为赠品，修改数量、折扣除外 */
        const isChangeGiftStatus = !['purchaseQty', 'discount'].includes(name);
        const list = dataSource.map((r) => ({
          ...r,
          isGift: isChangeGiftStatus ? false : r?.isGift,
        }));

        const newList = batchModifyCalcGoodsPrice({
          dataSource: list,
          name,
          value,
        });

        handleReplaceGoodsList(dataSource, newList);
      }
    },
    [
      batchModifyCalcGoodsPrice,
      dataSource,
      handleReplaceGoodsList,
      batchSetRevealWhileEditing,
    ],
  );

  const computePriceCommon = useCallback(
    (
      row: PurchaseBillGoodsDTO,
      list: PurchaseBillGoodsDTO[],
      changed: CommonRecord,
    ) => {
      const { isBom, isChild } = row;
      /**其他金额、数量修改 */
      let newList = [];
      if (isBom) {
        // 组合品
        newList = calcBomGoodsPrice(row, list, changed);
      } else if (isChild) {
        // 组合品-子商品
        newList = calcBomSubGoodsPrice(row, list, changed);
      } else {
        // 单品
        newList = calcSingleGoodsPrice(row, changed);
      }

      handleReplaceGoodsList(list, newList);
    },
    [
      calcBomGoodsPrice,
      calcBomSubGoodsPrice,
      calcSingleGoodsPrice,
      handleReplaceGoodsList,
    ],
  );

  /**标记赠品 */
  const handleMarkGift = useCallback(
    (value: boolean, row: PurchaseBillGoodsDTO) => {
      const obj = {
        ...initialAmount,
        isGift: value,
      };
      const newRow: PurchaseBillGoodsDTO = { ...row, ...obj };
      const newList = computeMarkGiftStatus<PurchaseBillGoodsDTO>(
        value,
        newRow,
        dataSource,
      );
      //使用任意字段作为changed去重算金额
      computePriceCommon(newRow, newList, {
        costAmount: 0,
      });

      setTimeout(() => {
        editableTableRef.current?.validateFields();
      });
    },
    [computeMarkGiftStatus, dataSource, computePriceCommon],
  );

  const onRowDataChange = useCallback(
    (
      row: PurchaseBillGoodsDTO,
      list: PurchaseBillGoodsDTO[],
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
          'purchaseQty' in changed || 'discount' in changed
        );

        let newList = list;
        const newRow = {
          ...row,
          isGift: isChangeGiftStatus ? false : row?.isGift,
        };
        /**一旦修改金额则取消标记赠品*/
        if (isChangeGiftStatus) {
          newList = computeMarkGiftStatus(false, newRow, dataSource);
        }

        computePriceCommon(newRow, newList, changed);
      }
    },
    [setGoodsList, computePriceCommon, computeMarkGiftStatus, dataSource],
  );

  const onSelectedBill = useCallback(
    (list: PurchaseOrderBillDetailDTO[]) => {
      /**看看表单是否选中了供应商和仓库如果没选中则对表单复制，选中，如果已经选中则不管, */
      const {
        supplierId: supplier,
        warehouseId: warehouse,
        remark,
      } = form.getFieldsValue();
      if (
        list[0]?.warehouseId &&
        !warehouseInfo?.some((item) => item.value === list[0].warehouseId)
      ) {
        setWarehouseInfo((prev) => [
          ...prev,
          { label: list[0].warehouseName, value: list[0].warehouseId },
        ]);
      }
      if (!supplier?.value || !warehouse?.value) {
        const { supplierId, supplierName, warehouseId, warehouseName } =
          list[0] || {};
        form.setFieldsValue({
          supplierId: {
            key: supplierName,
            label: supplierName,
            value: supplierId,
          },
          warehouseId: {
            label: warehouseName,
            value: warehouseId,
          },
        });
        if (supplierId) {
          prevSupplierIdRef.current = {
            label: supplierName,
            value: supplierId,
          };
        }
      }
      if (!warehouse?.value && list[0].warehouseId) {
        void getCustomerAccountAdvanceAmount({
          supplierId: list[0].supplierId,
          isSupplierChange: true,
        });
      }
      if (!remark) {
        const remarks = list?.map((el) => el?.remark);
        form.setFieldsValue({
          remark: remarks?.join('；')?.slice(0, 200),
        });
      }
    },
    [form, getCustomerAccountAdvanceAmount, prevSupplierIdRef, warehouseInfo],
  );

  const batchUpdateActualStock = useCallback(
    async (notice?: boolean, returnUpdateActualStock?: boolean) => {
      const { warehouseId: warehouse } = form.getFieldsValue();
      const warehouseValue = warehouse?.value;
      const newDataSource = await handleUpdateActualStock(
        dataSource,
        'skuId',
        warehouseValue,
      );
      if (newDataSource.length && notice) {
        msgSuccess('更新实际库存成功');
      }
      if (returnUpdateActualStock) {
        return newDataSource;
      } else {
        setGoodsList(newDataSource);
      }
    },
    [dataSource, form, handleUpdateActualStock, setGoodsList],
  );

  const goodsSelectCheck = useCallback(
    (list: PurchaseBillGoodsDTO[]) => {
      // 校验通过原单添加的商品是否有重复的
      const isExistGoods = list.find((item) => {
        // 过滤原单选择的商品，根据采购单编号和商品编号过滤
        return !!dataSource.find(
          (ele) =>
            ele.orderNo &&
            ele.orderNo === item.orderNo &&
            ele.orderDetailId === item.orderDetailId, // 采购订单可能存在多个相同商品
        );
      });
      if (isExistGoods) {
        msgWarn(`【${isExistGoods.goodsName}】已添加，请勿重复添加`);
        return false;
      }

      const newSupplierId = list.find((item) => !!item.supplierId)?.supplierId;
      const existSupplierId = dataSource.find(
        (item) => !!item.supplierId,
      )?.supplierId;
      /** 存在采购订单的商品且未清除与供应商的联系 */
      const existReturnBill = dataSource.some(
        (r) => !!r?.orderNo || !!r?.orderDetailId,
      );

      // 校验是否是同一个供应商的入库单
      if (
        newSupplierId &&
        existSupplierId &&
        newSupplierId !== existSupplierId &&
        existReturnBill
      ) {
        msgWarn(`仅支持选择同一供应商的采购入库单`);
        return false;
      }

      return true;
    },
    [dataSource],
  );

  /** 添加采购订单的商品 */
  const onSelectedGoodsFromBill = useCallback(
    async (
      list: PurchaseBillGoodsDTO[],
      selectBillRows: PurchaseOrderBillDetailDTO[],
    ) => {
      const { warehouseId, warehouseName } = selectBillRows[0];
      const actualStockList = await handleQueryActualStock(
        list,
        'skuId',
        warehouseId,
      );
      prevWareHouseRef.current = { value: warehouseId, label: warehouseName };
      const flatList = list.map((item) => {
        /** 折前单价 */
        const costAmount = Number(item.costAmount) || 0;
        /** 数量 */
        const purchaseQty = Number(item.waitStorageQty) || 0;
        /***折扣 */
        const discount = Number(item.discount) || 1;
        /** 已入库得数量 */
        const hasInStorageNumber = Number(item.inStorageQty) || 0;
        /** 已入库得折前金额 */
        const hasInStorageTotalAmount =
          (Number(item.costAmount) || 0) * hasInStorageNumber;
        /** 已入库得折后金额 */
        const hasInStorageDiscountTotalAmount =
          (Number(item?.discountCostAmount) || 0) * hasInStorageNumber;
        /** 待入库得折前金额=总的折前金额-已入库得折前金额 */
        const waitInStorageTotalAmount =
          (Number(item.totalAmount) || 0) - hasInStorageTotalAmount;
        /** 待入库得折后金额=总的折后金额-已入库得折后金额 */
        const waitInStorageDiscountTotalAmount =
          (Number(item.discountTotalAmount) || 0) -
          hasInStorageDiscountTotalAmount;
        /** 待入库折前单价 */
        const waitInStorageCostAmount = Number(costAmount) || 0;
        /** 待入库折后单价 */
        const waitInStorageDiscountCostAmount =
          Number(item.discountCostAmount) || 0;
        /**仓库实际库存 */
        const actualStockInfo = actualStockList?.find(
          (v) => v.skuId === item.skuId,
        );
        return {
          ...item,
          id: null,
          uid: item.uid,
          goodsNum: Number(item.waitStorageQty) || 1,
          /***折前单价 */
          costAmount: waitInStorageCostAmount,
          /***折后单价 */
          discountCostAmount: waitInStorageDiscountCostAmount,
          /***折后金额 */
          discountTotalAmount: waitInStorageDiscountTotalAmount,
          /***折前金额 */
          totalAmount: waitInStorageTotalAmount,
          stock: actualStockInfo?.stock || 0,
          /** 商品关联的采购订单的明细id */
          orderDetailId: item?.id,
          /** 商品关联的采购单id */
          orderId: item?.billId,
          /** 商品关联的采购订单编号 */
          orderNo: item?.billNo,
        };
      });
      const selectedList = flatList?.map((item) => {
        /**子商品数量 */
        const purchaseQty = Number(item.goodsNum) || 1;
        /**子商品分摊比例 */
        return {
          ...item,
          uid: item.uid,
          orderId: item.orderId,
          resourceNo: item.billNo,
          resourceType: item.billType,
          orderDetailId: item.orderDetailId,
          goodsId: item.goodsId, //商品id
          goodsName: item.goodsName, //商品名称
          purchaseQty, //子商品数量
          boxNum: computeBoxNum(purchaseQty, item.boxSpecs), //箱数
          partNum: computePartNum(purchaseQty, item.boxSpecs), //散件数
          stock: item?.stock || 0,
        };
      }) as unknown as PurchaseBillGoodsDTO[];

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
        // 这里需要判断商品的关联原单和uid,因为有原单单号关联的商品和没有原单关联的，他们的uid相同，但是不是同一个商品
        const itemB = newList.find(
          (itemB) => itemB.uid === itemA.uid && itemB.orderId === itemA.orderId,
        );
        return itemB ? itemB : itemA;
      });

      flushSync(() => {
        setGoodsList(result);
        computeTotalAmount(result);
      });
    },
    [
      handleQueryActualStock,
      checkAfterSelected,
      goodsSelectCheck,
      dataSource,
      computeBoxNum,
      computePartNum,
      setGoodsList,
      computeTotalAmount,
    ],
  );

  const onSelectedGoods = useCallback(
    async (
      list: OriginalSelectedGoodsDTO[],
      options?: { isOverPrice: boolean; isImportAdd: boolean },
    ) => {
      const { isOverPrice = true, isImportAdd = false } = options ?? {};
      const flatList = onFlatList(list) as PurchaseBillGoodsDTO[];
      const { warehouseId: warehouse } = form.getFieldsValue();
      const warehouseValue = warehouse?.value;
      const actualStockList = await handleQueryActualStock(
        flatList,
        'id',
        warehouseValue,
      );

      if (isImportAdd) {
        // 导入进来的如果填了折前单价，要正常显示
        const hasCostPriceList = flatList?.filter(
          (item) => !isNil(item.costAmount),
        );
        batchSetRevealWhileEditing(hasCostPriceList, 'uid', true);
      }

      const newList = flatList?.map((item) => {
        /**是否赠品 */
        const isGift = Boolean(item.gift);
        /**子商品数量 */
        const purchaseQty = Number(item.goodsNum) || 1;
        /**子商品分摊比例 */
        const ratio = Number(item.apportionmentRatio) || 0;
        /**折扣 */
        const discount =
          'discount' in item && !isNil(item.discount)
            ? Number(item.discount)
            : 1;
        const remark = ('remark' in item ? item.remark : '') as string;
        const pricingPrice = (
          'pricingPrice' in item ? item?.pricingPrice : item?.price
        ) as string | undefined;
        const initCostAmount =
          'costAmount' in item ? item?.costAmount : undefined;

        //赠品的金额默认全部为0
        const initObj = isGift ? initialAmount : {};
        /**子商品分摊比例、数量 */
        const subItem = {
          ratio: item.isChild ? ratio : undefined, //子商品分摊比例（子商品才有该字段）
          originQuality: item.isChild ? purchaseQty : undefined, //子商品原始数量
        };
        /** 商品税率(回显时优先取tax字段) */
        const newTax =
          isNil(item?.tax || item?.taxRate) || item?.isBom
            ? 0
            : Number(item?.tax || item?.taxRate);
        /**仓库实际库存 */
        const actualStockInfo = actualStockList?.find(
          (v) => v.skuId === item.id,
        );
        // 箱规
        const boxSpecs = item.cartonDimensions || item.boxSpecs;

        return {
          uid: item[rowKey as keyof typeof item] as string, // uid, onFlatList中会生成
          [parentFieldName]: item[parentFieldName as keyof typeof item], // 组合品id，用于子商品和组合品关联（子商品才有该字段）
          goodsId: item.goodsId, // 商品id
          skuId: item.id, // 规格id
          goodsName: item.goodsName, // 商品名称
          goodsCode: item.goodsNo, // 商品编码
          skuName: item.goodsSkuName, // 规格名称
          skuCode: item.goodsSkuNo, // 规格编码
          remark, // 备注
          costAmount: formatPrice(initCostAmount, 4), // 折前单价
          discount, // 折扣
          originDiscount: item.discount, // 折扣(导入时用来判断商品是否已有折扣)
          purchaseQty, // 子商品数量
          isGift, // 是否是赠品
          pricingPrice, // 定价
          weight: item.weight,
          totalWeight: !isNil(item.weight)
            ? retainNumberSixDecimal(purchaseQty * item.weight)
            : undefined,
          boxSpecs, //箱规
          boxNum: computeBoxNum(purchaseQty, boxSpecs), //箱数
          partNum: computePartNum(purchaseQty, boxSpecs), //散件数
          isBom: item.isBom, // 是否组合品
          isChild: item.isChild, //是否组合品-子商品
          expand: item.expand, //子商品-展开/收起状态
          isbn: item.isbn, // isbn
          publisherName: item.publisherName, // 出版社
          brandName: item.brandName, // 品牌
          taxRate: newTax, // 商品税率
          tax: newTax, // 税率
          stock: actualStockInfo?.stock || 0,
          ...initObj,
          ...subItem,
        };
      }) as PurchaseBillGoodsDTO[];

      /**校验添加商品后判断单据是否会超过最大限制  */
      if (!checkAfterSelected(newList?.length)) {
        return;
      }

      const priceAndDiscountList = prevSupplierIdRef.current?.value
        ? await modifyPriceAndDiscount(
            prevSupplierIdRef.current,
            newList,
            list,
            isOverPrice,
          )
        : newList;

      // 排序问题
      const calcImportGoodsPriceList = prevSupplierIdRef.current
        ? calcImportGoodsPrice(priceAndDiscountList)
        : priceAndDiscountList;

      const result = priceAndDiscountList.map((itemA) => {
        const itemB = calcImportGoodsPriceList.find(
          (itemB) => itemB.uid === itemA.uid,
        );
        return itemB ? itemB : itemA;
      });
      const originList = [...dataSource, ...result];
      computeTotalAmount(originList);

      setGoodsList(originList);
      return result;
    },
    [
      onFlatList,
      form,
      handleQueryActualStock,
      checkAfterSelected,
      batchSetRevealWhileEditing,
      prevSupplierIdRef,
      modifyPriceAndDiscount,
      calcImportGoodsPrice,
      dataSource,
      computeTotalAmount,
      setGoodsList,
      parentFieldName,
      computeBoxNum,
      computePartNum,
    ],
  );

  const handleDelete = useCallback(
    (row: PurchaseBillGoodsDTO) => {
      const { uid } = row;
      // 删除套餐时需同时删除套餐中子商品
      const newList = dataSource?.filter((item) => {
        return (
          uid !== item?.uid &&
          uid !== item?.[parentFieldName as keyof typeof item]
        );
      });
      setGoodsList(newList);
      computeTotalAmount(newList);
    },
    [computeTotalAmount, dataSource, parentFieldName, setGoodsList],
  );

  /**保存 */
  const handleFinish = useCallback(
    async (params: AddPurchaseBillParams) => {
      const api = id ? editPurchaseBill : addPurchaseBill;
      const res = await api({ ...params, advancePayment: 0 });
      if (res.success) {
        msgSuccess(`${id ? '编辑' : '新增'}成功`);
        const receiptId = id || res.data;
        if (receiptId) {
          closeAndRefreshPrevTab();
          openTab(routerMap.inWarehouseDetail.route, {
            search: { id: receiptId, ignoreAuth: true },
          });
        }
      }
    },
    [addPurchaseBill, closeAndRefreshPrevTab, editPurchaseBill, id, openTab],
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
            //校验通过直接保存
            handleFinish(values);
          } else {
            //展示校验不通过信息
            if (saveFailedReasonModalRef?.current) {
              saveFailedReasonModalRef?.current?.showModal(res.data);
            }
          }
        }
      }
    },
    [checkBillNoRepeated, form, handleFinish, id],
  );

  /**新增编辑保存前校验 */
  const handleCheck = useCallback(
    async (params: any) => {
      const res = await saveBeforeCheck({ ...params, advancePayment: 0 });
      if (res.success && res.data) {
        const { continues, continuesResultList } = res.data;
        if (continues && !continuesResultList?.length) {
          /**继续校验单据编号是否重复 */
          handleCheckBillNoRepeat(params);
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

  /**
   * 处理商品列表并重新计算价格
   * 当切换供应商时，通过弹窗提示用户是否按新供应商重新匹配折前单价和折扣
   * 如果用户确认，则重新计算商品价格并替换商品列表，同时保持原有排序
   *
   * @param obj - 供应商信息对象，包含 label（供应商名称）和 value（供应商ID）
   * @param updatedGoodsList - 需要处理的商品列表
   * @param recalculate - 是否重新计算价格，默认为 true。当为 false 时直接返回，不进行任何处理
   *                      主要用于某些特殊场景（如奇门推送订单）不需要重新计算价格的情况
   */
  const processGoodsList = useCallback(
    async (
      obj: { label: string; value: string },
      updatedGoodsList: PurchaseBillGoodsDTO[],
      recalculate = true,
    ) => {
      if (!recalculate) {
        return;
      }

      const res = await modifyPriceAndDiscountByModal(obj, updatedGoodsList);
      if (res.length) {
        // 计算价格，全部隐藏
        batchSetRevealWhileEditing(res, 'uid', false);
        const calculatedGoodsList = calcImportGoodsPrice(res);

        // 保证排序一致
        handleReplaceGoodsList(res, calculatedGoodsList);
      }
    },
    [
      calcImportGoodsPrice,
      handleReplaceGoodsList,
      modifyPriceAndDiscountByModal,
      batchSetRevealWhileEditing,
    ],
  );

  const handleConfirmSupplierChange = useCallback(
    (obj?: StrOption) => {
      if (!obj) {
        prevSupplierIdRef.current = undefined;
        return;
      }

      const { label, value } = obj;
      const { goodsList } = form.getFieldsValue();
      if (!goodsList || goodsList?.length === 0) {
        prevSupplierIdRef.current = { label, value };
        return;
      }

      if (goodsList.some((item) => !!item.orderId)) {
        // 让用户确认，是否取消关联采购入库单
        const isQimenOrder =
          detailInfo?.billCreateType === BillCreateTypeEnum.奇门推送 &&
          type === 'edit';
        if (isQimenOrder) {
          void processGoodsList(obj, dataSource, false);
          prevSupplierIdRef.current = { label, value };
        } else {
          Modal.confirm({
            title: '提示',
            content: '修改供应商将清除与原单的关联，是否继续？',
            onOk: () => {
              // 确认修改，清除原单关联入库单数据及原单供应商数据
              const data: PurchaseBillGoodsDTO[] = goodsList.map((item) => ({
                ...item,
                orderId: null,
                orderDetailId: null,
                orderNo: null,
                resourceNo: null,
                supplierId: null,
                supplierName: null,
              }));
              setGoodsList(data);
              prevSupplierIdRef.current = { label, value };
              // 来计算弹窗
              void processGoodsList(obj, data);
            },
            onCancel: () => {
              form.setFieldsValue({
                supplierId: prevSupplierIdRef.current,
              });
            },
          });
        }
      } else {
        // 切换供应商将重新匹配价格，同时将赠品标签取消掉
        void processGoodsList(obj, goodsList);
      }
    },
    [
      dataSource,
      detailInfo?.billCreateType,
      form,
      prevSupplierIdRef,
      processGoodsList,
      setGoodsList,
      type,
    ],
  );

  const handleFormatValues = useCallback(
    async (isDraft: boolean) => {
      const values = isDraft
        ? form.getFieldsValue()
        : await form.validateFields();
      if (values) {
        const { departmentId, billDateTime, goodsList = [], ...rest } = values;
        const purchaseBillDetailList = formatGoodsListPriceParams(
          onRestoreList(goodsList),
        );
        /**部门子级id */
        const departmentIdValue = departmentId?.length
          ? departmentId[departmentId?.length - 1]
          : undefined;
        const params: AddPurchaseBillParams = {
          ...rest,
          id,
          billStatus: isDraft ? 1 : 2, //草稿箱=1，直接保存=2
          departmentId: departmentIdValue,
          billDateTime: billDateTime
            ? formatDateAndTime(billDateTime)
            : undefined,
          purchaseBillDetailList,
          ...formatLabelInValueSaveParams(values),
        };
        return params;
      }
    },
    [form, formatGoodsListPriceParams, onRestoreList, id],
  );

  /**保存 */
  const handleSave = useCallback(
    async (isDraft = false) => {
      isSaveDraftRef.current = isDraft;
      const values = await handleFormatValues(isDraft);
      if (values) {
        if (isDraft) {
          handleFinish(values);
        } else {
          handleCheck(values);
        }
      }
    },
    [handleCheck, handleFinish, handleFormatValues],
  );

  /**继续保存 */
  const handleSaveContinue = useCallback(async () => {
    isSaveDraftRef.current = false;
    const values = await handleFormatValues(false);
    if (values) {
      handleCheckBillNoRepeat(values);
    }
  }, [handleCheckBillNoRepeat, handleFormatValues]);

  /**保存校验不通过-生成新的单据编号 */
  const onCreateReceiptNo = useCallback(async () => {
    const { businessType } = form.getFieldsValue();
    if (businessType) {
      await initReceiptNumber(businessType);
    }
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

  const cancelOriginalConnection = useCallback(
    (value: WarehouseIdType) => {
      if (dataSource.length) {
        //是否有原单
        const hasOriginalOrder = dataSource?.some((item) => item.orderId);
        const previousValue = prevWareHouseRef.current;
        if (hasOriginalOrder) {
          Modal.confirm({
            title: '提示',
            content: '切换仓库后，将清除与原单的关联，是否继续？',
            onCancel: async () => {
              // 点击取消，恢复原来的仓库
              form.setFieldsValue({
                warehouseId: previousValue,
              });
              prevWareHouseRef.current = previousValue;
              await batchUpdateActualStock();
            },
            onOk: async () => {
              // 点击确认，仓库更新为新的仓库，取消原单关联
              form.setFieldsValue({
                warehouseId: value,
              });
              prevWareHouseRef.current = value;
              const list = await batchUpdateActualStock(false, true);

              if (list?.length) {
                const newDataSource = list?.map((item) => {
                  return {
                    ...item,
                    orderId: undefined,
                    orderDetailId: null,
                    orderNo: null,
                    resourceNo: undefined,
                  };
                });

                setGoodsList(newDataSource);
              }
            },
          });
        } else {
          void batchUpdateActualStock();
        }
      }
    },
    [batchUpdateActualStock, dataSource, form, setGoodsList],
  );

  /**表单值变化 */
  const onValuesChange = useCallback(
    (values: PurchaseInWarehouseBillDetailInfo) => {
      //单据编号改变
      if ('billNo' in values) {
        billNoRepeatRef.current = null;
      }

      if ('warehouseId' in values) {
        const { warehouseId } = values;
        // 提示是否清除原单关联并且更新实际库存
        void cancelOriginalConnection(warehouseId);
      }

      //供应商改变
      if (values?.supplierId?.value) {
        const { supplierId } = values;
        void getCustomerAccountAdvanceAmount({
          supplierId: supplierId?.value,
          isSupplierChange: true,
        });

        handleConfirmSupplierChange(supplierId);
      }

      //付款金额改变
      if ('paymentAmount' in values) {
        computeArrears();
        void form.validateFields(['paymentAccount']);
      }

      /**业务员改变查询所属部门信息 */
      onSalesManChange(values);
      /**付款账户改变后查询默认结算方式 */
      onPaymentAccountChange(values);
    },
    [
      onSalesManChange,
      onPaymentAccountChange,
      cancelOriginalConnection,
      getCustomerAccountAdvanceAmount,
      handleConfirmSupplierChange,
      computeArrears,
      form,
    ],
  );

  const handleCancel = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  const handleAdd = useCallback(() => {
    closeAndRefreshPrevTab();
    openTab(routerMap.inWarehouseAdd.route);
  }, [closeAndRefreshPrevTab, openTab]);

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

  const getImportGoodsList = useCallback(
    async (list: BasicGoodsPageSkuDTO[]) => {
      const selectedList = await onSelectedGoods(list, {
        isOverPrice: false,
        isImportAdd: true,
      });
      if (selectedList?.length) {
        // 这里导入的话不要全部放入，只放导入的数据
        const newList = calcImportGoodsPrice(selectedList);

        //这里不用调用computeTotalAmount，因为onSelectedGoods里面已经计算了
        setGoodsList([...dataSource, ...newList]);
      }
    },
    [calcImportGoodsPrice, dataSource, onSelectedGoods, setGoodsList],
  );

  // 去价格取值优先级页面
  const goPriorityOfPriceValue = useCallback(() => {
    openTab(routerMap.priorityOfPriceValue.route);
  }, [openTab]);

  const getPriceByFormula = useCallback(
    async (value: PriceCalculateType, fieldName: string) => {
      // 公式修改，全部隐藏
      batchSetRevealWhileEditing(dataSource, 'uid', false);

      const skuIdList =
        dataSource.map((v) => v.skuId).filter((skuId) => skuId !== undefined) ||
        [];
      const { warehouseId: warehouse, supplierId: supplier } =
        form.getFieldsValue();

      const newList = await calcPriceByFormula(
        skuIdList,
        value,
        dataSource,
        fieldName,
        warehouse?.value,
        supplier?.value,
      );

      if (newList) {
        // 需要把已经标记为赠品的改成未赠品
        const list = newList.map((r) => ({
          ...r,
          isGift: false,
        }));
        handleReplaceGoodsList(dataSource, list);
      }
    },
    [
      calcPriceByFormula,
      dataSource,
      form,
      handleReplaceGoodsList,
      batchSetRevealWhileEditing,
    ],
  );

  return {
    ...props,
    isDetail,
    isEdit,
    billNoRepeatRef,
    saveFailedReasonModalRef,
    editableTableRef,
    form,
    dataSource,
    expandColumn,
    detailInfo,
    detailLoading,
    accountAdvanceAmount,
    restAdvancePayment,
    departmentOptions,
    totalInfo,
    saveLoading,
    saveDraftLoading,
    businessType,
    purchaseData,
    defaultBusinessType,
    supplierId,
    warehouseId,
    warehouseInfo,
    rules,
    openTaxRate,
    checkBeforeClick,
    checkAfterSelected,
    onRowDataChange,
    onSelectedGoods,
    onSelectedGoodsFromBill,
    onSelectedBill,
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
    getImportGoodsList,
    goPriorityOfPriceValue,
    getPriceByFormula,
    batchUpdateActualStock,
  };
};
