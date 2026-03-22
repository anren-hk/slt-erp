import type { SaveFailedReasonModalRef } from '@/components/biz/receipt/saveFailedReasonModal/types';
import type { NewResultGoodsDTO } from '@/components/biz/receipt/types';

import {
  useCreateBillNo,
  useQueryDepartmentBySalesManId,
  useTableExpandSubList,
} from '@/hooks/bizHooks';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Button,
  Flex,
  Form,
  Modal,
  msgSuccess,
  msgWarn,
  type EditableTableRef,
} from '@slt/base-ui';

import { formatDateAndTime, type CommonRecord } from '@slt/base-utils';

import {
  basicBillNoGeneratorGen,
  inventoryCheckQueryDetail,
  stockBillNoRepeated,
  stockInventoryInfoQuerySkuInventory,
  stockTakeCreate,
  stockTakeCreateOrUpdateCheck,
  stockTakeUpdate,
  type BasicGoodsPageSkuDTO,
  type InventoryCheckGoodsDetailDTO,
  type PurchaseBillDetailParams,
} from '@slt/services';
import { useDepartments, useEditableTableValidatorRules } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { BillBusinessType, BillCreateTypeEnum } from '@slt/utils';

import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useActions } from '@/store/system';

import { AutoCreateStatusEnum, type InventoryCheckInfoProps } from '../../type';
import { isNil } from 'lodash-es';
import dayjs from 'dayjs';
import {
  formatLabelInValueEchoParams,
  formatLabelInValueSaveParams,
} from '@/utils/bill';

