import { useCallback, useEffect, useRef, useState } from 'react';
import { Form, msgSuccess, type EditableTableRef } from '@slt/base-ui';
import {
  formatDateAndTime,
  retainNumberTwoDecimal,
  type CommonRecord,
} from '@slt/base-utils';
import { useDepartments, useEditableTableValidatorRules } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicBillNoGeneratorGen,
  inventoryInfoQuerySkuCostAmount,
  lossSpillBillCheckCreateOrUpdate,
  lossSpillBillCreateUpdate,
  lossSpillBillDetail,
  stockLossSpillBillBillNoRepeated,
  type BasicGoodsPageSkuDTO,
  type LossSpillBillCreateUpdateParams,
} from '@slt/services';
import { BillBusinessType, BillTypeEnum } from '@slt/utils';
import type { SaveFailedReasonModalRef } from '@/components/biz/receipt/saveFailedReasonModal/types';
import {
  useCheckGoodsMaxNum,
  useCreateBillNo,
  useQueryDepartmentBySalesManId,
  useTableExpandSubList,
} from '@/hooks/bizHooks';
import {
  CostAmountSetType,
  type InventoryCheckInfoProps,
  type InventoryReportOverflowFormValues,
  type LossSpillBillDetailListDTO,
} from '../../type';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useActions } from '@/store/system';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import type { NewResultGoodsDTO } from '@/components/biz/receipt/types';
import {
  formatLabelInValueEchoParams,
  formatLabelInValueSaveParams,
} from '@/utils/bill';
import { maxBillDetailRows } from '@/constants/bill';
import {
  useCostAuthContext,
  useClearDeletedRowReveal,
} from '@/components/context/CostAuthContextProvider';

const calculateTotalAmount = (stock?: number, costAmount?: number | null) => {
  if (!isNil(stock) && !isNil(costAmount)) {
    return retainNumberTwoDecimal(stock * costAmount);
  }
};

