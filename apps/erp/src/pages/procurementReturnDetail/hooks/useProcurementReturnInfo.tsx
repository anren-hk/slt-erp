import type { SaveFailedReasonModalRef } from '@/components/biz/receipt/saveFailedReasonModal/types';
import type { NewResultGoodsDTO } from '@/components/biz/receipt/types';
import { maxBillDetailRows } from '@/constants/bill';
import {
  preprocessSelectedGoods,
  useCalculationPrice,
  useCalculationStock,
  useCheckGoodsMaxNum,
  useCreateBillNo,
  useGoodsListValidator,
  useMarkGiftStatus,
  usePreDiscountPrice,
  useQueryDepartmentBySalesManId,
  useQuerySettlementTypeByAccountId,
  useTableExpandSubList,
} from '@/hooks/bizHooks';
import type { OriginalSelectedGoodsDTO } from '@/hooks/bizHooks/receipt/types';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useActions, useOpenTaxRate } from '@/store/system';

import { useTabSearch } from '@/store/system';
import {
  formatLabelInValueEchoParams,
  formatLabelInValueSaveParams,
} from '@/utils/bill';
import {
  Form,
  Modal,
  msgSuccess,
  msgWarn,
  type EditableTableRef,
} from '@slt/base-ui';
import {
  formatDateAndTime,
  parseJSON,
  retainFixedDecimalPlaces,
  retainNumberFourDecimal,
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
import { net } from '@slt/net';
import { useMutation } from '@slt/net-query';
import type { PurchaseBillGoodsDTO } from '@slt/services';
import {
  basicBillNoGeneratorGen,
  basicMerchantMailingInfoGetDefaultReceiveMailingInfo,
  billAddPurchaseBill,
  billBillNoRepeated,
  billCheckAddOrEditPurchaseBill,
  billEditPurchaseBill,
  billQueryPurchaseBillDetail,
  type AddPurchaseBillParams,
  type BasicGoodsPageSkuDTO,
  type PurchaseBillDetailGoodsDetailDTO,
} from '@slt/services';
import {
  BillBusinessType,
  BillTypeEnum,
  CommonBillStatusType,
} from '@slt/utils';
import dayjs from 'dayjs';
import { cloneDeep, isEmpty, isNil } from 'lodash-es';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useLayoutEffect,
} from 'react';
import { initialAmount } from '../../procurementReturnMgmt/constants';
import type {
  ProcurementReturnInfoProps,
  PurchaseBillDetailDTO,
} from '../../procurementReturnMgmt/types';
import type { PurchaseReturnBillDetailInfo } from '../types';
import { useWatchFieldsCalc } from './useWatchFieldsCalc';
import {
  useCostAuthContext,
  useClearDeletedRowReveal,
} from '@/components/context/CostAuthContextProvider';

/**
 * 处理NaN和保留两位小数
 *
 * NaN返回undefined
 */
const formatPrice = ({
  price,
  decimalPlaces,
}: {
  price?: number | string;
  decimalPlaces?: DecimalPlacesType;
}) => {
  const value = Number(price);
  if (Number.isNaN(value)) {
    return undefined;
  }
  return retainFixedDecimalPlaces(value, decimalPlaces);
};

