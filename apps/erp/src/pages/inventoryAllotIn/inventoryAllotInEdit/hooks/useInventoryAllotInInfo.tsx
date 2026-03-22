import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Form, msgSuccess, type EditableTableRef } from '@slt/base-ui';
import {
  formatDateAndTime,
  retainNumberTwoDecimal,
  type CommonRecord,
} from '@slt/base-utils';
import {
  basicBillNoGeneratorGen,
  billBillNoRepeated,
  billTransferBillCheckCreateOrUpdate,
  billTransferBillCreate,
  billTransferBillQuery,
  billTransferBillUpdate,
  inventoryInfoQuerySkuCostAmount,
  type BasicGoodsPageSkuDTO,
  type LossSpillBillCreateUpdateParams,
} from '@slt/services';

import type { SaveFailedReasonModalRef } from '@/components/biz/receipt/saveFailedReasonModal/types';
import {
  useCreateBillNo,
  useQueryDepartmentBySalesManId,
  useTableExpandSubList,
} from '@/hooks/bizHooks';

import type { NewResultGoodsDTO } from '@/components/biz/receipt/types';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useActions } from '@/store/system';
import { useDepartments, useEditableTableValidatorRules } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { BillBusinessType, BillCreateTypeEnum, BillTypeEnum } from '@slt/utils';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import type {
  InventoryCheckInfoProps,
  LossSpillBillDetailListDTO,
  LossSpillBillFormValues,
} from '../../type';
import {
  formatLabelInValueEchoParams,
  formatLabelInValueSaveParams,
} from '@/utils/bill';
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';

const calculateTotalAmount = (num: number, costAmount: number, decimal = 2) => {
  return (
    retainNumberTwoDecimal(num) * retainNumberTwoDecimal(costAmount)
  ).toFixed(decimal);
};

