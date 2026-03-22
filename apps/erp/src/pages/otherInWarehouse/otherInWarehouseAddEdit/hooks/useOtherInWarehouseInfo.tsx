import type { SaveFailedReasonModalRef } from '@/components/biz/receipt/saveFailedReasonModal/types';
import type { NewResultGoodsDTO } from '@/components/biz/receipt/types';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  useCheckGoodsMaxNum,
  useCreateBillNo,
  useQueryDepartmentBySalesManId,
  useTableExpandSubList,
} from '@/hooks/bizHooks';
import { useOpenTab } from '@/hooks/useOpenTab';

import {
  formatDateAndTime,
  retainNumberTwoDecimal,
  type CommonRecord,
} from '@slt/base-utils';
import {
  BillBusinessType,
  BillTypeEnum,
  DockingCloudWHBillStatusType,
} from '@slt/utils';
import {
  basicBillNoGeneratorGen,
  type LossSpillBillCreateUpdateParams,
  type BasicGoodsPageSkuDTO,
  type TransferBillDetailListVO,
  basicWarehouseQueryWarehouseLogisticsInfo,
  basicWarehouseIsQimenOwnerWarehouse,
  billTransferBillCreate,
  billTransferBillUpdate,
  inventoryInfoQuerySkuCostAmount,
  billTransferBillCheckCreateOrUpdate,
  billTransferBillQuery,
  billBillNoRepeated,
} from '@slt/services';
import { Form, Modal, msgSuccess, type EditableTableRef } from '@slt/base-ui';

import {
  useDepartments,
  useEditableTableValidatorRules,
  type AddressCascaderRef,
} from '@slt/biz-ui';

import { routerMap } from '@/router/routerMap';
import { useActions } from '@/store/system';

import { useMutation } from '@slt/net-query';

import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import {
  type InventoryGoodsPriceAdjustInfoProps,
  type FormAddEditDetailValues,
  CostAmountSetType,
} from '../../types';
import {
  formatLabelInValueEchoParams,
  formatLabelInValueSaveParams,
} from '@/utils/bill';
import { maxBillDetailRows } from '@/constants/bill';
import {
  useCostAuthContext,
  useClearDeletedRowReveal,
} from '@/components/context/CostAuthContextProvider';

const calculateTotalAmount = (
  num: number | string,
  costAmount: number | string,
  decimal = 2,
): string | null => {
  // 将 num 和 costAmount 转换为数字
  const numericNum = typeof num === 'string' ? parseFloat(num) : num;
  const numericCostAmount =
    typeof costAmount === 'string' ? parseFloat(costAmount) : costAmount;

  // 确保它们是有效数字
  if (isNaN(numericNum) || isNaN(numericCostAmount)) {
    return null;
  }

  return retainNumberTwoDecimal(numericNum * numericCostAmount).toFixed(
    decimal,
  );
};

export const checkAddGoodsMaxNumRule = {
  num: maxBillDetailRows,
  message: (num: number) => `添加后商品总行数将超过${num}条，无法继续添加`,
};