export const useProcurementReturnInfo = (props: ProcurementReturnInfoProps) => {
  const { id, type, getWarehouseIsCloud } = props;
  const [dataSource, setDataSource] = useState<PurchaseBillDetailDTO[]>([]);
  const [detailInfo, setDetailInfo] = useState<PurchaseReturnBillDetailInfo>();
  const [detailLoading, setDetailLoading] = useState(true);

  const { tabSearch, clear: clearTabSearch } = useTabSearch();
  /**是否保存为草稿 */
  const isSaveDraftRef = useRef<boolean>(false);
  /**单据编号是否重复 */
  const billNoRepeatRef = useRef<string | null>(null);
  const saveFailedReasonModalRef = useRef<SaveFailedReasonModalRef>(null);
  const editableTableRef = useRef<EditableTableRef>(null);

  const openTaxRate = useOpenTaxRate();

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
  const { batchSetRevealWhileEditing } = useCostAuthContext();

  // 监听 dataSource 变化，自动清理被删除行的状态
  useClearDeletedRowReveal(dataSource);

  const [form] = Form.useForm<PurchaseReturnBillDetailInfo>();

  // 判断是否云仓
  const [isCloudWarehouse, setIsCloudWarehouse] = useState(false);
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

  const {
    prevSupplierIdRef,
    modifyPriceAndDiscount,
    modifyPriceAndDiscountByModal,
  } = usePreDiscountPrice({
    originOrderId: 'returnBillNo',
    form,
    openTaxRate,
  });
  const { handleUpdateActualStock } = useCalculationStock();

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

  const { initReceiptNumber } = useCreateBillNo({
    request: basicBillNoGeneratorGen,
    needCreate: !id, //新增时需要自动生成
    businessType: BillBusinessType.采购退货单采购,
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
    calcImportGoodsPrice,
    calcSummaryData,
    formatGoodsListPriceParams,
    calcPriceByFormula,
    reCalculateBomAmountAndTax,
  } = useCalculationPrice({
    parentFieldName,
    billType: BillTypeEnum.采购退货单,
  });

  const { computeTotalAmount, computeArrears } = useWatchFieldsCalc({
    form,
  });

  const { computeMarkGiftStatus } = useMarkGiftStatus({
    parentFieldName,
    billType: BillTypeEnum['采购退货单'],
  });

  const { goodsListValidator } = useGoodsListValidator({
    billType: BillTypeEnum['采购退货单'],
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

  /** 获取详情 */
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
          advancePayment,
          receiveAddressInfoVO,
          billArrears,
          discountTotalAmount,
          ...rest
        } = res.data;
        const goodsList = handleEchoFormatGoodsList(purchaseBillDetailList);

        const receiveAddressInfo = receiveAddressInfoVO
          ? {
              region: receiveAddressInfoVO.cascadeNodeList,
              detailAddress: receiveAddressInfoVO.detailAddress,
            }
          : undefined;
        const values = {
          ...rest,
          advancePayment,
          departmentId: wholeDepartmentId,
          billDateTime: billDateTime ? dayjs(billDateTime) : undefined,
          goodsList,
          receiveAddressInfo,
          billArrears: -Number(billArrears || 0),
          discountTotalAmount: -Number(discountTotalAmount || 0),
          ...formatLabelInValueEchoParams(res.data),
        };
        prevSupplierIdRef.current =
          supplierName && supplierId
            ? { label: supplierName, value: supplierId }
            : undefined;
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
      queryPurchaseBillDetail,
      setGoodsList,
      getWarehouseIsCloud,
    ],
  );

  useEffect(() => {
    id && getPurchaseBillDetail(id);
  }, [getPurchaseBillDetail, id]);

  const handleReplaceGoodsList = useCallback(
    (originList: PurchaseBillDetailDTO[], newList: PurchaseBillDetailDTO[]) => {
      //保证原始列表数据顺序
      const result = originList.map((itemA) => {
        const itemB = newList.find((itemB) => itemB.uid === itemA.uid);
        return itemB ? itemB : itemA;
      });
      setGoodsList(result);
      computeTotalAmount<PurchaseBillGoodsDTO>(result);
      form.validateFieldsAndScrollToFirstError(['paymentAmount']);
    },
    [computeTotalAmount, form, setGoodsList],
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
      row: PurchaseBillDetailDTO,
      list: PurchaseBillDetailDTO[],
      changed: CommonRecord,
    ) => {
      const { isBom, isChild } = row;
      /**其他金额、数量修改 */
      let newList = [];
      if (isBom) {
        newList = calcBomGoodsPrice(row, list, changed);
      } else if (isChild) {
        //组合品-子商品
        newList = calcBomSubGoodsPrice(row, list, changed);
      } else {
        //单品、组合品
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
    (value: boolean, row: PurchaseBillDetailDTO) => {
      const obj = {
        ...initialAmount,
        isGift: value,
      };
      const newRow: PurchaseBillDetailDTO = { ...row, ...obj };
      const newList = computeMarkGiftStatus(value, newRow, dataSource);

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
      row: PurchaseBillDetailDTO,
      list: PurchaseBillDetailDTO[],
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

        /** 其他金额、数量修改 */
        computePriceCommon(newRow, newList, changed);
      }
    },
    [setGoodsList, computePriceCommon, computeMarkGiftStatus, dataSource],
  );

  /** 自动填充供应商默认收货地址 */
  const handleSetSupplierReceiveAddress = useCallback(
    async (supplierId: string) => {
      if (supplierId) {
        const res = await net.fetch(
          basicMerchantMailingInfoGetDefaultReceiveMailingInfo(supplierId),
        );
        if (res.success && res.data) {
          const { cascadeNodeList, detailAddress, contactName, mobile } =
            res.data;
          const receiveAddressInfo = {
            region: cascadeNodeList,
            detailAddress: detailAddress,
          };
          form.setFieldsValue({
            receiveAddressInfo,
            receiveContacts: contactName,
            receiveMobile: mobile,
          });
        }
      }
    },
    [form],
  );

  const goodsSelectCheck = useCallback(
    (list: PurchaseBillDetailDTO[]) => {
      // 校验通过原单添加的商品是否有重复的
      const isExistGoods = list.find((item) => {
        // 过滤原单选择的商品，根据采购单编号和商品编号过滤
        return !!dataSource.find(
          (ele) =>
            ele.returnBillNo &&
            ele.returnBillNo === item.returnBillNo &&
            ele.returnBillDetailId === item.returnBillDetailId, // 采购入库单可能存在多个相同商品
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
      /** 存在原单退货的商品且未清除与供应商的联系 */
      const existReturnBill = dataSource.some(
        (r) => !!r?.returnBillNo || !!r?.returnBillId,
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

  /** 原单退货，如果有组合品，子商品需要拿到分配比例 */
  const addRatioByGoodsFromBill = useCallback((extJson?: string) => {
    const parsedExtJson = parseJSON<{ ratio?: string | number }>(
      extJson,
      'object',
    );

    return parsedExtJson?.ratio ? Number(parsedExtJson?.ratio) : 0;
  }, []);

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

  /**
   * @description: 选择商品：添加商品、原单退货、导入商品
   * @param {OriginalSelectedGoodsDTO} OriginalSelectedGoodsDTO 添加的商品
   * @param {'fromGoods' | 'fromBill'} type 商品来源：添加商品
   * @param {Function} cb 需要执行的回调函数
   * @param {boolean} isOverPrice 是否覆盖原来商品的价格
   * @param {boolean} isImport 是否是导入商品
   */
  const onSelectedGoods = useCallback(
    async (
      list: OriginalSelectedGoodsDTO[],
      options?: {
        isOverPrice?: boolean;
        /** 是否是导入商品 */
        isImportAdd?: boolean;
        /** 是否是原单退货 */
        isFromBill?: boolean;
        /** 是否是商品弹窗添加 */
        isFromGoods?: boolean;
      },
      cb?: () => void,
    ) => {
      const {
        isOverPrice = true,
        isImportAdd = false,
        isFromBill = false,
        isFromGoods = false,
      } = options ?? {};
      // 直接选择商品，如果是组合商品需要拍平处理
      const listParams = (
        isFromGoods ? onFlatList(list) : preprocessSelectedGoods(list)
      ) as PurchaseBillDetailDTO[];

      if (isImportAdd) {
        const hasCostPriceList = listParams?.filter(
          (item) => !isNil(item.costAmount),
        );
        batchSetRevealWhileEditing(hasCostPriceList, 'uid', true);
      }

      const newList = listParams?.map((item, i, arr) => {
        /** 是否赠品 */
        const isGift = Boolean(item.gift);
        const newReturnableNum =
          Number(item.maxReturnableNum || item.returnableNum) || 0;
        /** 子商品数量 */
        let purchaseQty = Number(
          (isFromGoods ? item.goodsNum : newReturnableNum) || 1,
        );

        /**子商品分摊比例 */
        const ratio =
          Number(item.apportionmentRatio) ||
          addRatioByGoodsFromBill(item.extJson);
        /**折扣 */
        const discount = !isNil(item.discount) ? Number(item.discount) : 1;

        //赠品的金额默认全部为0
        const initObj = isGift ? initialAmount : {};
        /**子商品分摊比例、数量 */
        const subItem = {
          ratio: item.isChild ? ratio : undefined, //子商品分摊比例（子商品才有该字段）
          originQuality: item.isChild
            ? (item.originQuality ?? purchaseQty)
            : undefined, //子商品原始数量
        };
        // 箱规
        const boxSpecs = item.cartonDimensions || item.boxSpecs;

        const parent = arr.find(
          (goods) =>
            goods.id === item.parentDetailId || goods.uid === item.parent_uid,
        );

        if (parent?.maxReturnableNum && subItem?.originQuality) {
          purchaseQty = Number(parent.maxReturnableNum) * subItem.originQuality;
        }

        const pricingPrice = (
          'pricingPrice' in item ? item?.pricingPrice : item?.price
        ) as string | undefined;

        /** 商品税率(回显时优先取tax字段, 组合品税率默认0) */
        const newTax =
          isNil(item?.tax || item?.taxRate) || item.isBom
            ? 0
            : Number(item?.tax || item?.taxRate);

        const newItem: PurchaseBillGoodsDTO = {
          uid: item.uid || item.id,
          [parentFieldName]: item[parentFieldName as keyof typeof item], //组合品id，用于子商品和组合品关联（子商品才有该字段）
          goodsId: item.goodsId, //商品id
          skuId: isFromGoods ? item.id : item.skuId, //规格id
          goodsName: item.goodsName, //商品名称
          goodsCode: item.goodsNo || item.goodsCode, //商品编码
          skuName: item.goodsSkuName || item.skuName, //规格名称
          skuCode: item.goodsSkuNo || item.skuCode, //规格编码
          remark: item.remark, //备注
          discount, //折扣
          originDiscount: item.discount, // 折扣(导入时用来判断商品是否已有折扣)
          purchaseQty, //子商品数量
          costAmount: formatPrice({ price: item.costAmount, decimalPlaces: 4 }), // 折前单价
          totalAmount: undefined, // 折前金额
          discountTotalAmount: undefined, // 折后金额
          discountCostAmount: undefined, // 折后单价
          isGift, //是否是赠品
          isBom: item.isBom, //是否组合品
          isChild: parent ? item.isChild : false, //是否组合品-子商品
          expand: item.expand, //子商品-展开/收起状态
          returnBillNo: item.billNo, // 商品关联的采购退货单编号
          returnBillId: item.billId, // 商品关联的采购单id
          returnBillDetailId: isFromBill ? item.id : '', // 商品关联的采购退货单明细id
          supplierId: item.supplierId, // 供应商id
          supplierName: item.supplierName, // 供应商名称
          warehouseId: item.warehouseId, //仓库id
          warehouseName: item.warehouseName, //仓库名称
          isbn: item.isbn, // isbn
          publisherName: item.publisherName, // 出版社
          brandName: item.brandName, // 品牌
          pricingPrice, // 定价
          weight: item.weight,
          totalWeight: !isNil(item.weight)
            ? retainNumberSixDecimal(purchaseQty * item.weight)
            : undefined,
          taxRate: newTax, // 商品税率
          tax: newTax, // 税率
          boxSpecs, //箱规
          boxNum: computeBoxNum(purchaseQty, boxSpecs), //箱数
          partNum: computePartNum(purchaseQty, boxSpecs), //散件数
          ...initObj,
          ...(parent ? subItem : {}),
          ...(isFromBill
            ? {
                // 原单退货商品需回显已保存的折后不含税单价、金额、税额
                taxDiscountCostAmount: item?.taxDiscountCostAmount,
                taxDiscountTotalAmount: retainNumberTwoDecimal(
                  Number(item?.taxDiscountCostAmount ?? 0) * purchaseQty,
                ),
                taxAmount: item?.taxAmount,
              }
            : {}),
        };

        if (isFromBill) {
          /**
           * 原单退货金额计算：
           * 不再使用"总额减已退"的方式（item.totalAmount - returnNum * costAmount），
           * 因为现在支持单个子品推送，当子品未退数量为0但只有一个数量时，
           * 如果用总额减已退的方式，会导致金额计算错误（例如：20 - 0 * 10 = 20，但实际应该是 10 * 1 = 10）。
           * 改为直接用当前可退数量（purchaseQty）乘以单价来计算，确保金额准确。
           */
          newItem.totalAmount = retainNumberFourDecimal(
            (item.costAmount || 0) * purchaseQty,
          );
          newItem.discountCostAmount = item.discountCostAmount;
          if (!isNil(item.discount)) {
            newItem.discountTotalAmount = retainNumberFourDecimal(
              newItem.totalAmount * item.discount,
            );
          }
        }

        return newItem;
      });

      // 根据子商品重新计算组合品的折后不含税金额，并统一计算所有商品的税额
      if (isFromBill) {
        reCalculateBomAmountAndTax(newList);
      }

      // 校验添加商品后判断单据是否会超过最大限制
      if (!checkAfterSelected(newList?.length)) {
        return;
      }

      if (!goodsSelectCheck(newList)) {
        return;
      }

      const priceAndDiscountList =
        prevSupplierIdRef.current?.value && !isFromBill
          ? await modifyPriceAndDiscount(
              prevSupplierIdRef.current,
              newList,
              list,
              isOverPrice,
              isFromGoods,
            )
          : newList;

      const calcImportGoodsPriceList =
        prevSupplierIdRef.current?.value && !isFromBill
          ? calcImportGoodsPrice(priceAndDiscountList)
          : priceAndDiscountList;

      const result = priceAndDiscountList.map((itemA) => {
        const itemB = calcImportGoodsPriceList?.find(
          (itemB) => itemB.uid === itemA.uid,
        );
        return itemB ? itemB : itemA;
      });

      const newGoodsList = [...dataSource, ...result];
      const {
        supplierName = '',
        supplierId,
        warehouseName,
        warehouseId,
      } = newList[0] || {};

      computeTotalAmount(newGoodsList);
      const { warehouseId: formWarehouse } = form.getFieldsValue();
      // 不是导入的商品，商品来源于添加商品和原单，需要根据选择的仓库或者原单的仓库来更新实际库存
      if (!isImportAdd) {
        const newDataSource = await handleUpdateActualStock(
          newGoodsList,
          'skuId',
          warehouseId || formWarehouse?.value,
        );
        setGoodsList(newDataSource);
      }
      if (warehouseId) {
        void getWarehouseIsCloud(warehouseId);
      }

      form.setFieldsValue({
        ...(supplierId
          ? {
              supplierId: {
                label: supplierName,
                value: supplierId,
              },
            }
          : {}),
        // 如果表单没有选择仓库则用选择的采购入库单的仓库
        warehouseId: formWarehouse
          ? formWarehouse
          : { label: warehouseName, value: warehouseId },
      });

      if (supplierId) {
        prevSupplierIdRef.current = { label: supplierName, value: supplierId };
        void handleSetSupplierReceiveAddress(supplierId);
      }

      void form.validateFieldsAndScrollToFirstError(['paymentAmount']);

      if (isImportAdd) {
        // 如果是导入的商品，需要根据当前选择的仓库来更新实际库存
        const newDataSource = await handleUpdateActualStock(
          result,
          'skuId',
          formWarehouse?.value,
        );
        return newDataSource;
      }

      // 关闭弹窗
      cb?.();
    },
    [
      onFlatList,
      checkAfterSelected,
      goodsSelectCheck,
      prevSupplierIdRef,
      modifyPriceAndDiscount,
      calcImportGoodsPrice,
      dataSource,
      computeTotalAmount,
      form,
      batchSetRevealWhileEditing,
      addRatioByGoodsFromBill,
      parentFieldName,
      computeBoxNum,
      computePartNum,
      reCalculateBomAmountAndTax,
      handleUpdateActualStock,
      setGoodsList,
      getWarehouseIsCloud,
      handleSetSupplierReceiveAddress,
    ],
  );

  /** 选择商品弹窗添加商品 */
  const onAddGoodsFromGoodsModal = useCallback(
    (list: OriginalSelectedGoodsDTO[]) => {
      void onSelectedGoods(list, { isFromGoods: true });
    },
    [onSelectedGoods],
  );

  /**导入商品 */
  const getImportGoodsList = useCallback(
    async (list: BasicGoodsPageSkuDTO[]) => {
      const selectedList = await onSelectedGoods(list, {
        isOverPrice: false,
        isImportAdd: true,
        isFromGoods: true,
      });
      if (selectedList?.length) {
        /**导入同时支持修改数量、折前单价、折扣，所以用数量字段进行重算 */
        const newList = calcImportGoodsPrice(selectedList);
        //这里不用调用computeTotalAmount，因为onSelectedGoods里面已经计算了
        setGoodsList([...dataSource, ...newList]);
      }
    },
    [calcImportGoodsPrice, dataSource, onSelectedGoods, setGoodsList],
  );

  const handleDelete = useCallback(
    (row: PurchaseBillDetailDTO) => {
      const { uid } = row;
      //删除套餐时需同时删除套餐中子商品
      const newList = dataSource?.filter((item) => {
        return (
          uid !== item?.uid &&
          uid !== item?.[parentFieldName as keyof typeof item]
        );
      });
      setGoodsList(newList);
      computeTotalAmount(newList);
      form.validateFieldsAndScrollToFirstError(['paymentAmount']);
    },
    [computeTotalAmount, dataSource, form, parentFieldName, setGoodsList],
  );

  /**保存 */
  const handleFinish = useCallback(
    async (params: Partial<AddPurchaseBillParams>) => {
      const api = id ? editPurchaseBill : addPurchaseBill;
      const res = await api(params);
      if (res.success) {
        msgSuccess(`${id ? '编辑' : '新增'}成功`);
        const receiptId = id || res.data;
        if (receiptId) {
          closeAndRefreshPrevTab();
          openTab(routerMap.procurementReturnDetail.route, {
            search: { id: receiptId, ignoreAuth: true },
          });
        }
      }
    },
    [addPurchaseBill, closeAndRefreshPrevTab, editPurchaseBill, id, openTab],
  );

  /**前置条件校验都通过后再去校验单据编号*/
  const handleCheckBillNoRepeat = useCallback(
    async (values: AddPurchaseBillParams) => {
      /**单据编号 */
      const { billNo } = form.getFieldsValue();
      if (billNo) {
        const params = {
          id,
          businessType: BillBusinessType.采购退货单采购,
          billNo,
        };
        const res = await checkBillNoRepeated(params);
        if (res.success && res.data) {
          const { continues, continuesResultList } = res.data;
          if (continues && !continuesResultList?.length) {
            //校验通过直接保存
            if (isCloudWarehouse) {
              // 云仓仓库单据需要提示
              Modal.confirm({
                title: '提示',
                content: '该仓库为云仓仓库，单据将推送云仓',
                okText: '推送云仓',
                onOk: () => {
                  handleFinish(values);
                },
              });
            } else {
              handleFinish(values);
            }
          } else {
            //展示校验不通过信息
            if (saveFailedReasonModalRef?.current) {
              saveFailedReasonModalRef?.current?.showModal(res.data);
            }
          }
        }
      }
    },
    [checkBillNoRepeated, form, handleFinish, id, isCloudWarehouse],
  );

  /**新增编辑保存前校验 */
  const handleCheck = useCallback(
    async (params: AddPurchaseBillParams) => {
      const res = await saveBeforeCheck(params);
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

  const handleFormatValues = useCallback(
    async (isDraft: boolean) => {
      const values = isDraft
        ? form.getFieldsValue()
        : await form.validateFields();
      if (values) {
        const {
          departmentId,
          billDateTime,
          goodsList = [],
          receiveAddressInfo,
          ...rest
        } = values;
        const purchaseBillDetailList: PurchaseBillDetailDTO[] =
          formatGoodsListPriceParams(onRestoreList(goodsList));

        // 格式化收货信息格式
        const addressFields = ['province', 'city', 'area', 'town'];
        const formattedRegion =
          receiveAddressInfo?.region?.reduce(
            (acc: Record<string, string | number>, item, index) => {
              acc[`${addressFields[index]}Id`] = item?.value;
              acc[`${addressFields[index]}Name`] = item?.label;
              return acc;
            },
            {},
          ) ?? {};
        const formattedReceiveAddressInfo = {
          ...formattedRegion,
          ...(receiveAddressInfo?.detailAddress
            ? { detailAddress: receiveAddressInfo?.detailAddress }
            : {}),
        };

        /**部门子级id */
        const departmentIdValue = departmentId?.length
          ? departmentId[departmentId?.length - 1]
          : undefined;
        const params: AddPurchaseBillParams = {
          ...rest,
          businessType: BillBusinessType.采购退货单采购,
          id,
          billStatus: isDraft
            ? CommonBillStatusType['草稿']
            : CommonBillStatusType['已确认'],
          departmentId: departmentIdValue,
          billDateTime: billDateTime
            ? formatDateAndTime(billDateTime)
            : undefined,
          purchaseBillDetailList,
          receiveAddressInfo: isEmpty(formattedReceiveAddressInfo)
            ? undefined
            : JSON.stringify(formattedReceiveAddressInfo),
          ...formatLabelInValueSaveParams(values),
        };
        // 编辑状态奇门单据，单据状态不变
        if (isQimenOrder && isEdit) {
          params.billStatus = detailInfo?.billStatus;
        }
        return params;
      }
    },
    [
      form,
      formatGoodsListPriceParams,
      onRestoreList,
      id,
      isQimenOrder,
      isEdit,
      detailInfo?.billStatus,
    ],
  );

  /**保存 */
  const handleSave = useCallback(
    async (isDraft = false) => {
      isSaveDraftRef.current = isDraft;
      const values = await handleFormatValues(isDraft);
      if (values) {
        if (isDraft) {
          void handleFinish(values);
        } else {
          void handleCheck(values);
        }
      }
    },
    [handleCheck, handleFinish, handleFormatValues],
  );

  /**继续保存 */
  const handleSaveContinue = useCallback(
    async (list?: NewResultGoodsDTO[]) => {
      isSaveDraftRef.current = false;
      // list 成本核算数据array
      const values = await handleFormatValues(false);
      if (!values) {
        return;
      }

      if (list?.length && dataSource?.length && values) {
        const newDataSource = cloneDeep(dataSource);
        // 将填入的固定成本设置进商品明细里面
        list.forEach((item) => {
          // 行号转换成索引
          const rowIndex = +item.rowNo - 1;
          newDataSource[rowIndex].handWriteCostPrice = item.handWriteCostPrice;
        });
        setGoodsList(newDataSource);
        values.purchaseBillDetailList = onRestoreList(newDataSource);
      }

      void handleCheckBillNoRepeat(values);
    },
    [
      dataSource,
      handleCheckBillNoRepeat,
      handleFormatValues,
      onRestoreList,
      setGoodsList,
    ],
  );

  /** 保存校验不通过-生成新的单据编号 */
  const onCreateReceiptNo = useCallback(async () => {
    await initReceiptNumber(BillBusinessType.采购退货单采购);
  }, [initReceiptNumber]);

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

  // 处理商品列表并计算价格的函数
  const processGoodsList = useCallback(
    async (
      obj: { label: string; value: string },
      updatedGoodsList: PurchaseBillDetailDTO[],
    ) => {
      // const cancelGiftList = updatedGoodsList.map((v) => {
      //   return { ...v, isGift: false };
      // });
      const res = await modifyPriceAndDiscountByModal(obj, updatedGoodsList);
      if (res.length) {
        const calculatedGoodsList = calcImportGoodsPrice(res);
        handleReplaceGoodsList(res, calculatedGoodsList);

        batchSetRevealWhileEditing(res, 'uid', false);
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
    (obj: { label: string; value: string } | undefined) => {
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

      if (goodsList.some((item) => !!item.returnBillNo)) {
        // 让用户确认，是否取消关联采购入库单
        Modal.confirm({
          title: '提示',
          content: '修改供应商将清除与原单的关联，是否继续？',
          onOk: () => {
            // 确认修改，清除原单关联入库单数据及原单供应商数据
            const data = goodsList.map((item) => ({
              ...item,
              returnBillId: '',
              returnBillNo: '',
              returnBillDetailId: '',
              supplierId: '',
              supplierName: '',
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
      } else {
        void processGoodsList(obj, goodsList);
      }
    },
    [form, prevSupplierIdRef, processGoodsList, setGoodsList],
  );

  /**表单值变化 */
  const onValuesChange = useCallback(
    (values: any) => {
      //单据编号改变
      if ('billNo' in values) {
        billNoRepeatRef.current = null;
      }

      //供应商改变
      if ('supplierId' in values) {
        handleConfirmSupplierChange(values['supplierId']); //这里需要label和value
        handleSetSupplierReceiveAddress(values['supplierId']?.value);
      }

      // 收款金额改变
      if ('paymentAmount' in values) {
        computeArrears();
        form.validateFields(['paymentAccount', 'advancePayment']);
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
      batchUpdateActualStock,
      computeArrears,
      form,
      handleConfirmSupplierChange,
      handleSetSupplierReceiveAddress,
      onPaymentAccountChange,
      onSalesManChange,
    ],
  );

  const handleCancel = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  const handleAdd = useCallback(() => {
    closeAndRefreshPrevTab();
    openTab(routerMap.procurementReturnAdd.route);
  }, [closeAndRefreshPrevTab, openTab]);

  /**保存、保存草稿按钮loading */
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

  //采购单携参选单
  useLayoutEffect(() => {
    if (tabSearch) {
      setDetailLoading(true);
      const { selectGoods } = tabSearch;
      void onSelectedGoods(selectGoods, {
        isFromBill: true,
      });
      setDetailLoading(false);
      clearTabSearch();
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabSearch]);

  return {
    ...props,
    isDetail,
    isEdit,
    isQimenOrder,
    billNoRepeatRef,
    saveFailedReasonModalRef,
    editableTableRef,
    form,
    dataSource,
    expandColumn,
    detailInfo,
    detailLoading,
    departmentOptions,
    saveLoading,
    saveDraftLoading,
    isCloudWarehouse,
    rules,
    openTaxRate,
    onRowDataChange,
    onSelectedGoods,
    onAddGoodsFromGoodsModal,
    handleBatchModify,
    handleDelete,
    handleSave,
    handleSaveContinue,
    handleCancel,
    handleMarkGift,
    goodsListValidator,
    onCreateReceiptNo,
    onEditReceiptNo,
    onValuesChange,
    handleAdd,
    checkBeforeClick,
    checkAfterSelected,
    getImportGoodsList,
    calcSummaryData,
    goPriorityOfPriceValue,
    getPriceByFormula,
    batchUpdateActualStock,
    setIsCloudWarehouse,
  };
};
