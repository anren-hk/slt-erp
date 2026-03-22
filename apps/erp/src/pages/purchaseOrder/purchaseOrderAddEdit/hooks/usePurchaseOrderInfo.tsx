import type { SaveFailedReasonModalRef } from '@/components/biz/receipt/saveFailedReasonModal/types';
import {
  useCheckGoodsMaxNum,
  useCreateBillNo,
  usePreDiscountPrice,
  useGoodsListValidator,
  useMarkGiftStatus,
  useTableExpandSubList,
  useQueryDepartmentBySalesManId,
  useQuerySettlementTypeByAccountId,
  useCalculationPrice,
  useCalculationStock,
} from '@/hooks/bizHooks';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useActions, useOpenTaxRate } from '@/store/system';
import { Form, msgSuccess, type EditableTableRef } from '@slt/base-ui';
import {
  defaultDateFormat,
  formatDateAndTime,
  retainNumberFourDecimal,
  retainNumberSixDecimal,
  retainNumberTwoDecimal,
  type CommonRecord,
} from '@slt/base-utils';
import {
  useDepartments,
  useEditableTableValidatorRules,
  type PriceCalculateType,
} from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicBillNoGeneratorGen,
  billAddPurchaseOrderBill,
  billBillNoRepeated,
  billCheckAddOrEditPurchaseOrderBill,
  billEditPurchaseOrderBill,
  billQueryPurchaseOrderBillDetail,
  type BasicGoodsPageSkuDTO,
  type PurchaseBillDetailGoodsDetailDTO,
  type PurchaseBillGoodsDTO,
  type PurchaseOrderBillSaveDTO,
} from '@slt/services';
import {
  BillBusinessType,
  BillTypeEnum,
  CommonBillStatusType,
} from '@slt/utils';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { initialAmount } from '../../constants';
import type {
  PurchaseBillDetailDTO,
  PurchaseOrderBillDetailInfo,
  PurchaseOrderInfoProps,
} from '../../types';
import { useWatchFieldsCalc } from './useWatchFieldsCalc';
import {
  formatLabelInValueEchoParams,
  formatLabelInValueSaveParams,
} from '@/utils/bill';
import { maxBillDetailRows } from '@/constants/bill';
import {
  useCostAuthContext,
  useClearDeletedRowReveal,
} from '@/components/context/CostAuthContextProvider';
export const usePurchaseOrderInfo = (props: PurchaseOrderInfoProps) => {
  const { id, type, getWarehouseIsCloud } = props;
  const [dataSource, setDataSource] = useState<PurchaseBillDetailDTO[]>([]);
  const [detailInfo, setDetailInfo] = useState<PurchaseOrderBillDetailInfo>();
  const [detailLoading, setDetailLoading] = useState(true);

  const isSaveDraftRef = useRef<boolean>(false);
  const billNoRepeatRef = useRef<string | null>(null);
  const saveFailedReasonModalRef = useRef<SaveFailedReasonModalRef>(null);
  const editableTableRef = useRef<EditableTableRef>(null);
  const openTaxRate = useOpenTaxRate();

  const { mutate: saveBeforeCheck, isMutating: checkLoading } = useMutation(
    billCheckAddOrEditPurchaseOrderBill,
  );
  const { mutate: checkBillNoRepeated, isMutating: checkBillNoLoading } =
    useMutation(billBillNoRepeated);
  const { mutate: addPurchaseOrderBill, isMutating: addLoading } = useMutation(
    billAddPurchaseOrderBill,
  );
  const { mutate: editPurchaseOrderBill, isMutating: editLoading } =
    useMutation(billEditPurchaseOrderBill);
  const { mutate: queryPurchaseOrderBillDetail } = useMutation(
    billQueryPurchaseOrderBillDetail,
  );

  const { batchSetRevealWhileEditing } = useCostAuthContext();

  // 监听 dataSource 变化，自动清理被删除行的状态
  useClearDeletedRowReveal(dataSource);

  const [form] = Form.useForm<PurchaseOrderBillDetailInfo>();

  const { isDetail, isEdit } = useMemo(() => {
    return {
      isDetail: type === 'detail',
      isEdit: type === 'edit',
    };
  }, [type]);

  const isQimenOrder = useMemo(() => {
    // 单据数据有外部单号，表示推送奇门的单子
    // NOTE: 如果是已取消，外部单号会被清空，目前的业务逻辑不影响
    return !!detailInfo?.extOriginalId;
  }, [detailInfo]);

  const {
    prevSupplierIdRef,
    modifyPriceAndDiscountV2,
    modifyPriceAndDiscountByModalV2,
  } = usePreDiscountPrice({ openTaxRate, form });

  const { handleUpdateActualStock, handleQueryActualStock } =
    useCalculationStock();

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

  /***生成单据编号 */
  const { initReceiptNumber } = useCreateBillNo({
    request: basicBillNoGeneratorGen,
    needCreate: !id,
    businessType: BillBusinessType.采购订单,
    form,
    billNoFormItemName: 'billNo',
  });

  const { parentFieldName, expandColumn, onFlatList, onRestoreList } =
    useTableExpandSubList<PurchaseBillDetailDTO>({
      rowKey: 'uid',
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
    calcSummaryData,
    formatGoodsListPriceParams,
    calcPriceByFormula,
  } = useCalculationPrice({
    parentFieldName,
    billType: BillTypeEnum.采购订单,
  });

  const { computeTotalAmount, computeArrears } = useWatchFieldsCalc({
    form,
  });

  const { computeMarkGiftStatus } = useMarkGiftStatus({
    parentFieldName,
    billType: BillTypeEnum['采购订单'],
  });

  const { goodsListValidator } = useGoodsListValidator({
    billType: BillTypeEnum['采购订单'],
  });

  const { checkBeforeClick, checkAfterSelected } = useCheckGoodsMaxNum({
    selectedNum: dataSource?.length,
    maxNum: maxBillDetailRows,
  });

  const { rules } = useEditableTableValidatorRules({
    emptyMsg: '请至少添加一个商品',
    editableTableRef,
  });

  const setGoodsList = useCallback(
    (list: PurchaseBillDetailDTO[]) => {
      form.setFieldsValue({
        goodsList: list,
      });
      setDataSource(list);
    },
    [form],
  );

  const handleEchoFormatGoodsList = useCallback(
    (list: PurchaseBillDetailGoodsDetailDTO[]) => {
      const flatGoodsList = onFlatList(list) as PurchaseBillDetailDTO[];
      return flatGoodsList;
    },
    [onFlatList],
  );

  // 获取采购订单详情
  const getPurchaseOrderBillDetail = useCallback(
    async (id: string) => {
      const res = await queryPurchaseOrderBillDetail({ id });
      if (res.success && res.data) {
        const {
          purchaseBillDetailList = [],
          wholeDepartmentId,
          billDateTime,
          expectedArrivalTime,
          supplierId,
          supplierName,
          ...rest
        } = res.data;
        const advancePayment = 0;
        const goodsList = handleEchoFormatGoodsList(purchaseBillDetailList);

        const values = {
          ...rest,
          advancePayment,
          departmentId: wholeDepartmentId,
          billDateTime: billDateTime
            ? dayjs(billDateTime, defaultDateFormat.time)
            : undefined,
          expectedArrivalTime: expectedArrivalTime
            ? dayjs(expectedArrivalTime, defaultDateFormat.time)
            : undefined,
          goodsList,
          ...formatLabelInValueEchoParams(res.data),
        };
        prevSupplierIdRef.current = { label: supplierName, value: supplierId };
        const list = await handleUpdateActualStock(
          goodsList,
          'skuId',
          res.data.warehouseId,
        );

        setGoodsList(list);
        setDetailInfo(values);
        if (res.data?.warehouseId) {
          getWarehouseIsCloud(res.data?.warehouseId);
        }
      }

      setDetailLoading(false);
    },
    [
      handleEchoFormatGoodsList,
      handleUpdateActualStock,
      prevSupplierIdRef,
      queryPurchaseOrderBillDetail,
      setGoodsList,
      getWarehouseIsCloud,
    ],
  );

  useEffect(() => {
    id && getPurchaseOrderBillDetail(id);
  }, [getPurchaseOrderBillDetail, id]);

  // 替换商品列表
  const handleReplaceGoodsList = useCallback(
    (originList: PurchaseBillDetailDTO[], newList: PurchaseBillDetailDTO[]) => {
      const result = originList.map((itemA) => {
        const itemB = newList.find((itemB) => itemB.uid === itemA.uid);
        return itemB ? itemB : itemA;
      });
      setGoodsList(result);
      computeTotalAmount(result);
    },
    [computeTotalAmount, setGoodsList],
  );

  // 批量修改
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

  // 计算价格通用方法
  const computePriceCommon = useCallback(
    (
      row: PurchaseBillDetailDTO,
      list: PurchaseBillDetailDTO[],
      changed: CommonRecord,
    ) => {
      const { isBom, isChild } = row;
      let newList = [];
      if (isBom) {
        newList = calcBomGoodsPrice(row, list, changed);
      } else if (isChild) {
        newList = calcBomSubGoodsPrice(row, list, changed);
      } else {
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

  // 标记赠品
  const handleMarkGift = useCallback(
    (value: boolean, row: PurchaseBillDetailDTO) => {
      const obj = {
        ...initialAmount,
        isGift: value,
      };
      const newRow: PurchaseBillDetailDTO = { ...row, ...obj };
      const newList = computeMarkGiftStatus(value, newRow, dataSource);

      computePriceCommon(newRow, newList, {
        costAmount: 0,
      });

      setTimeout(() => {
        editableTableRef.current?.validateFields();
      });
    },
    [computeMarkGiftStatus, dataSource, computePriceCommon],
  );

  // 行数据变化处理
  const onRowDataChange = useCallback(
    (
      row: PurchaseBillDetailDTO,
      list: PurchaseBillDetailDTO[],
      changed: CommonRecord,
    ) => {
      if ('remark' in changed || 'expectedArrivalDate' in changed) {
        setGoodsList(list);
        return;
      } else {
        const isChangeGiftStatus = !(
          'purchaseQty' in changed || 'discount' in changed
        );

        let newList = list;
        const newRow = {
          ...row,
          isGift: isChangeGiftStatus ? false : row?.isGift,
        };

        if (isChangeGiftStatus) {
          newList = computeMarkGiftStatus(false, newRow, dataSource);
        }

        computePriceCommon(newRow, newList, changed);
      }
    },
    [setGoodsList, computePriceCommon, computeMarkGiftStatus, dataSource],
  );

  const handleCalcPrice = useCallback(
    (goodsList: PurchaseBillDetailDTO[]) => {
      return goodsList.map((item) => {
        const {
          purchaseQty = 1,
          discount = 1,
          costAmount,
          isGift,
          tax = 0,
        } = item;
        if (isGift) {
          return item;
        }

        // 折前(含税)金额=折前(含税)单价*数量
        item.totalAmount = costAmount ? purchaseQty * costAmount : undefined;

        // 折后(含税)金额=折前单价*数量*折扣
        item.discountTotalAmount = !isNil(item.costAmount)
          ? retainNumberTwoDecimal(item.costAmount * purchaseQty * discount)
          : undefined;

        // 折后(含税)单价=折前单价*折扣
        item.discountCostAmount = !isNil(item.costAmount)
          ? retainNumberTwoDecimal(item.costAmount * discount)
          : undefined;

        if (openTaxRate) {
          /** 开启管税 */
          // 折后不含税单价=折后含税单价/(1+税率)
          item.taxDiscountCostAmount = !isNil(item.discountCostAmount)
            ? retainNumberFourDecimal(
                item.discountCostAmount / (1 + Number(tax) / 100),
              )
            : undefined;

          // 折后不含税金额=折后不含税单价*数量
          item.taxDiscountTotalAmount = !isNil(item.taxDiscountCostAmount)
            ? retainNumberTwoDecimal(item.taxDiscountCostAmount * purchaseQty)
            : undefined;

          // 税额=折后含税金额-折后不含税金额
          item.taxAmount =
            !isNil(item.discountTotalAmount) &&
            !isNil(item.taxDiscountTotalAmount)
              ? retainNumberTwoDecimal(
                  item.discountTotalAmount - item.taxDiscountTotalAmount,
                )
              : undefined;
        }

        return item;
      });
    },
    [openTaxRate],
  );

  const batchUpdateActualStock = useCallback(
    async (notice?: boolean) => {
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

      setGoodsList(newDataSource);
    },
    [dataSource, form, handleUpdateActualStock, setGoodsList],
  );

  // 选择商品
  const onSelectedGoods = useCallback(
    async (
      list: BasicGoodsPageSkuDTO[],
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

      // 在拿到导入的商品数据后，请求供应商价格之前设置成本查看权限状态
      if (isImportAdd) {
        const hasCostPriceList = flatList?.filter(
          (item) => !isNil(item.costAmount),
        );
        batchSetRevealWhileEditing(hasCostPriceList, 'uid', true);
      }

      const newList: PurchaseBillGoodsDTO[] = flatList?.map((item) => {
        /**是否赠品 */
        const isGift = Boolean(item.gift);
        /**数量 */
        const purchaseQty = Number(item.goodsNum) || 1;
        /**子商品分摊比例 */
        const ratio = Number(item.apportionmentRatio) || 0;
        /**折扣 */
        const discount = !isNil(item.discount) ? Number(item.discount) : 1;
        /**折前单价 */
        const costAmount = !isNil(item.costAmount)
          ? Number(item.costAmount)
          : undefined;
        /** 商品税率(回显时优先取tax字段) */
        const newTax = isNil(item?.tax || item?.taxRate)
          ? 0
          : Number(item?.tax || item?.taxRate);
        /**仓库实际库存 */
        const actualStockInfo = actualStockList?.find(
          (v) => v.skuId === item.id,
        );
        // 箱规
        const boxSpecs = item.cartonDimensions || item.boxSpecs;

        const initObj = isGift ? initialAmount : {};
        const subItem = {
          ratio: item.isChild ? ratio : undefined,
          originQuality: item.isChild ? purchaseQty : undefined,
        };

        return {
          uid: item.uid,
          [parentFieldName]: item[parentFieldName as keyof typeof item],
          goodsId: item.goodsId,
          skuId: item.id,
          goodsName: item.goodsName,
          goodsCode: item.goodsNo,
          skuName: item.goodsSkuName,
          skuCode: item.goodsSkuNo,
          remark: item.remark, //备注
          isbn: item.isbn, // isbn
          publisherName: item.publisherName, // 出版社
          brandName: item.brandName, // 品牌
          pricingPrice: item.pricingPrice || item.price, // 定价
          costAmount, //折前单价
          discount, //折扣
          originDiscount: item.discount, // 折扣(导入时用来判断商品是否已有折扣)
          purchaseQty, //数量
          boxSpecs, //箱规
          boxNum: computeBoxNum(purchaseQty, boxSpecs), //箱数
          partNum: computePartNum(purchaseQty, boxSpecs), //散件数
          weight: item.weight,
          totalWeight: !isNil(item.weight)
            ? retainNumberSixDecimal(purchaseQty * item.weight)
            : undefined,
          taxRate: newTax, // 商品税率
          tax: newTax, // 税率
          isGift,
          isBom: item.isBom,
          isChild: item.isChild,
          expand: item.expand,
          expectedArrivalDate: undefined, // 采购订单特有字段
          receivedQty: 0, // 采购订单特有字段
          remainingQty: purchaseQty, // 采购订单特有字段
          stock: actualStockInfo?.stock || 0,
          ...initObj,
          ...subItem,
        };
      });

      /**校验添加商品后判断单据是否会超过最大限制  */
      if (checkAfterSelected(newList?.length)) {
        const modifiedList = prevSupplierIdRef.current?.value
          ? await modifyPriceAndDiscountV2(
              prevSupplierIdRef.current,
              newList,
              list,
              isOverPrice,
            )
          : newList;

        const result = [...dataSource, ...handleCalcPrice(modifiedList)];
        setGoodsList(result);
        return result;
      }
    },
    [
      onFlatList,
      form,
      handleQueryActualStock,
      checkAfterSelected,
      batchSetRevealWhileEditing,
      parentFieldName,
      computeBoxNum,
      computePartNum,
      prevSupplierIdRef,
      modifyPriceAndDiscountV2,
      dataSource,
      handleCalcPrice,
      setGoodsList,
    ],
  );

  /** 导入商品 */
  const getImportGoodsList = useCallback(
    async (list: BasicGoodsPageSkuDTO[]) => {
      const selectedList = await onSelectedGoods(list, {
        isOverPrice: false,
        isImportAdd: true,
      });
      if (selectedList?.length) {
        /** 导入同时支持修改数量、折前单价、折扣，所以用数量字段进行重算 */
        const newList = batchModifyCalcGoodsPrice({
          dataSource: selectedList,
          name: 'purchaseQty',
          isExport: true,
        });
        handleReplaceGoodsList(selectedList, newList);
      }
    },
    [batchModifyCalcGoodsPrice, handleReplaceGoodsList, onSelectedGoods],
  );

  // 删除商品
  const handleDelete = useCallback(
    (row: PurchaseBillDetailDTO) => {
      const { uid } = row;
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

  // 保存
  const handleFinish = useCallback(
    async (params: PurchaseOrderBillSaveDTO) => {
      const api = id ? editPurchaseOrderBill : addPurchaseOrderBill;
      const res = await api({ ...params, advancePayment: 0 });
      if (res.success) {
        msgSuccess(`${id ? '编辑' : '新增'}成功`);
        const receiptId = id || res.data;
        if (receiptId) {
          closeAndRefreshPrevTab();
          openTab(routerMap.purchaseOrderDetail.route, {
            search: { id: receiptId, ignoreAuth: true },
          });
        }
      }
    },
    [
      addPurchaseOrderBill,
      closeAndRefreshPrevTab,
      editPurchaseOrderBill,
      id,
      openTab,
    ],
  );

  // 校验单据编号
  const handleCheckBillNoRepeat = useCallback(
    async (values: PurchaseOrderBillSaveDTO) => {
      const businessType = BillBusinessType.采购订单;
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
            handleFinish(values);
          } else {
            if (saveFailedReasonModalRef?.current) {
              saveFailedReasonModalRef?.current?.showModal(res.data);
            }
          }
        }
      }
    },
    [checkBillNoRepeated, form, handleFinish, id],
  );

  // 保存前校验
  const handleCheck = useCallback(
    async (params: PurchaseOrderBillSaveDTO) => {
      const res = await saveBeforeCheck({ ...params, advancePayment: 0 });
      if (res.success && res.data) {
        const { continues, continuesResultList } = res.data;
        if (continues && !continuesResultList?.length) {
          handleCheckBillNoRepeat(params);
        } else {
          if (saveFailedReasonModalRef?.current) {
            saveFailedReasonModalRef?.current?.showModal(res.data);
          }
        }
      }
    },
    [handleCheckBillNoRepeat, saveBeforeCheck],
  );

  // 格式化表单数据
  const handleFormatValues = useCallback(
    async (isDraft: boolean) => {
      const values = isDraft
        ? form.getFieldsValue()
        : await form.validateFields();
      if (values) {
        const {
          departmentId,
          billDateTime,
          expectedArrivalTime,
          goodsList = [],

          ...rest
        } = values;
        const purchaseBillDetailList = formatGoodsListPriceParams(
          onRestoreList(goodsList),
        );
        const departmentIdValue = departmentId?.length
          ? departmentId[departmentId?.length - 1]
          : undefined;
        // 如果有外部单号，使用原来的单据状态
        let finalBillStatus: number;
        if (detailInfo?.extOriginalId) {
          finalBillStatus =
            detailInfo?.billStatus ?? CommonBillStatusType['草稿'];
        } else {
          finalBillStatus = isDraft
            ? CommonBillStatusType['草稿']
            : CommonBillStatusType['已确认'];
        }

        const params: PurchaseOrderBillSaveDTO = {
          ...rest,
          id,
          businessType: BillBusinessType.采购订单,
          billStatus: finalBillStatus,
          departmentId: departmentIdValue,
          billDateTime: billDateTime
            ? formatDateAndTime(billDateTime)
            : undefined,
          expectedArrivalTime: expectedArrivalTime
            ? formatDateAndTime(expectedArrivalTime)
            : undefined,
          purchaseBillDetailList,
          ...formatLabelInValueSaveParams(values),
        };
        return params;
      }
    },
    [form, formatGoodsListPriceParams, onRestoreList, id, detailInfo],
  );

  const handleConfirmSupplierChange = useCallback(
    async (obj: { label: string; value: string } | undefined) => {
      if (!isNil(obj)) {
        const { label, value } = obj;
        const { goodsList } = form.getFieldsValue();
        if (!goodsList || goodsList?.length === 0) {
          prevSupplierIdRef.current = { label, value };
          return;
        }

        const res = await modifyPriceAndDiscountByModalV2(obj, goodsList);

        if (res.length) {
          batchSetRevealWhileEditing(res, 'uid', false);
          setGoodsList(handleCalcPrice(res));
        }
      } else {
        prevSupplierIdRef.current = undefined;
      }
    },
    [
      form,
      handleCalcPrice,
      modifyPriceAndDiscountByModalV2,
      prevSupplierIdRef,
      setGoodsList,
      batchSetRevealWhileEditing,
    ],
  );

  // 保存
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

  // 继续保存
  const handleSaveContinue = useCallback(async () => {
    isSaveDraftRef.current = false;
    const values = await handleFormatValues(false);
    if (values) {
      handleCheckBillNoRepeat(values);
    }
  }, [handleCheckBillNoRepeat, handleFormatValues]);

  // 生成新的单据编号
  const onCreateReceiptNo = useCallback(async () => {
    const businessType = BillBusinessType.采购订单;
    businessType && (await initReceiptNumber(businessType));
  }, [initReceiptNumber]);

  // 手动修改单据编号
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

  // 表单值变化处理
  const onValuesChange = useCallback(
    (values: any) => {
      if ('billNo' in values) {
        billNoRepeatRef.current = null;
      }

      if ('supplierId' in values) {
        handleConfirmSupplierChange(values['supplierId']);
      }

      if ('paymentAmount' in values) {
        computeArrears();
        form.validateFields(['paymentAccount']);
      }

      if ('warehouseId' in values) {
        batchUpdateActualStock();
      }

      /**业务员改变查询所属部门信息 */
      onSalesManChange(values);
      /**付款账户改变后查询默认结算方式 */
      onPaymentAccountChange(values);
    },

    [
      onSalesManChange,
      onPaymentAccountChange,
      handleConfirmSupplierChange,
      computeArrears,
      form,
      batchUpdateActualStock,
    ],
  );

  // 取消
  const handleCancel = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  // 新增
  const handleAdd = useCallback(() => {
    closeAndRefreshPrevTab();
    openTab(routerMap.purchaseOrderAdd.route);
  }, [closeAndRefreshPrevTab, openTab]);

  // 合计信息
  const totalInfo = useMemo(() => {
    return calcSummaryData(dataSource);
  }, [calcSummaryData, dataSource]);

  // 保存按钮loading状态
  const { saveLoading, saveDraftLoading } = useMemo(() => {
    const loading =
      checkLoading || checkBillNoLoading || addLoading || editLoading;
    return {
      saveLoading: !isSaveDraftRef.current && loading,
      saveDraftLoading: isSaveDraftRef.current && loading,
    };
  }, [addLoading, checkBillNoLoading, checkLoading, editLoading]);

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
    isDetail,
    isEdit,
    isQimenOrder,
    billNoRepeatRef,
    saveFailedReasonModalRef,
    editableTableRef,
    type,
    id,
    form,
    dataSource,
    expandColumn,
    detailInfo,
    detailLoading,
    departmentOptions,
    totalInfo,
    saveLoading,
    saveDraftLoading,
    rules,
    openTaxRate,
    setGoodsList,
    onRowDataChange,
    onSelectedGoods,
    handleDelete,
    handleSave,
    handleSaveContinue,
    handleCancel,
    handleMarkGift,
    handleBatchModify,
    goodsListValidator,
    onCreateReceiptNo,
    onEditReceiptNo,
    onValuesChange,
    handleAdd,
    checkBeforeClick,
    checkAfterSelected,
    getImportGoodsList,
    goPriorityOfPriceValue,
    getPriceByFormula,
    batchUpdateActualStock,
  };
};