export const useOtherInWarehouseInfo = (
  props: InventoryGoodsPriceAdjustInfoProps,
) => {
  const { id, type, getWarehouseIsCloud } = props;
  /**商品明细数据 */
  const [dataSource, setDataSource] = useState<TransferBillDetailListVO[]>([]);
  /**单个单据详情 */
  const [detailInfo, setDetailInfo] =
    useState<Partial<LossSpillBillCreateUpdateParams>>();
  const [detailLoading, setDetailLoading] = useState(true);

  const saveFailedReasonModalRef = useRef<SaveFailedReasonModalRef>(null);
  const addressReceiverCascaderRef = useRef<AddressCascaderRef>(null);
  const billNoRepeatRef = useRef<string | null>(null);
  const editableTableRef = useRef<EditableTableRef>(null);
  const [form] = Form.useForm<FormAddEditDetailValues>();

  const { batchSetRevealWhileEditing } = useCostAuthContext();

  // 监听 dataSource 变化，自动清理被删除行的状态
  useClearDeletedRowReveal(dataSource);

  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();
  const { openTab } = useOpenTab();
  const { initReceiptNumber } = useCreateBillNo({
    request: basicBillNoGeneratorGen,
    needCreate: !id, //新增时需要自动生成
    businessType: BillBusinessType.其他入库单其他入库,
    form,
    billNoFormItemName: 'billNo',
  });

  /**业务员改变后查询对应部门信息 */
  const { onSalesManChange } = useQueryDepartmentBySalesManId({
    form,
  });
  /**部门信息 */
  const { departmentOptions } = useDepartments();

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
  const { mutate: queryWarehouseLogisticsInfo } = useMutation(
    basicWarehouseQueryWarehouseLogisticsInfo,
  );
  /**新增/编辑保存前校验 */
  const { mutate: saveBeforeCheck } = useMutation(
    billTransferBillCheckCreateOrUpdate,
  );

  /**判断是不是云仓 */
  const { mutate: isQimenOwnerWarehouse } = useMutation(
    basicWarehouseIsQimenOwnerWarehouse,
  );

  const { checkBeforeClick, checkAfterSelected } = useCheckGoodsMaxNum({
    selectedNum: dataSource?.length,
    maxNum: maxBillDetailRows,
  });
  const { rules } = useEditableTableValidatorRules({
    emptyMsg: '请至少添加一个商品',
    editableTableRef,
  });

  const { tableRowClassName, onFlatList, onRestoreList } =
    useTableExpandSubList<TransferBillDetailListVO>({
      rowKey: 'uid',
      dataSource,
      setDataSource,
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
    return !!detailInfo?.inExtOriginalId;
  }, [detailInfo]);

  /**赋值表单和state */
  const setGoodsList = useCallback(
    (list: TransferBillDetailListVO[]) => {
      form.setFieldsValue({
        goodsList: list,
      });
      setDataSource(list);
    },
    [form, setDataSource],
  );

  /**保存校验不通过-生成新的单据编号 */
  const onCreateReceiptNo = useCallback(async () => {
    await initReceiptNumber(BillBusinessType.其他入库单其他入库);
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
          wholeDepartmentId,
          ...rest
        } = res.data;

        const goodsList = onFlatList(
          transferBillDetailList,
        ) as TransferBillDetailListVO[];
        const values: CommonRecord = {
          ...rest,
          billNo,
          billStatus,
          remark,
          departmentId: wholeDepartmentId,
          billDateTime: billDateTime ? dayjs(billDateTime) : undefined,
          goodsList: transferBillDetailList,
          ...formatLabelInValueEchoParams(res.data),
        };
        setGoodsList(goodsList);
        setDetailInfo(values);
      }
      if (res.data?.inWarehouseId) {
        void getWarehouseIsCloud(res.data?.inWarehouseId);
      }

      setDetailLoading(false);
    },
    [
      onFlatList,
      setGoodsList,
      setDetailInfo,
      queryPurchaseBillDetail,
      getWarehouseIsCloud,
    ],
  );

  useEffect(() => {
    if (id) {
      void getInventoryCheckQueryDetail(id);
    }
  }, [getInventoryCheckQueryDetail, id]);

  /**改变行数据 */
  const onRowDataChange = useCallback(
    (
      row?: TransferBillDetailListVO,
      list?: TransferBillDetailListVO[],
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
        !Object.prototype.hasOwnProperty.call(changed, 'remark')
      ) {
        // 处理 costAmount 为空或不为空的情况
        if (isNil(findRow.costAmount) || findRow.costAmount === '') {
          // 如果 costAmount 为空，需要根据仓库的价格取值
          findRow.costAmountSetType = CostAmountSetType['自动设置'];
          findRow.totalCostAmount = null;
        } else {
          // 如果 costAmount 不为空
          findRow.costAmountSetType = CostAmountSetType['手动设置'];

          // 只有当 num 和 costAmount 都有效时，才进行计算成本金额
          if (!isNil(findRow.num) && findRow.num !== '') {
            const totalCostAmount = calculateTotalAmount(
              Number(findRow.num),
              Number(findRow.costAmount),
            );
            findRow.totalCostAmount = totalCostAmount;
          } else {
            findRow.totalCostAmount = null;
          }
        }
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
    (list: TransferBillDetailListVO[], isAddGoods: boolean) => {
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

  const handleSetFormPersonInfo = useCallback(
    async (type: number) => {
      const { inWarehouseId: warehouseIdLabelInValue } = form.getFieldsValue();
      const id = warehouseIdLabelInValue?.value;
      if (isNil(id)) {
        return;
      }

      const res = await queryWarehouseLogisticsInfo({ id, type });
      if (res?.data) {
        const { contactName, mobile, addressId, addressName, detailAddress } =
          res.data;

        const key = [{ label: addressName, value: addressId }];

        form.setFieldValue('receiverUserName', contactName);
        form.setFieldValue('receiverUserTel', mobile);
        form.setFieldValue('receiverUserAddress', detailAddress);

        if (!isNil(addressId)) {
          addressReceiverCascaderRef?.current?.onManualTriggerEcho(key);
        } else {
          addressReceiverCascaderRef?.current?.onManualTriggerEcho([]);
        }
      }
    },
    [form, queryWarehouseLogisticsInfo],
  );

  /**
   * @description: 给选择商品查询改仓库下的成本单价，并且就算成本金额（数量*单价）
   * 1、获取选择的商品信息（skuIdList）
   * 2、获取单据时间和仓库ID、根据skuIdList查询成本单价
   * 3、查询到的数据建立Map集合、查找并且修改数据
   * @param {BasicPurchaseBillDetailListDTO[]} list 选择的商品
   *  @param {boolean} isAddGoods 是否是添加商品
   * @return {BasicPurchaseBillDetailListDTO[]} goodsDataInfo
   */
  const setGoodsListCostAmountTotalAmountNumber = useCallback(
    async (
      list: TransferBillDetailListVO[],
      isAddGoods: boolean,
      isImport?: boolean,
    ) => {
      if (list.length) {
        const skuIdList = list
          .map((v) => v.skuId)
          .filter((skuId) => skuId !== undefined); // 过滤掉 undefined

        const { billDateTime, inWarehouseId: warehouseIdLabelInValue } =
          form.getFieldsValue();
        const inWarehouseId = warehouseIdLabelInValue?.value;

        //单据时间和仓库必选
        if (isNil(billDateTime) || isNil(inWarehouseId)) {
          if (isNil(inWarehouseId)) {
            setGoodsListCostAmountTotalAmountNull(list, isAddGoods);
          }
          // 如果是导入，此时没有选择仓库或者时间，那么这里的价格类型应该是自动修改
          let newList: TransferBillDetailListVO[] = [];
          if (isImport) {
            newList = list.map((v) => {
              return {
                ...v,
                //需要根据当前的成本单价是否有值来决定 手动修改还是自动设置
                costAmountSetType: isNil(v.costAmount)
                  ? CostAmountSetType['自动设置']
                  : CostAmountSetType['手动设置'],
              };
            });
          } else {
            newList = list;
          }

          return isAddGoods ? [...dataSource, ...newList] : newList;
        }

        const params = {
          skuIdList,
          warehouseId: inWarehouseId,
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
            // 如果是导入的，先看导入的价格有没有，没有就取仓库的，有就取自己的
            const importedCostAmount = item.costAmount ?? null;
            let costAmount =
              importedCostAmount ?? costAmountMap.get(item.skuId) ?? null;
            const num = item.num ?? null;
            if (!isImport) {
              costAmount = costAmountMap.get(item.skuId) || null;
            }

            let totalCostAmount = null;
            if (!isNil(costAmount) && !isNil(num)) {
              totalCostAmount = calculateTotalAmount(
                Number(num),
                Number(costAmount),
              );
            }

            //导入的商品定义为自动设置，切换仓库不改变价格
            if (isImport) {
              return {
                ...item,
                costAmount,
                totalCostAmount,
                costAmountSetType: isNil(importedCostAmount)
                  ? CostAmountSetType['自动设置']
                  : CostAmountSetType['手动设置'],
              } as TransferBillDetailListVO;
            }

            if (item.costAmountSetType === CostAmountSetType['手动设置']) {
              return item;
            } else {
              return {
                ...item,
                costAmount,
                totalCostAmount,
                costAmountSetType: CostAmountSetType['自动设置'],
              } as TransferBillDetailListVO;
            }
          });

          const finalGoodsData = isAddGoods
            ? [...dataSource, ...goodsDataInfo]
            : goodsDataInfo;

          if (!isImport) {
            // 导入的情况，onSelectedGoods方法中已经处理了，这里就不处理了
            // 非导入情况才处理
            batchSetRevealWhileEditing(finalGoodsData, 'uid', false);
          }

          return finalGoodsData;
        }
      }
    },
    [
      form,
      getInventoryInfoQuerySkuCostAmount,
      dataSource,
      setGoodsListCostAmountTotalAmountNull,
      batchSetRevealWhileEditing,
    ],
  );

  /**
   * @description: 过滤重复商品(根据商品的规格编码+商品编码)
   * @param {BasicGoodsPageSkuDTO[]} list 选择的商品
   * @param {InventoryCheckGoodsDetailDTO[]} dataSource 已选商品
   * @return {BasicGoodsPageSkuDTO[]} 过滤后的商品列表
   */
  const filterListBySkuId = useCallback(
    (list: BasicGoodsPageSkuDTO[], dataSource: TransferBillDetailListVO[]) => {
      const existingKeys = new Set(
        dataSource.map((item) => item.goodsId + item.skuId),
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
      let filterListBySku: BasicGoodsPageSkuDTO[] = [];
      if (!isImport) {
        filterListBySku = filterListBySkuId(list, dataSource);
        if (filterListBySku.length === 0) {
          return;
        }
      } else {
        filterListBySku = list;
      }

      const flatList = onFlatList(
        filterListBySku,
      ) as TransferBillDetailListVO[];

      if (isImport) {
        // 导入进来的如果填了成本单价，要正常显示
        const hasCostPriceList = flatList?.filter(
          (item) => !isNil(item.costAmount),
        );
        batchSetRevealWhileEditing(hasCostPriceList, 'uid', true);
      }

      const newList = flatList?.map((item) => {
        return {
          resourceRowId: item.rowIndex,
          uid: item.uid,
          goodsId: item.goodsId, //商品id
          skuId: item.id, //规格id
          goodsName: item.goodsName, //商品名称
          goodsCode: item.goodsNo, //商品编码
          skuName: item.goodsSkuName, //规格名称
          skuCode: item.goodsSkuNo, //规格编码
          pricingPrice: item.price || item.pricingPrice, // 定价
          isbn: item.isbn, // isbn
          publisherName: item.publisherName, // 出版社
          brandName: item.brandName, // 品牌
          num: item.num || undefined, //数量
          costAmount: item.costAmount || null,
          totalCostAmount:
            !isNil(item.costAmount) && !isNil(item.num)
              ? calculateTotalAmount(item.num, item.costAmount)
              : null,
          remark: item.remark || null, //备注
          costAmountSetType: isImport
            ? CostAmountSetType['手动设置']
            : CostAmountSetType['自动设置'],
        };
      }) as unknown as TransferBillDetailListVO[];

      /**校验添加商品后判断单据是否会超过最大限制  */
      if (!checkAfterSelected(newList?.length)) {
        return;
      }

      const data =
        (await setGoodsListCostAmountTotalAmountNumber(newList, true, true)) ||
        [];
      if (!isImport) {
        setGoodsList(data);
      }

      return data;
    },
    [
      batchSetRevealWhileEditing,
      checkAfterSelected,
      dataSource,
      filterListBySkuId,
      onFlatList,
      setGoodsList,
      setGoodsListCostAmountTotalAmountNumber,
    ],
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
        const data = await setGoodsListCostAmountTotalAmountNumber(
          dataSource,
          false,
        );
        if (data) {
          setGoodsList(data);
        }
      }
      // 仓库发生变化
      if ('inWarehouseId' in values) {
        const data = await setGoodsListCostAmountTotalAmountNumber(
          dataSource,
          false,
        );
        if (data) {
          setGoodsList(data);
        }

        await handleSetFormPersonInfo(2);
      }

      /**业务员改变查询所属部门信息 */
      onSalesManChange(values);
    },
    [
      dataSource,
      handleSetFormPersonInfo,
      onSalesManChange,
      setGoodsList,
      setGoodsListCostAmountTotalAmountNumber,
    ],
  );

  /**删除商品 */
  const handleDelete = useCallback(
    (row: TransferBillDetailListVO) => {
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

      const updateDataSource = dataSource.map((v) => {
        if (name === 'costAmount') {
          return {
            ...v,
            [name]: value,
            costAmountSetType: CostAmountSetType['手动设置'],
          };
        }
        return {
          ...v,
          [name]: value,
        };
      });

      const newGoodsList = updateDataSource.map((v) => {
        if (!isNil(v.num) && !isNil(v.costAmount)) {
          const updatedItem = {
            ...v,
            totalCostAmount: calculateTotalAmount(
              Number(v.num),
              Number(v.costAmount),
            ),
          };

          return updatedItem;
        } else {
          return v;
        }
      });
      setGoodsList(newGoodsList);
    },
    [batchSetRevealWhileEditing, dataSource, setGoodsList],
  );

  const getBillStatus = useMemo(
    () => (isDraft: boolean) => {
      if (detailInfo?.inExtOriginalId) {
        return detailInfo.billStatus;
      }
      return isDraft
        ? DockingCloudWHBillStatusType['草稿']
        : DockingCloudWHBillStatusType['已确认']; // 草稿箱=1，直接保存=2
    },
    [detailInfo],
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
        const values = form.getFieldsValue();

        if (values) {
          const {
            departmentId,
            billDateTime,
            goodsList = [],
            receiverAddressId,
            ...rest
          } = values;
          const [receiverProvince, receiverCity, receiverArea, receiverTown] =
            receiverAddressId ?? [];
          const receiverLastAddressId = receiverAddressId?.length
            ? receiverAddressId[receiverAddressId.length - 1].value
            : undefined;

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
            receiverProvince: receiverProvince?.label,
            receiverCity: receiverCity?.label,
            receiverArea: receiverArea?.label,
            receiverTown: receiverTown?.label,
            receiverLastAddressId,
            billStatus: getBillStatus(isDraft),
            businessType: BillBusinessType.其他入库单其他入库,
            billType: BillTypeEnum.其他入库单,
            departmentId: departmentIdValue,
            billDateTime: billDateTime
              ? formatDateAndTime(billDateTime)
              : undefined,
            id,
            ...formatLabelInValueSaveParams(values),
          };

          const filteredParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v !== undefined),
          );

          return filteredParams;
        }
      } catch (error) {
        return null;
      }
    },
    [id, form, onRestoreList, getBillStatus],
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
          openTab(routerMap.otherInWarehouseDetail.route, {
            search: { id: receiptId, ignoreAuth: true },
          });
        }
      }
    },
    [addPurchaseBill, editPurchaseBill, closeAndRefreshPrevTab, id, openTab],
  );

  const handleIsQimenOwnerWarehouse = useCallback(async () => {
    const { inWarehouseId: warehouseIdLabelInValue } = form.getFieldsValue();
    const inWarehouseId = warehouseIdLabelInValue?.value;
    if (isNil(inWarehouseId)) {
      return false;
    }

    const res = await isQimenOwnerWarehouse({ id: inWarehouseId });
    if (res.success && res?.data) {
      return res.data;
    } else {
      return false;
    }
  }, [form, isQimenOwnerWarehouse]);

  /**前置条件校验都通过后再去校验单据编号*/
  const handleCheckBillNoRepeat = useCallback(
    async (values: CommonRecord) => {
      /**业务类型 */
      const businessType = BillBusinessType.其他入库单其他入库;
      /**单据编号 */
      const { billNo } = form.getFieldsValue();
      if (businessType && billNo) {
        const params = {
          id,
          businessType,
          billNo,
          billType: BillTypeEnum.其他入库单,
        };
        const res = await checkBillNoRepeated(params);
        if (res.success && res.data) {
          const { continues, continuesResultList } = res.data;
          if (continues && !continuesResultList?.length) {
            //校验通过直接保存（弹窗来表示云仓）
            const isYunCloud = await handleIsQimenOwnerWarehouse();

            if (isYunCloud && !detailInfo?.inExtOriginalId) {
              Modal.confirm({
                title: '提示',
                content: '该仓库为云仓仓库，单据将推送云仓',
                okText: '推送云仓',
                onOk: () => {
                  void handleFinish({
                    ...values,
                    billStatus: DockingCloudWHBillStatusType['待云仓处理'],
                  });
                },
              });
            } else {
              void handleFinish(values);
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
    [
      form,
      id,
      detailInfo?.inExtOriginalId,
      checkBillNoRepeated,
      handleIsQimenOwnerWarehouse,
      handleFinish,
    ],
  );

  const handleCheck = useCallback(
    async (params: any) => {
      const res = await saveBeforeCheck({ ...params });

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

  /**单据保存 */
  const handleReceiptSave = useCallback(
    async (isDraft = false) => {
      const values = await handleFormatValues(isDraft);

      if (values) {
        if (isDraft) {
          // 直接保存为草稿状态
          void handleFinish(values);
        } else {
          void handleCheck(values);
        }
      }
    },
    [handleFormatValues, handleFinish, handleCheck],
  );

  /**继续保存 */
  const handleSaveContinue = useCallback(
    async (list?: Partial<NewResultGoodsDTO>[]) => {
      const values: any = await handleFormatValues(false);
      if (list?.length && values.transferBillDetailList) {
        // 将填入的固定成本设置进商品明细里面
        list?.forEach((item) => {
          // 行号转换成索引
          const handWriteCostPrice = item.handWriteCostPrice;
          const rowIndex = item.rowNo ? +item.rowNo - 1 : -1;

          if (rowIndex >= 0 && !isNil(handWriteCostPrice)) {
            values.transferBillDetailList[rowIndex].costAmount =
              handWriteCostPrice;
            values.transferBillDetailList[rowIndex].totalCostAmount = (
              handWriteCostPrice * values.transferBillDetailList[rowIndex].num
            ).toFixed(2);
            values.transferBillDetailList[rowIndex].handWriteCostPrice =
              item.handWriteCostPrice;
          }
        });
        setGoodsList(values.transferBillDetailList);
      }

      void handleCheckBillNoRepeat(values);
    },
    [setGoodsList, handleFormatValues, handleCheckBillNoRepeat],
  );

  /**单据新增 */
  const handleReceiptAdd = useCallback(() => {
    closeAndRefreshPrevTab();
    openTab(routerMap.otherInWarehouseAdd.route);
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

  const getHasExistGoodsAndNotHasExistGoods = useCallback(
    (list: TransferBillDetailListVO[]) => {
      const listMap = new Map<string, TransferBillDetailListVO>();
      const notHasExistGoods: TransferBillDetailListVO[] = [];
      let hasExistGoods: TransferBillDetailListVO[] = [];

      // 创建 listMap，存储 list 中每个项的 key
      list.forEach((item) => {
        const key = `${item.skuId}_${item.goodsId}`;
        listMap.set(key, item);
      });

      // 遍历 dataSource，匹配 listMap 中的项
      hasExistGoods = dataSource.map((v) => {
        const key = `${v.skuId}_${v.goodsId}`;
        const matchedItem = listMap.get(key);
        listMap.delete(key);
        if (matchedItem) {
          return {
            ...v, // 创建一个新对象，保留 v 的原有属性
            costAmount: matchedItem.costAmount,
            num: matchedItem.num,
            totalCostAmount:
              !isNil(matchedItem.costAmount) && !isNil(matchedItem.num)
                ? calculateTotalAmount(matchedItem.num, matchedItem.costAmount)
                : null,
            remark: matchedItem.remark,
            costAmountSetType: isNil(matchedItem.costAmount)
              ? CostAmountSetType['自动设置']
              : CostAmountSetType['手动设置'],
          };
        } else {
          return v; // 如果没有匹配项，直接返回原数据
        }
      });

      // listMap 中剩余的项就是 notHasExistGoods
      listMap.forEach((value) => {
        const { costAmount } = value;
        notHasExistGoods.push({
          ...value,
          costAmountSetType: isNil(costAmount)
            ? CostAmountSetType['自动设置']
            : CostAmountSetType['手动设置'],
        });
      });

      return { hasExistGoods, notHasExistGoods };
    },
    [dataSource],
  );

  /** 导入商品 */
  const getImportGoodsList = useCallback(
    async (list: BasicGoodsPageSkuDTO[]) => {
      const selectedList = await onSelectedGoods(list, true);

      if (selectedList?.length && !dataSource.length) {
        // 如果 dataSource 为空且 selectedList 有值，直接设置 selectedList
        setGoodsList(selectedList);
      } else if (selectedList?.length && dataSource.length) {
        // 如果 selectedList 和 dataSource 都有数据，处理已有数据并合并
        const { hasExistGoods, notHasExistGoods } =
          getHasExistGoodsAndNotHasExistGoods(selectedList);
        setGoodsList([...hasExistGoods, ...notHasExistGoods]);
      } else {
        // selectedList为空时（导入失败），保留现有的 数据
        setGoodsList([...dataSource]);
      }
    },
    [
      dataSource,
      getHasExistGoodsAndNotHasExistGoods,
      onSelectedGoods,
      setGoodsList,
    ],
  );

  const handleDeleteRow = useCallback(() => {
    setGoodsList([]);
  }, [setGoodsList]);

  return {
    ...props,
    isDetail,
    isEdit,
    isQimenOrder,
    form,
    rules,
    dataSource,
    editableTableRef,
    billNoRepeatRef,
    saveFailedReasonModalRef,
    addressReceiverCascaderRef,
    checkAddGoodsMaxNumRule,
    departmentOptions,
    detailLoading,
    detailInfo,
    getImportGoodsList,
    checkBeforeClick,
    checkAfterSelected,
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
    handleDeleteRow,
    getInventoryCheckQueryDetail,
  };
};