export const useInventoryCheckInfo = (props: InventoryCheckInfoProps) => {
  const { id, type } = props;

  /**商品明细数据 */
  const [dataSource, setDataSource] = useState<InventoryCheckGoodsDetailDTO[]>(
    [],
  );

  const [detailInfo, setDetailInfo] =
    useState<Partial<PurchaseBillDetailParams>>();
  const [detailLoading, setDetailLoading] = useState(true);

  /**保存状态 */
  const [savaAutoCreateStatus, setSaveAutoCreateStatus] =
    useState<AutoCreateStatusEnum | null>();

  const saveFailedReasonModalRef = useRef<SaveFailedReasonModalRef>(null);
  const editableTableRef = useRef<EditableTableRef>(null);
  const billNoRepeatRef = useRef<string | null>(null);
  const [form] = Form.useForm<CommonRecord>();

  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();
  const { openTab } = useOpenTab();
  const { initReceiptNumber } = useCreateBillNo({
    request: basicBillNoGeneratorGen,
    needCreate: !id, //新增时需要自动生成
    businessType: BillBusinessType.盘点单库存盘点,
    form,
    billNoFormItemName: 'billNo',
  });

  /**
   * 1. 新增状态下，允许编辑
   * 2. 编辑状态下，仅在单据状态为草稿，且创建类型为奇门推送时，允许编辑
   * 3. 详情页面 (isDetail) 不允许编辑
   */
  const isCouldDraftEdit =
    type === 'edit' &&
    detailInfo?.billStatus === AutoCreateStatusEnum['草稿'] &&
    detailInfo.billCreateType === BillCreateTypeEnum['奇门推送']; // 查看详情时，不允许编辑

  /**需要发送请求的部分 */
  const { mutate: checkBillNoRepeated } = useMutation(stockBillNoRepeated);
  const { mutate: queryInventoryCheckQueryDetail } = useMutation(
    inventoryCheckQueryDetail,
  );
  const { mutate: addPurchaseBill } = useMutation(stockTakeCreate);
  const { mutate: editPurchaseBill } = useMutation(stockTakeUpdate);
  const { mutate: querySkuInventory } = useMutation(
    stockInventoryInfoQuerySkuInventory,
  );

  /**新增/编辑保存前校验 */
  const { mutate: saveBeforeCheck } = useMutation(stockTakeCreateOrUpdateCheck);

  /**部门信息 */
  const { departmentOptions } = useDepartments();

  /**盘点人改变后查询对应部门信息 */
  const { onSalesManChange } = useQueryDepartmentBySalesManId({
    form,
    salesmanField: 'takeUserId',
  });

  const { parentFieldName, tableRowClassName, onFlatList, onRestoreList } =
    useTableExpandSubList<InventoryCheckGoodsDetailDTO>({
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
    return detailInfo?.billCreateType === BillCreateTypeEnum['奇门推送'];
  }, [detailInfo]);

  /**赋值表单和state */
  const setGoodsList = useCallback(
    (list: InventoryCheckGoodsDetailDTO[]) => {
      form.setFieldsValue({
        goodsList: list,
      });
      setDataSource(list);
    },
    [form],
  );

  /**盘点单详情 */
  const getInventoryCheckQueryDetail = useCallback(
    async (id: string) => {
      const res = await queryInventoryCheckQueryDetail({ id });
      if (res.success && res.data) {
        const {
          saleBillDetailVOList = [],
          wholeDepartmentId,
          billDateTime,
          warehouseId,
          warehouseName,
          takeUserId,
          takeUserName,
          ...rest
        } = res.data;
        const goodsList = onFlatList(
          saleBillDetailVOList,
        ) as InventoryCheckGoodsDetailDTO[];

        const values = {
          ...rest,
          departmentId: wholeDepartmentId,
          billDateTime: billDateTime ? dayjs(billDateTime) : undefined,
          goodsList,
          ...formatLabelInValueEchoParams(res.data),
        };
        setGoodsList(goodsList);
        setDetailInfo(values);
      }

      setDetailLoading(false);
    },
    [onFlatList, queryInventoryCheckQueryDetail, setGoodsList],
  );

  useEffect(() => {
    id && getInventoryCheckQueryDetail(id);
  }, [getInventoryCheckQueryDetail, id]);

  /**保存校验不通过-生成新的单据编号 */
  const onCreateReceiptNo = useCallback(async () => {
    await initReceiptNumber(BillBusinessType.盘点单库存盘点);
  }, [initReceiptNumber]);

  /**改变行数据 */
  const onRowDataChange = useCallback(
    (
      row?: InventoryCheckGoodsDetailDTO,
      list?: InventoryCheckGoodsDetailDTO[],
      changed?: CommonRecord,
    ) => {
      if (!Array.isArray(list)) {
        return;
      }

      const { uid } = row || {};
      if (!uid) {
        return;
      }

      const findRow = list.find((v) => v.uid === uid);
      if (findRow && !changed?.hasOwnProperty('remark')) {
        findRow.stockDifference = findRow.num - findRow.actualStock;
      }

      setGoodsList([...list]);
    },
    [setGoodsList],
  );

  /**根据规格id和仓库查询商品的实际库存 */
  const getStockInventoryInfoQuerySkuInventory = useCallback(
    async (warehouseId: string, skuIdList: string[]) => {
      const res = await querySkuInventory({ warehouseId, skuIdList });
      if (res.success) {
        {
          return res.data;
        }
      } else {
        return [];
      }
    },
    [querySkuInventory],
  );

  /**
   * @description: 过滤重复商品(根据商品的规格编码+商品编码)
   * @param {BasicGoodsPageSkuDTO[]} list 选择的商品
   * @param {InventoryCheckGoodsDetailDTO[]} dataSource 已选商品
   * @return {BasicGoodsPageSkuDTO[]} 过滤后的商品列表
   */
  const filterListBySkuId = useCallback(
    (
      list: BasicGoodsPageSkuDTO[],
      dataSource: InventoryCheckGoodsDetailDTO[],
    ) => {
      const existingKeys = new Set(
        dataSource.map((item) => item.goodsId + item.skuId),
      );

      const filterListBySkuId = list.filter((v) => {
        if (v?.goodsId && v?.id) {
          const key = v.goodsId + v.id;
          return !existingKeys.has(key);
        }
        return false;
      });

      const filterListBySkuIdIncludeDataSource = list.filter((v) => {
        if (v?.goodsId && v?.id) {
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

  /**根据规格id和仓库查询商品的实际库存 */
  const queryActualStock = useCallback(
    async (goodsList: CommonRecord[]) => {
      const skuIdList = goodsList.map((item) => item.id);
      const warehouseId = form.getFieldValue('warehouseId')?.value;
      const result = await getStockInventoryInfoQuerySkuInventory(
        warehouseId,
        skuIdList,
      );
      return result;
    },
    [form, getStockInventoryInfoQuerySkuInventory],
  );

  const formatField = useCallback((item: CommonRecord) => {
    return {
      uid: item.uid,
      goodsId: item.goodsId, //商品id
      skuId: item.id, //规格id
      goodsName: item.goodsName, //商品名称
      goodsCode: item.goodsNo, //商品编码
      skuName: item.goodsSkuName, //规格名称
      skuCode: item.goodsSkuNo, //规格编码
      remark: item.remark, //备注
    };
  }, []);

  /**自选商品选择商品 */
  const onSelectedGoods = useCallback(
    async (list: BasicGoodsPageSkuDTO[]) => {
      /**若商品已存在则进行过滤 */
      const filterListBySku = filterListBySkuId(list, dataSource);
      if (filterListBySku.length === 0) {
        return;
      }

      const flatList = onFlatList(filterListBySku);
      /**获取仓库实际库存 */
      const actualStockList = await queryActualStock(flatList);

      const newList = flatList?.map((item) => {
        /**商品实际库存 */
        let actualStock = 0;
        /**盘点数量 */
        let num = actualStock;

        /**仓库实际库存 */
        const actualStockInfo = actualStockList?.find(
          (v) => v.skuId === item.id,
        );
        if (!isNil(actualStockInfo)) {
          actualStock = !isNil(actualStockInfo.stock)
            ? Number(actualStockInfo.stock)
            : 0;
          num = actualStock;
        }

        return {
          [parentFieldName]: item[parentFieldName], //组合品id，用于子商品和组合品关联（子商品才有该字段）
          ...formatField(item),
          actualStock, //实际库存
          num, //盘点数量（默认取实际库存）
          stockDifference: 0, //盈亏数量
        };
      }) as unknown as InventoryCheckGoodsDetailDTO[];

      setGoodsList([...dataSource, ...newList]);
    },
    [
      filterListBySkuId,
      dataSource,
      onFlatList,
      queryActualStock,
      setGoodsList,
      parentFieldName,
      formatField,
    ],
  );

  const updateGoodsList = useCallback(
    (
      list: BasicGoodsPageSkuDTO[],
      dataSource: InventoryCheckGoodsDetailDTO[],
    ) => {
      let importList = list;
      let oldDataSource = dataSource;
      if (dataSource?.length) {
        oldDataSource = dataSource?.map((item) => {
          const result = list?.find((item2) => item2.id === item.skuId);
          const num = result ? result.goodsNum : item.num;
          return {
            ...item,
            num,
            stockDifference: num - (item?.actualStock || 0), //盈亏数量
            remark: result ? result.remark : item.remark,
          };
        });
      }

      if (list?.length) {
        importList = list?.filter((item) => {
          return !dataSource?.find((item2) => item2.skuId === item.id);
        });
      }

      return {
        importList,
        oldDataSource,
      };
    },
    [],
  );

  /**导入商品 */
  const onImportGoods = useCallback(
    async (list: BasicGoodsPageSkuDTO[]) => {
      /**若商品已存在则进行更新 */
      const { importList, oldDataSource = [] } = updateGoodsList(
        list,
        dataSource,
      );

      if (importList.length) {
        const flatList = onFlatList(importList);
        /**获取仓库实际库存 */
        const actualStockList = await queryActualStock(flatList);

        const newList = flatList?.map((item) => {
          /**商品实际库存 */
          let actualStock = 0;
          /**盘点数量 */
          const num = item.goodsNum || 0;

          /**仓库实际库存 */
          const actualStockInfo = actualStockList?.find(
            (v) => v.skuId === item.id,
          );
          if (!isNil(actualStockInfo)) {
            actualStock = Number(actualStockInfo.stock);
          }

          return {
            [parentFieldName]: item[parentFieldName], //组合品id，用于子商品和组合品关联（子商品才有该字段）
            ...formatField(item),
            actualStock, //实际库存
            num, //盘点数量（默认取实际库存）
            stockDifference: num - actualStock, //盈量
          };
        }) as unknown as InventoryCheckGoodsDetailDTO[];

        setGoodsList([...oldDataSource, ...newList]);
      }
    },
    [
      updateGoodsList,
      dataSource,
      onFlatList,
      queryActualStock,
      setGoodsList,
      parentFieldName,
      formatField,
    ],
  );

  /**导入商品 */
  const getImportGoodsList = useCallback(
    (list: BasicGoodsPageSkuDTO[]) => {
      if (list?.length) {
        onImportGoods(list);
      }
    },
    [onImportGoods],
  );

  /**监听form表单值变化 */
  const onValuesChange = useCallback(
    (values: any) => {
      //单据编号改变
      if ('billNo' in values) {
        billNoRepeatRef.current = null;
      }

      /**业务员改变查询所属部门信息 */
      onSalesManChange(values);
    },
    [onSalesManChange],
  );

  /**是否选择了判断仓库校验 */
  const isSelectInventoryWarehouseValidator = useCallback(() => {
    const value = form.getFieldValue('warehouseId')?.value;
    if (!isNil(value)) {
      return true;
    } else {
      msgWarn('请先选择盘点仓库');
      return false;
    }
  }, [form]);

  /**删除商品 */
  const handleDelete = useCallback(
    (row: InventoryCheckGoodsDetailDTO) => {
      const { uid } = row;
      const newList = dataSource?.filter((item) => item.uid !== uid);

      setGoodsList(newList);
    },
    [dataSource, setGoodsList],
  );

  /**批量修改数量 */
  const handleBatchModify = useCallback(
    (name: string, value?: number) => {
      const updateDataSource = dataSource.map((v) => ({
        ...v,
        [name]: value,
        ['stockDifference']: !isNil(value)
          ? value - v.actualStock
          : v.stockDifference,
      }));

      setGoodsList(updateDataSource);
    },
    [dataSource, setGoodsList],
  );

  /**
   * @description: 把所有的实际库存设置为0
   * @return {*}
   */
  const setGoodsListActualStockToZero = useCallback(() => {
    const goodsDataInfo = [...dataSource];
    if (goodsDataInfo.length) {
      for (let i = 0; i < goodsDataInfo.length; i++) {
        goodsDataInfo[i].actualStock = 0;
        goodsDataInfo[i].stockDifference = goodsDataInfo[i].num - 0;
      }
    }

    setGoodsList(goodsDataInfo);
  }, [dataSource, setGoodsList]);

  const onChangeWarehouseId = useCallback(
    async (warehouseId: string) => {
      const skuIdList = dataSource.map((v) => v.skuId);
      if (skuIdList.length === 0 || isNil(warehouseId)) {
        setGoodsListActualStockToZero();
        return;
      }

      const querySkuInventory = await getStockInventoryInfoQuerySkuInventory(
        warehouseId,
        skuIdList,
      );

      if (!isNil(querySkuInventory)) {
        const newDataSource = dataSource.map((v) => {
          const findRow = querySkuInventory.find((k) => v.skuId === k.skuId); // 修正这里
          if (findRow) {
            // 修改 v 的数据
            return {
              ...v,
              actualStock: isNil(findRow.stock) ? 0 : findRow.stock,
              stockDifference:
                v.num - (isNil(findRow.stock) ? 0 : findRow.stock),
            };
          } else {
            return {
              ...v,
              actualStock: 0,
              stockDifference: v.num - 0,
            };
          }
        });

        setGoodsList([...newDataSource]);
      }
    },
    [
      dataSource,
      getStockInventoryInfoQuerySkuInventory,
      setGoodsListActualStockToZero,
      setGoodsList,
    ],
  );

  /**校验表单 */
  const handleFormatValues = useCallback(
    async (isDraft: boolean) => {
      //不是草稿，需要校验
      if (!isDraft) {
        await form.validateFields();
        const isPass = await editableTableRef.current?.validateFields();
        if (!isPass) {
          return;
        }
      }

      //拿到表单的值
      const values = form.getFieldsValue(true);
      if (values) {
        const {
          departmentId,
          billDateTime,
          goodsList = [],
          warehouseId,
          takeUserId,
          ...rest
        } = values;
        const stockTakeDetailList = onRestoreList(goodsList, 'rowId');

        const departmentIdValue = departmentId?.length
          ? departmentId[departmentId?.length - 1]
          : undefined;
        const params = {
          ...rest,
          stockTakeDetailList,
          billStatus: isDraft ? 1 : 2, //草稿箱=1，直接保存=2
          businessType: 30,
          departmentId: departmentIdValue,
          billDateTime: billDateTime
            ? formatDateAndTime(billDateTime)
            : undefined,
          ...formatLabelInValueSaveParams(values),
        };

        return params;
      }
    },
    [form, editableTableRef, onRestoreList],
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
          openTab(routerMap.inventoryCheckDetail.route, {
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
      /**业务类型 */
      const businessType = BillBusinessType.盘点单库存盘点;
      /**单据编号 */
      const billNo = form.getFieldValue('billNo');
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

  /**
   * 显示保存确认模态框，并返回用户选择的状态
   * @returns {Promise<AutoCreateStatusEnum | null>} 返回用户选择的状态
   */
  const showSaveConfirmationModal =
    (): Promise<AutoCreateStatusEnum | null> => {
      return new Promise((resolve, reject) => {
        const modal = Modal.confirm({
          content: '保存将生成报损报溢单，请选择对生成单据的处理',
          footer: [
            <Flex
              key="footer"
              gap={8}
              justify="flex-end"
              style={{
                marginTop: '50px',
              }}
            >
              <Button
                key="cancel"
                onClick={() => {
                  modal.destroy();
                  reject(); // 用户点击取消时返回 null
                }}
              >
                取消
              </Button>
              <Button
                key="draft"
                type="primary"
                onClick={() => {
                  modal.destroy();
                  resolve(AutoCreateStatusEnum.草稿); // 用户点击存为草稿后返回草稿
                }}
              >
                存为草稿
              </Button>
              <Button
                key="save"
                type="primary"
                onClick={() => {
                  modal.destroy();
                  resolve(AutoCreateStatusEnum.过账); // 用户点击保存过账后返回过账
                }}
              >
                保存过账
              </Button>
            </Flex>,
          ],
        });
      });
    };

  /**单据保存 */
  const handleReceiptSave = useCallback(
    async (isDraft = false) => {
      const values = await handleFormatValues(isDraft);
      const { stockTakeDetailList } = values;
      // 判断商品明细里面的盈亏数量是不是都为0
      if (stockTakeDetailList?.length) {
        const firstMatchingItem = stockTakeDetailList.find(
          (item: InventoryCheckGoodsDetailDTO) =>
            Number(item.stockDifference) !== 0,
        );

        // 存在不为0的
        if (!isNil(firstMatchingItem) && !isDraft) {
          const status = await showSaveConfirmationModal();

          setSaveAutoCreateStatus(status);

          if (status === AutoCreateStatusEnum['草稿']) {
            values.autoCreateStatus = AutoCreateStatusEnum['草稿'];
          } else {
            values.autoCreateStatus = AutoCreateStatusEnum['过账'];
          }
        } else {
          values.autoCreateStatus = AutoCreateStatusEnum.过账;
        }
      }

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
    [handleCheck, handleFinish, handleFormatValues],
  );

  /**继续保存 */
  const handleSaveContinue = useCallback(
    async (list?: NewResultGoodsDTO[]) => {
      const values = await handleFormatValues(false);
      /**还要添加 autoCreateStatus保存状态*/
      values.autoCreateStatus = savaAutoCreateStatus;
      if (list?.length && values.stockTakeDetailList) {
        // 将填入的固定成本设置进商品明细里面
        list?.forEach((item) => {
          // 行号转换成索引
          const rowIndex = +item.rowNo - 1;
          values.stockTakeDetailList[rowIndex].handWriteCostPrice =
            item.handWriteCostPrice;
        });
        setGoodsList(values.stockTakeDetailList);
      }

      handleCheckBillNoRepeat(values);
    },
    [
      savaAutoCreateStatus,
      handleCheckBillNoRepeat,
      handleFormatValues,
      setGoodsList,
    ],
  );

  /**单据新增 */
  const handleReceiptAdd = useCallback(() => {
    closeAndRefreshPrevTab();
    openTab(routerMap.inventoryCheckAdd.route);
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
    isCouldDraftEdit,
    form,
    dataSource,
    editableTableRef,
    billNoRepeatRef,
    saveFailedReasonModalRef,
    departmentOptions,
    detailInfo,
    detailLoading,
    rules,
    setGoodsList,
    isSelectInventoryWarehouseValidator,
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
    onEditReceiptNo,
    handleSaveContinue,
    onChangeWarehouseId,
    getImportGoodsList,
  };
};