export const useInventoryAllotInInfo = (props: InventoryCheckInfoProps) => {
  const { id, type } = props;
  /**出库的订单号 */
  const [currentBillNo, setCurrentBillNo] = useState<string>('');
  /**商品明细数据 */
  const [dataSource, setDataSource] = useState<LossSpillBillDetailListDTO[]>(
    [],
  );
  const [detailLoading, setDetailLoading] = useState(true);
  const [detailInfo, setDetailInfo] =
    useState<Partial<LossSpillBillCreateUpdateParams>>();

  const saveFailedReasonModalRef = useRef<SaveFailedReasonModalRef>(null);
  const billNoRepeatRef = useRef<string | null>(null);
  const editableTableRef = useRef<EditableTableRef>(null);
  const [form] = Form.useForm<LossSpillBillFormValues>();

  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();
  const { openTab } = useOpenTab();
  const { initReceiptNumber } = useCreateBillNo({
    request: basicBillNoGeneratorGen,
    needCreate: !id, //新增时需要自动生成
    businessType: BillBusinessType.调拨单入库,
    form,
    billNoFormItemName: 'billNo',
  });

  /**新增/编辑保存前校验 */
  const { mutate: saveBeforeCheck } = useMutation(
    billTransferBillCheckCreateOrUpdate,
  );

  /**需要发送请求的部分 */
  const { mutate: checkBillNoRepeated } = useMutation(billBillNoRepeated);
  const { mutate: queryPurchaseBillDetail } = useMutation(
    billTransferBillQuery,
  );
  const { mutate: addPurchaseBill } = useMutation(billTransferBillCreate);
  const { mutate: editPurchaseBill } = useMutation(billTransferBillUpdate);
  const { mutate: getInventoryInfoQuerySkuCostAmount } = useMutation(
    inventoryInfoQuerySkuCostAmount,
  );

  /**部门信息 */
  const { departmentOptions } = useDepartments();

  /**业务员改变后查询对应部门信息 */
  const { onSalesManChange } = useQueryDepartmentBySalesManId({
    form,
  });

  const { tableRowClassName, onFlatList, onRestoreList } =
    useTableExpandSubList<LossSpillBillDetailListDTO>({
      rowKey: 'uid',
      dataSource,
      setDataSource,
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
    // 单据创建的方式是奇门推送
    return detailInfo?.createType === BillCreateTypeEnum['奇门推送'];
  }, [detailInfo]);

  /**赋值表单和state */
  const setGoodsList = useCallback(
    (list: LossSpillBillDetailListDTO[]) => {
      form.setFieldsValue({
        goodsList: list,
      });
      setDataSource(list);
    },
    [form, setDataSource],
  );

  /**保存校验不通过-生成新的单据编号 */
  const onCreateReceiptNo = useCallback(async () => {
    await initReceiptNumber(BillBusinessType.调拨单入库);
  }, [initReceiptNumber]);

  /**单据详情 */
  const getInventoryCheckQueryDetail = useCallback(
    async (id: string) => {
      const res = await queryPurchaseBillDetail({ id });
      if (res.success && res.data) {
        const {
          transferBillDetailList = [],
          billDateTime,
          billNo,
          billStatus,
          remark,
          salesManId,
          wholeDepartmentId,
          departmentId,
          transferOutBillNo,

          ...rest
        } = res.data;
        const goodsList = onFlatList(
          transferBillDetailList,
        ) as LossSpillBillDetailListDTO[];

        goodsList.forEach((v) => {
          v.outNum = Number(v.num).toFixed(2);
        });
        const values: CommonRecord = {
          billNo,
          billStatus,
          remark,
          transferOutBillNo,

          departmentId: wholeDepartmentId,
          billDateTime: billDateTime ? dayjs(billDateTime) : undefined,
          goodsList: transferBillDetailList,
          ...rest,
          ...formatLabelInValueEchoParams(res.data),
        };
        setGoodsList(goodsList);
        setDetailInfo(values);

        if (transferOutBillNo) {
          setCurrentBillNo(transferOutBillNo);
        }
      }

      setDetailLoading(false);
    },
    [
      onFlatList,
      setGoodsList,
      setCurrentBillNo,
      setDetailInfo,
      queryPurchaseBillDetail,
    ],
  );

  useEffect(() => {
    id && getInventoryCheckQueryDetail(id);
  }, [getInventoryCheckQueryDetail, id]);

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

      const { uid } = row;

      const findRow = list.find((v) => v.uid === uid);

      if (
        !isNil(findRow) &&
        !isNil(findRow.costAmount) &&
        !isNil(findRow.num) &&
        !Object.prototype.hasOwnProperty.call(changed, 'remark')
      ) {
        const totalCostAmount = calculateTotalAmount(
          Number(findRow.num),
          Number(findRow.costAmount),
        );

        findRow.totalCostAmount = totalCostAmount;
      }

      setGoodsList([...list]);
    },
    [setGoodsList],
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
          totalCostAmount: null,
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
   * @description: 给选择商品查询改仓库下的成本单价，并且就算成本金额（数量*单价）
   * 1、获取选择的商品信息（skuIdList）
   * 2、获取单据时间和仓库ID、根据skuIdList查询成本单价
   * 3、查询到的数据建立Map集合、查找并且修改数据
   * @param {LossSpillBillDetailListDTO[]} list 选择的商品
   *  @param {boolean} isAddGoods 是否是添加商品
   * @return {LossSpillBillDetailListDTO[]} goodsDataInfo
   */
  const setGoodsListCostAmountTotalAmountNumber = useCallback(
    async (list: LossSpillBillDetailListDTO[], isAddGoods: boolean) => {
      if (list.length) {
        const skuIdList = list.map((v) => v.skuId);
        const { billDateTime, outWarehouseId } = form.getFieldsValue();
        const warehouseId = outWarehouseId?.value;

        //单据时间和仓库必选
        if (isNil(billDateTime) || isNil(warehouseId)) {
          if (isNil(warehouseId)) {
            setGoodsListCostAmountTotalAmountNull(list, isAddGoods);
          }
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
            const costAmount = costAmountMap.get(item.skuId) ?? null;
            const num = item.num ?? null;

            let totalCostAmount = null;
            if (!isNil(costAmount) && !isNil(num)) {
              totalCostAmount = calculateTotalAmount(
                Number(num),
                Number(costAmount),
              );
            }

            return {
              ...item,
              costAmount,
              totalCostAmount,
            } as LossSpillBillDetailListDTO;
          });
          if (isAddGoods) {
            setGoodsList([...dataSource, ...goodsDataInfo]);
          } else {
            setGoodsList(goodsDataInfo);
          }

          return goodsDataInfo;
        }
      }
    },
    [
      form,
      dataSource,
      setGoodsList,
      getInventoryInfoQuerySkuCostAmount,
      setGoodsListCostAmountTotalAmountNull,
    ],
  );

  /**
   * @description: 过滤重复商品(根据商品的规格编码+商品编码)
   * @param {BasicGoodsPageSkuDTO[]} list 选择的商品
   * @param {InventoryCheckGoodsDetailDTO[]} dataSource 已选商品
   * @return {BasicGoodsPageSkuDTO[]} 过滤后的商品列表
   */
  const handleFilterListBySkuId = useCallback(
    (list: SaleBillDetailDTO[], dataSource: LossSpillBillDetailListDTO[]) => {
      // 使用 goodsId 和 skuId 来构建 existingKeys
      const existingKeys = new Set(
        dataSource.map((item) => item.goodsId + item.skuId), //, 确保使用相同的 key 构建方式
      );
      const filterListBySkuId = list.filter((v) => {
        if (v?.goodsId && v?.skuId) {
          // 使用相同的 key 构建方式
          const key = v.goodsId + v.skuId;
          return !existingKeys.has(key);
        }
        return false;
      });
      const filterListBySkuIdIncludeDataSource = list.filter((v) => {
        if (v?.goodsId && v?.skuId) {
          const key = v.goodsId + v.skuId;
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
    (list: SaleBillDetailDTO[], selectBillRows: { billNo?: string }[]) => {
      const billNo = selectBillRows?.[0]?.billNo ?? '';

      //选过的商品需要过滤
      const newList = list?.map((item) => {
        return {
          ...item,
          outNum: item.num - item.inNum,
          num: item.num - item.inNum,
          totalCostAmount: !isNil(item.costAmount)
            ? (
                Number(item.totalCostAmount) -
                Number(item.inNum) * Number(item.costAmount)
              ).toFixed(2)
            : null,
          transferOutBillDetailId: item.id,
          tBillNo: billNo,
        };
      }) as LossSpillBillDetailListDTO[];

      if (type === 'edit') {
        if (billNo === currentBillNo) {
          const filterListBySku = handleFilterListBySkuId(list, dataSource);
          if (filterListBySku.length === 0) {
            return;
          }

          // TODO:临时去ID
          const filterListWithoutId = filterListBySku.map(({ id, ...rest }) => {
            return {
              ...rest,
              transferOutBillDetailId: id,
            };
          }) as LossSpillBillDetailListDTO[];

          setGoodsList([...dataSource, ...filterListWithoutId]);
        } else {
          // TODO:临时去ID
          const filterListWithoutId = newList.map(({ id, ...rest }) => {
            return {
              ...rest,
              transferOutBillDetailId: id,
            };
          });
          setGoodsList(filterListWithoutId);
        }
      } else {
        setGoodsList(newList);
      }

      setCurrentBillNo(currentBillNo);
    },
    [type, currentBillNo, dataSource, setGoodsList, handleFilterListBySkuId],
  );

  /**监听form表单值变化 */
  const onValuesChange = useCallback(
    async (values: any) => {
      //单据编号改变
      if ('billNo' in values) {
        billNoRepeatRef.current = null;
      }
      //单据日期变化
      if ('billDateTime' in values) {
        await setGoodsListCostAmountTotalAmountNumber(dataSource, false);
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
      if (dataSource.length && !isNil(value)) {
        const updateDataSource = dataSource.map((v) => ({
          ...v,
          [name]: value,
        }));
        const { outWarehouseId } = form.getFieldsValue();

        if (outWarehouseId?.value) {
          const newGoodsList = updateDataSource.map((v) => {
            if (!isNil(v.num) && !isNil(v.costAmount)) {
              return {
                ...v,
                totalCostAmount: calculateTotalAmount(
                  Number(v.num),
                  Number(v.costAmount),
                ),
              };
            } else {
              return v;
            }
          });
          setGoodsList(newGoodsList);
        } else {
          setGoodsList(updateDataSource);
        }
      }
    },
    [form, dataSource, setGoodsList],
  );

  /** 校验表单 */
  const handleFormatValues = useCallback(
    async (isDraft: boolean) => {
      try {
        // 不是草稿，需要校验
        if (!isDraft) {
          await form.validateFields();
          const isPass = await editableTableRef.current?.validateFields();
          if (!isPass) {
            return;
          }
        }

        // 获取表单的值
        const values = form.getFieldsValue(true) as LossSpillBillFormValues;

        if (values) {
          const {
            departmentId,
            billDateTime,
            goodsList = [],
            // receiveAddressRequest = {},
            // sendAddressRequest = {},
            ...rest
          } = values;

          const transferBillDetailList = onRestoreList(
            goodsList,
            'resourceRowId',
          );

          const departmentIdValue = departmentId?.length
            ? departmentId[departmentId?.length - 1]
            : undefined;

          const params = {
            ...rest,
            transferBillDetailList,
            billStatus: isDraft ? 1 : 2, // 草稿箱=1，直接保存=2
            businessType: BillBusinessType.调拨单入库,
            departmentId: departmentIdValue,
            billDateTime: billDateTime
              ? formatDateAndTime(billDateTime)
              : undefined,
            transferType: 1,
            ...formatLabelInValueSaveParams(values),
          };

          // TODO:排查为啥会把undefined传过去
          const filteredParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v !== undefined),
          );

          return filteredParams;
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
      const api = id ? editPurchaseBill : addPurchaseBill;

      const res = await api(params);
      if (res.success) {
        msgSuccess(`${id ? '编辑' : '新增'}成功`);
        const receiptId = id || res.data;
        if (receiptId) {
          closeAndRefreshPrevTab();
          openTab(routerMap.inventoryAllotInDetail.route, {
            search: { id: receiptId, ignoreAuth: true },
          });
        }
      }
    },
    [editPurchaseBill, addPurchaseBill, closeAndRefreshPrevTab, id, openTab],
  );

  /**前置条件校验都通过后再去校验单据编号*/
  const handleCheckBillNoRepeat = useCallback(
    async (values: any) => {
      /**业务类型 */
      const businessType = BillBusinessType.调拨单入库;
      /**单据编号 */
      const { billNo } = form.getFieldsValue();
      if (businessType && billNo) {
        const params = {
          id,
          businessType,
          billNo,
          billType: BillTypeEnum.调拨入库单,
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
    [id, form, checkBillNoRepeated, handleFinish],
  );

  const handleCheck = useCallback(
    async (params: any) => {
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
    [handleCheckBillNoRepeat, saveBeforeCheck],
  );

  /**单据保存 */
  const handleReceiptSave = useCallback(
    async (isDraft = false) => {
      const values = await handleFormatValues(isDraft);

      if (values) {
        if (isDraft) {
          // 直接保存为草稿状态
          handleFinish(values);
        } else {
          //保存前的逻辑处理
          handleCheck(values);
        }
      }
    },
    [handleFormatValues, handleCheck, handleFinish],
  );

  /**继续保存 */
  const handleSaveContinue = useCallback(
    async (list?: NewResultGoodsDTO[]) => {
      // todo
      const values: any = await handleFormatValues(false);
      if (list?.length && values.transferBillDetailList) {
        // 将填入的固定成本设置进商品明细里面
        list?.forEach((item) => {
          // 行号转换成索引
          const handWriteCostPrice = item.handWriteCostPrice;
          const rowIndex = +item.rowNo - 1;

          if (!isNil(handWriteCostPrice)) {
            values.transferBillDetailList[rowIndex].costAmount =
              handWriteCostPrice;
            values.transferBillDetailList[rowIndex].totalCostAmount = (
              handWriteCostPrice * values.transferBillDetailList[rowIndex].num
            ).toFixed(2);
          }
        });
        setGoodsList(values.transferBillDetailList);
      }

      handleCheckBillNoRepeat(values);
    },
    [setGoodsList, handleFormatValues, handleCheckBillNoRepeat],
  );

  /**单据新增 */
  const handleReceiptAdd = useCallback(() => {
    closeAndRefreshPrevTab();
    openTab(routerMap.inventoryAllotInAdd.route);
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
    isEdit,
    isQimenOrder,
    form,
    dataSource,
    editableTableRef,
    billNoRepeatRef,
    saveFailedReasonModalRef,
    departmentOptions,
    detailLoading,
    detailInfo,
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
  };
};