export const useInventoryReportOverflowInfo = (
  props: InventoryCheckInfoProps,
) => {
  const { id, type } = props;
  /**商品明细数据 */
  const [dataSource, setDataSource] = useState<LossSpillBillDetailListDTO[]>(
    [],
  );
  const [detailInfo, setDetailInfo] =
    useState<Partial<LossSpillBillCreateUpdateParams>>();
  const [detailLoading, setDetailLoading] = useState(true);

  const saveFailedReasonModalRef = useRef<SaveFailedReasonModalRef>(null);
  const billNoRepeatRef = useRef<string | null>(null);
  const editableTableRef = useRef<EditableTableRef>(null);
  const [form] = Form.useForm<InventoryReportOverflowFormValues>();

  const { batchSetRevealWhileEditing } = useCostAuthContext();

  // 监听 dataSource 变化，自动清理被删除行的状态
  useClearDeletedRowReveal(dataSource);

  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();
  const { openTab } = useOpenTab();
  const { initReceiptNumber } = useCreateBillNo({
    request: basicBillNoGeneratorGen,
    needCreate: !id, //新增时需要自动生成
    businessType: BillBusinessType.报溢单报溢,
    form,
    billNoFormItemName: 'billNo',
  });

  /** 仅预览 */
  const isDetail = type === 'detail';

  /**新增/编辑保存前校验 */
  const { mutate: saveBeforeCheck } = useMutation(
    lossSpillBillCheckCreateOrUpdate,
  );
  const { mutate: checkBillNoRepeated } = useMutation(
    stockLossSpillBillBillNoRepeated,
  );

  const { mutate: queryInventoryLossSpillBillDetail } =
    useMutation(lossSpillBillDetail);
  const { mutate: addPurchaseBill } = useMutation(lossSpillBillCreateUpdate);
  const { mutate: getInventoryInfoQuerySkuCostAmount } = useMutation(
    inventoryInfoQuerySkuCostAmount,
  );

  /**部门信息 */
  const { departmentOptions } = useDepartments();

  /**业务员改变后查询对应部门信息 */
  const { onSalesManChange } = useQueryDepartmentBySalesManId({ form });

  const { parentFieldName, tableRowClassName, onFlatList, onRestoreList } =
    useTableExpandSubList<LossSpillBillDetailListDTO>({
      rowKey: 'uid',
      dataSource,
      setDataSource,
    });

  const { checkBeforeClick, checkAfterSelected } = useCheckGoodsMaxNum({
    selectedNum: dataSource?.length,
    maxNum: maxBillDetailRows,
  });

  const { rules } = useEditableTableValidatorRules({
    emptyMsg: '请至少添加一个商品',
    editableTableRef,
  });

  /**赋值表单和state */
  const setGoodsList = useCallback(
    (list: LossSpillBillDetailListDTO[]) => {
      form.setFieldsValue({
        goodsList: list,
      });
      setDataSource(list);
    },
    [form],
  );

  /**保存校验不通过-生成新的单据编号 */
  const onCreateReceiptNo = useCallback(async () => {
    await initReceiptNumber(BillBusinessType.报溢单报溢);
  }, [initReceiptNumber]);

  /**报溢单详情 */
  const getInventoryCheckQueryDetail = useCallback(
    async (id: string) => {
      const res = await queryInventoryLossSpillBillDetail({ id });
      if (res.success && res.data) {
        const {
          lossSpillBillDetailVOList = [],
          billDateTime,
          billNo,
          billStatus,
          remark,
          wholeDepartmentId,
          ...rest
        } = res.data;
        const goodsList = onFlatList(
          lossSpillBillDetailVOList,
        ) as LossSpillBillDetailListDTO[];
        const values: CommonRecord = {
          ...rest,
          billNo,
          billStatus,
          remark,
          departmentId: wholeDepartmentId,
          billDateTime: billDateTime ? dayjs(billDateTime) : undefined,
          goodsList: lossSpillBillDetailVOList,
          ...formatLabelInValueEchoParams(res.data),
        };

        setGoodsList(setIsInitGoodsList(goodsList, true));
        setDetailInfo(values);
      }

      setDetailLoading(false);
    },
    [queryInventoryLossSpillBillDetail, onFlatList, setGoodsList],
  );

  const setIsInitGoodsList = (
    data: LossSpillBillDetailListDTO[],
    isInitGood: boolean,
  ) => {
    return data.map((v) => ({
      ...v,
      isInitGood,
    }));
  };

  useEffect(() => {
    id && getInventoryCheckQueryDetail(id);
  }, [id]);

  /** 根据数量和成本单价重新计算成本金额 */
  const handleCalcDataSource = useCallback(
    (list: LossSpillBillDetailListDTO[]) => {
      const newList = list.map((r) => {
        const { stock, costAmount, totalAmount } = r;

        let newTotalAmount = totalAmount;
        if (!isNil(stock) && !isNil(costAmount)) {
          newTotalAmount = calculateTotalAmount(
            Number(stock),
            Number(costAmount),
          );
        }
        return {
          ...r,
          totalAmount: newTotalAmount,
        };
      });

      setGoodsList(newList);
    },
    [setGoodsList],
  );

  /**改变行数据 */
  const onRowDataChange = useCallback(
    (
      row?: LossSpillBillDetailListDTO,
      list?: LossSpillBillDetailListDTO[],
      changed?: CommonRecord,
    ) => {
      // 检查 list 是否为有效数组，row 和 changed 是否有效
      if (!row || !Array.isArray(list) || !changed) {
        return;
      }

      if ('costAmount' in changed) {
        const { costAmount } = changed;
        if (isNil(costAmount)) {
          row.costAmountSetType = CostAmountSetType['自动设置'];
          row.totalAmount = null;
        } else {
          row.costAmountSetType = CostAmountSetType['手动设置'];
        }
      }

      const newList = list.map((r) => {
        if (r.uid === row.uid) {
          if ('costAmount' in changed) {
            const { costAmount } = changed;
            if (isNil(costAmount)) {
              row.costAmountSetType = CostAmountSetType['自动设置'];
              row.totalAmount = null;
            } else {
              row.costAmountSetType = CostAmountSetType['手动设置'];
            }
          }

          return row;
        } else {
          return r;
        }
      });

      if ('remark' in changed) {
        // 修改备注无需重新计算成本金额
        setGoodsList(newList);
      } else {
        handleCalcDataSource(newList);
      }
    },
    [setGoodsList, handleCalcDataSource],
  );

  /**
   * @description: 把所有的陈本单价和成本金额设置为null
   * @return {*}
   */
  const setGoodsListCostAmountTotalAmountNull = useCallback(
    (list: LossSpillBillDetailListDTO[], isAddGoods: boolean) => {
      const goodsDataInfo = dataSource.map((item) => {
        return {
          ...item,
          costAmount: null,
          totalAmount: null,
        };
      });

      if (isAddGoods) {
        setGoodsList([...goodsDataInfo, ...list]);
      } else {
        setGoodsList(goodsDataInfo);
      }
    },
    [dataSource, setGoodsList],
  );

  /**
   * @description: 给选择商品查询改仓库下的成本单价，并且计算成本金额（数量*单价）
   * 1、获取选择的商品信息（skuIdList）
   * 2、获取单据时间和仓库ID、根据skuIdList查询成本单价
   * 3、查询到的数据建立Map集合、查找并且修改数据
   * @param {LossSpillBillDetailListDTO[]} dataSource 选择的商品
   * @param {boolean} isAddGoods 是否是添加商品
   * @return {LossSpillBillDetailListDTO[]} goodsDataInfo
   */
  const setGoodsListCostAmountTotalAmountNumber = useCallback(
    async (obj: {
      list: LossSpillBillDetailListDTO[];
      /**是否是添加商品 */
      isAddGoods: boolean;
      /**是否是导入商品，导入时未填写成本单价字段时，默认取对应仓库的成本单价 */
      isImport?: boolean;
    }) => {
      const { list, isAddGoods, isImport = false } = obj;
      if (list.length) {
        const skuIdList = list
          .map((v) => v.goodsSkuId)
          .filter(Boolean) as string[];
        const { billDateTime, warehouseId: warehouse } = form.getFieldsValue();
        const warehouseId = warehouse?.value;

        //单据时间和仓库必选
        if (isNil(billDateTime) || isNil(warehouseId)) {
          setGoodsListCostAmountTotalAmountNull(list, isAddGoods);
          return;
        }

        const params = {
          skuIdList,
          warehouseId,
          billDateTime: formatDateAndTime(billDateTime),
        };
        const res = await getInventoryInfoQuerySkuCostAmount(params);
        if (res?.success && res.data) {
          const costAmountList = res.data;
          // 建立map
          const costAmountMap = new Map(
            costAmountList.map((item) => [item.skuId, item.costAmount]),
          );

          const goodsDataInfo = list.map((item) => {
            /**导入时未填写成本单价字段时，默认取对应仓库的成本单价 */
            const costAmount =
              !isImport || (isImport && isNil(item.costAmount))
                ? (costAmountMap.get(item.goodsSkuId) ?? null)
                : item.costAmount;
            const stock = item.stock ?? null;

            let totalAmount = null;
            if (!isNil(costAmount) && !isNil(stock)) {
              totalAmount = calculateTotalAmount(
                Number(stock),
                Number(costAmount),
              );
            }

            if (type === 'edit' && item?.isInitGood) {
              return item;
            }
            return {
              ...item,
              costAmount,
              totalAmount,
            } as LossSpillBillDetailListDTO;
          });

          const finalGoodsData = isAddGoods
            ? [...dataSource, ...goodsDataInfo]
            : goodsDataInfo;
          setGoodsList(finalGoodsData);

          if (!isImport) {
            // 导入的情况，onSelectedGoods方法中已经处理了，这里就不处理了
            // 非导入情况才处理
            // 接口带入的成本单价，不允许查看
            batchSetRevealWhileEditing(finalGoodsData, 'uid', false);
          }
        }
      }
    },
    [
      form,
      getInventoryInfoQuerySkuCostAmount,
      setGoodsListCostAmountTotalAmountNull,
      dataSource,
      setGoodsList,
      batchSetRevealWhileEditing,
      type,
    ],
  );

  /**
   * @description: 过滤重复商品(根据商品的规格编码+商品编码)
   * @param {BasicGoodsPageSkuDTO[]} list 选择的商品
   * @param {LossSpillBillDetailListDTO[]} dataSource 已选商品
   * @return {BasicGoodsPageSkuDTO[]} 过滤后的商品列表
   */
  const filterListBySkuId = useCallback(
    (
      list: BasicGoodsPageSkuDTO[],
      dataSource: LossSpillBillDetailListDTO[],
    ) => {
      const existingKeys = new Set(
        dataSource.map(
          (item) => (item.goodsSpuId || '') + (item.goodsSkuId || ''),
        ),
      );

      const filterListBySkuId = list.filter((v) => {
        if (v?.goodsId && v?.goodsSkuNo) {
          const key = v.goodsId + v.id;
          return !existingKeys.has(key);
        }
        return false;
      });

      const filterListBySkuIdIncludeDataSource = list.filter((v) => {
        if (v?.goodsId && v?.goodsSkuNo) {
          const key = v.goodsId + v.id;
          return existingKeys.has(key);
        }
        return false;
      });

      if (filterListBySkuIdIncludeDataSource.length) {
        msgSuccess('已过滤重复商品');
      }

      return filterListBySkuId.length ? filterListBySkuId : [];
    },
    [],
  );

  /**自选商品选择商品 */
  const onSelectedGoods = useCallback(
    async (list: BasicGoodsPageSkuDTO[], isImport = false) => {
      //选过的商品需要过滤
      const filterListBySku = filterListBySkuId(list, dataSource);
      if (filterListBySku.length === 0) {
        return;
      }

      const flatList = onFlatList(
        filterListBySku,
      ) as LossSpillBillDetailListDTO[];

      if (isImport) {
        // 导入进来的如果填了成本单价，要正常显示
        const hasCostPriceList = flatList?.filter(
          (item) => !isNil(item.costAmount),
        );
        batchSetRevealWhileEditing(hasCostPriceList, 'uid', true);
      }

      const newList: LossSpillBillDetailListDTO[] = flatList?.map((item) => {
        return {
          uid: item.uid,
          goodsSpuId: item.goodsId, //商品id
          goodsSkuId: item.id, //规格id
          goodsName: item.goodsName, //商品名称
          goodsCode: item.goodsNo, //商品编码
          skuName: item.goodsSkuName, //规格名称
          skuCode: item.goodsSkuNo, //规格编码
          stock: item?.goodsNum, //数量
          costAmount: item?.costAmount, //成本单价
          remark: item?.remark, //备注
          pricingPrice: item.pricingPrice || item.price, // 定价
          isbn: item.isbn, // isbn
          publisherName: item.publisherName, // 出版社
          brandName: item.brandName, // 品牌
          totalAmount: calculateTotalAmount(item?.goodsNum, item?.costAmount), //成本金额
          costAmountSetType: CostAmountSetType['自动设置'],
        };
      });

      /**校验添加商品后判断单据是否会超过最大限制  */
      if (checkAfterSelected(newList?.length)) {
        await setGoodsListCostAmountTotalAmountNumber({
          list: setIsInitGoodsList(newList, false),
          isAddGoods: true,
          isImport,
        });
      }
    },
    [
      filterListBySkuId,
      dataSource,
      onFlatList,
      checkAfterSelected,
      batchSetRevealWhileEditing,
      setGoodsListCostAmountTotalAmountNumber,
    ],
  );

  /**导入商品 */
  const getImportGoodsList = useCallback(
    (list: BasicGoodsPageSkuDTO[]) => {
      if (list?.length) {
        onSelectedGoods(list, true);
      }
    },
    [onSelectedGoods],
  );

  /**监听form表单值变化 */
  const onValuesChange = useCallback(
    async (values: InventoryReportOverflowFormValues) => {
      //单据编号改变
      if ('billNo' in values) {
        billNoRepeatRef.current = null;
      }
      //单据日期变化
      if ('billDateTime' in values) {
        const { billDateTime } = values;
        if (isNil(billDateTime)) {
          return;
        }

        await setGoodsListCostAmountTotalAmountNumber({
          list: dataSource,
          isAddGoods: false,
        });
      }
      //仓库变化
      if ('warehouseId' in values) {
        if (values['warehouseId']?.value) {
          await setGoodsListCostAmountTotalAmountNumber({
            list: dataSource,
            isAddGoods: false,
          });
        }
      }

      /**业务员改变查询所属部门信息 */
      onSalesManChange(values);
    },
    [dataSource, onSalesManChange, setGoodsListCostAmountTotalAmountNumber],
  );

  /**删除商品 */
  const handleDelete = useCallback(
    (row: LossSpillBillDetailListDTO) => {
      const { uid } = row;
      const newList = dataSource?.filter((item) => item.uid !== uid);

      setGoodsList(newList);
    },
    [dataSource, setGoodsList],
  );

  /**批量修改数量 */
  const handleBatchModify = useCallback(
    (name: string, value?: number) => {
      if (name === 'costAmount') {
        // 批量修改成本单价时，设置共享状态为true，可以查看
        batchSetRevealWhileEditing(dataSource, 'uid', true);
      }

      const updateDataSource = dataSource.map((v) => ({
        ...v,
        [name]: value,
        costAmountSetType: CostAmountSetType['手动设置'],
      }));

      handleCalcDataSource(updateDataSource);
    },
    [batchSetRevealWhileEditing, dataSource, handleCalcDataSource],
  );

  const handleValidateForm = useCallback(async () => {
    try {
      const isPass = await editableTableRef.current?.validateFields();
      return form
        .validateFields()
        .then(() => !!isPass)
        .catch(() => false);
    } catch (error) {
      console.error('Form validation failed', error);
      return false;
    }
  }, [form]);

  /** 校验表单 */
  const handleFormatValues = useCallback(
    (isDraft: boolean) => {
      try {
        // 获取表单的值
        const values = form.getFieldsValue(
          true,
        ) as InventoryReportOverflowFormValues;
        if (values) {
          const {
            departmentId,
            billDateTime,
            goodsList = [],
            ...rest
          } = values;
          const lossSpillBillDetailList = onRestoreList(goodsList, 'rowId');

          const departmentIdValue = departmentId?.length
            ? departmentId[departmentId?.length - 1]
            : undefined;
          const params = {
            ...rest,
            lossSpillBillDetailList,
            billStatus: isDraft ? 1 : 2, // 草稿箱=1，直接保存=2
            businessType: BillBusinessType.报溢单报溢,
            billType: BillTypeEnum.报溢单,
            departmentId: departmentIdValue,
            billDateTime: billDateTime
              ? formatDateAndTime(billDateTime)
              : undefined,
            ...formatLabelInValueSaveParams(values),
          };

          return params;
        }
      } catch (error) {
        console.error('Form validation failed', error);
        return null;
      }
    },
    [form, onRestoreList],
  );

  /**单据取消 */
  const handleReceiptCancel = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  /**保存 */
  const handleFinish = useCallback(
    async (params: any) => {
      const api = addPurchaseBill;
      //有id，说明处于编辑，参数需要传id更新
      if (!isNil(id)) {
        params.id = id;
      }

      const res = await api(params);
      if (res.success) {
        msgSuccess(`${id ? '编辑' : '新增'}成功`);
        const receiptId = id || res.data;
        if (receiptId) {
          closeAndRefreshPrevTab();
          openTab(routerMap.inventoryReportOverFlowDetail.route, {
            search: { id: receiptId, ignoreAuth: true },
          });
        }
      }
    },
    [addPurchaseBill, closeAndRefreshPrevTab, id, openTab],
  );

  /**前置条件校验都通过后再去校验单据编号*/
  const handleCheckBillNoRepeat = useCallback(
    async (values: any) => {
      /**业务类型 */
      const businessType = BillBusinessType.报溢单报溢;
      /**单据编号 */
      const { billNo } = form.getFieldsValue();
      if (businessType && billNo) {
        const params = {
          id,
          businessType,
          billNo,
          billType: BillTypeEnum.报溢单,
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

  const handleCheck = useCallback(
    async (params: any) => {
      //有id，说明处于编辑，参数需要传id更新
      if (!isNil(id)) {
        params.id = id;
      }

      const res = await saveBeforeCheck({ ...params });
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
    [id, handleCheckBillNoRepeat, saveBeforeCheck],
  );

  /**单据保存 */
  const handleReceiptSave = useCallback(
    async (isDraft = false) => {
      const isPass = isDraft ? true : await handleValidateForm();
      if (isPass) {
        // setTimeout保证拿到的可编辑表格里的数据是最新的
        setTimeout(() => {
          const values = handleFormatValues(isDraft);
          if (values) {
            if (isDraft) {
              // 直接保存为草稿状态
              handleFinish(values);
            } else {
              //保存前的逻辑处理
              handleCheck(values);
            }
          }
        }, 200);
      }
    },
    [handleValidateForm, handleFormatValues, handleFinish, handleCheck],
  );

  /**
   * @description: 继续保存
   * 1、获取表单数据，提取商品明细数据列表lossSpillBillDetailList
   * 2、手动设置的成本单价，再填写固定成本价时需要过滤
   * 3、根据修改的参数继续校验或者保存数据
   * @param {NewResultGoodsDTO} list 后端接口返回保存失败的数据
   * @return {*}
   */
  const handleSaveContinue = useCallback(
    // TODO: caomu - ??? NewResultGoodsDTO & { costAmountSetType: CostAmountSetType }
    async (list?: NewResultGoodsDTO[]) => {
      const isPass = await handleValidateForm();
      if (isPass) {
        const values = handleFormatValues(false);
        if (list?.length && values?.lossSpillBillDetailList) {
          // 将填入的固定成本设置进商品明细里面
          list?.forEach((item) => {
            // 行号转换成索引
            const rowIndex = +item.rowNo - 1;
            const handWriteCostPrice = item.handWriteCostPrice;

            if (
              values.lossSpillBillDetailList[rowIndex]?.costAmountSetType ===
              CostAmountSetType['自动设置']
            ) {
              if (!isNil(handWriteCostPrice)) {
                values.lossSpillBillDetailList[rowIndex].costAmount =
                  handWriteCostPrice;
                values.lossSpillBillDetailList[rowIndex].totalAmount = (
                  handWriteCostPrice *
                  (values.lossSpillBillDetailList[rowIndex].stock || 0)
                ).toFixed(2);
                values.lossSpillBillDetailList[rowIndex].costAmountSetType =
                  CostAmountSetType['手动设置'];
              }
            }
          });
          setGoodsList(values.lossSpillBillDetailList);
        }

        handleCheckBillNoRepeat(values);
      }
    },
    [
      handleCheckBillNoRepeat,
      handleFormatValues,
      handleValidateForm,
      setGoodsList,
    ],
  );

  /**单据新增 */
  const handleReceiptAdd = useCallback(() => {
    closeAndRefreshPrevTab();
    openTab(routerMap.inventoryReportOverFlowAdd.route);
  }, [closeAndRefreshPrevTab, openTab]);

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

  return {
    ...props,
    isDetail,
    form,
    dataSource,
    editableTableRef,
    billNoRepeatRef,
    saveFailedReasonModalRef,
    departmentOptions,
    detailInfo,
    detailLoading,
    rules,
    tableRowClassName,
    handleReceiptCancel,
    handleReceiptSave,
    handleReceiptAdd,
    handleBatchModify,
    handleDelete,
    onSelectedGoods,
    onRowDataChange,
    onValuesChange,
    onCreateReceiptNo,
    handleSaveContinue,
    onEditReceiptNo,
    getInventoryCheckQueryDetail,
    checkBeforeClick,
    getImportGoodsList,
    checkAfterSelected,
  };
};
