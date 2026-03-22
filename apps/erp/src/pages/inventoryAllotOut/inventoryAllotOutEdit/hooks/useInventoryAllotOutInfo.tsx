import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  Button,
  Flex,
  Form,
  Modal,
  msgError,
  msgSuccess,
  useAppContext,
  type EditableTableRef,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import {
  formatDateAndTime,
  mobileRegexp,
  retainNumberTwoDecimal,
  type CommonRecord,
} from '@slt/base-utils';
import {
  basicBillNoGeneratorGen,
  basicWarehouseIsQimenOwnerWarehouse,
  basicWarehouseQueryWarehouseLogisticsInfo,
  billBillNoRepeated,
  billTransferBillCheckCreateOrUpdate,
  billTransferBillCreate,
  billTransferBillQuery,
  billTransferBillUpdate,
  inventoryInfoQuerySkuCostAmount,
  tmsUserLogisticsSearchInputMore,
  type BasicGoodsPageSkuDTO,
  type LossSpillBillCreateUpdateParams,
  type TransferBillDetailListVO,
} from '@slt/services';

import type { SaveFailedReasonModalRef } from '@/components/biz/receipt/saveFailedReasonModal/types';
import {
  useAddressEcho,
  useCreateBillNo,
  useQueryDepartmentBySalesManId,
  useTableExpandSubList,
} from '@/hooks/bizHooks';

import type { NewResultGoodsDTO } from '@/components/biz/receipt/types';
import { useOpenTab } from '@/hooks/useOpenTab';
import { CostAmountSetType } from '@/pages/inventoryReportOverflow/type';
import { routerMap } from '@/router/routerMap';
import { useActions } from '@/store/system';
import {
  useDepartments,
  useEditableTableValidatorRules,
  type AddressCascaderRef,
} from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  BillBusinessType,
  BillTypeEnum,
  DockingCloudWHBillStatusType,
} from '@slt/utils';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import {
  AllotType,
  OrderStatus,
  ShippingMethod,
  type FormAddEditDetailValues,
  type InventoryCheckInfoProps,
} from '../../type';
import {
  formatLabelInValueEchoParams,
  formatLabelInValueSaveParams,
} from '@/utils/bill';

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

export const useInventoryReportLossInfo = (props: InventoryCheckInfoProps) => {
  const { id, type } = props;
  /**商品明细数据 */
  const [dataSource, setDataSource] = useState<TransferBillDetailListVO[]>([]);
  /**单个单据详情 */
  const [detailInfo, setDetailInfo] =
    useState<Partial<LossSpillBillCreateUpdateParams>>();
  const [detailLoading, setDetailLoading] = useState(true);
  /**是否是云仓 */
  const [isWarehouse, setIsWarehouse] = useState({
    inWarehouseId: false,
    outWarehouseId: false,
  });
  const isDetailCloudWarehouse =
    isWarehouse?.inWarehouseId || isWarehouse?.outWarehouseId;
  /**交货信息动态表单 */
  const [formDeliveryColumns, setFormDeliveryColumns] = useState<
    FormItemConfigDTO[]
  >([
    {
      key: 'shippingMethod',
      type: 'select',
      fieldProps: {
        allowClear: true,
        options: [
          { label: '物流发货', value: 1 },
          { label: '自提', value: 2 },
          { label: '上门取件', value: 3 },
        ],
      },
      formItemProps: {
        label: '交货方式',
        name: 'shippingMethod',
      },
    },
  ]);

  /**手机号码校验 */
  const [telNumber, setTelNumber] = useState({
    validateStatus: '',
    help: '',
  });

  const saveFailedReasonModalRef = useRef<SaveFailedReasonModalRef>(null);
  const billNoRepeatRef = useRef<string | null>(null);
  const editableTableRef = useRef<EditableTableRef>(null);
  const [form] = Form.useForm<FormAddEditDetailValues>();
  const addressSendCascaderRef = useRef<AddressCascaderRef>(null);
  const addressReceiverCascaderRef = useRef<AddressCascaderRef>(null);

  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();
  const { openTab } = useOpenTab();
  const { authIds } = useAppContext();
  const { initReceiptNumber } = useCreateBillNo({
    request: basicBillNoGeneratorGen,
    needCreate: !id, //新增时需要自动生成
    businessType: BillBusinessType.调拨单出库,
    form,
    billNoFormItemName: 'billNo',
  });

  const { queryAddressIds } = useAddressEcho({ labelInValue: true });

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

  const { mutate: isQimenOwnerWarehouse } = useMutation(
    basicWarehouseIsQimenOwnerWarehouse,
  );

  const { mutate: queryWarehouseLogisticsInfo } = useMutation(
    basicWarehouseQueryWarehouseLogisticsInfo,
  );

  /**部门信息 */
  const { departmentOptions } = useDepartments();

  /**业务员改变后查询对应部门信息 */
  const { onSalesManChange } = useQueryDepartmentBySalesManId({
    form,
  });

  const { tableRowClassName, onFlatList, onRestoreList } =
    useTableExpandSubList<TransferBillDetailListVO>({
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
    // 单据数据有外部单号，表示推送奇门的单子
    // NOTE: 如果是已取消，外部单号会被清空，目前的业务逻辑不影响
    return !!detailInfo?.outExtOriginalId || !!detailInfo?.inExtOriginalId;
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
    await initReceiptNumber(BillBusinessType.调拨单出库);
  }, [initReceiptNumber]);

  const getAddressByLastId = useCallback(
    async (latId: string | undefined) => {
      if (!isNil(latId)) {
        return (await queryAddressIds(latId)) || [];
      } else {
        return [];
      }
    },
    [queryAddressIds],
  );

  const getFormDeliveryColumns = useCallback(
    (shippingMethod: number | undefined) => {
      const commonColumns = [
        {
          key: 'shippingMethod',
          type: 'select',
          fieldProps: {
            allowClear: true,
            options: [
              { label: '物流发货', value: 1 },
              { label: '自提', value: 2 },
              { label: '上门取件', value: 3 },
            ],
          },
          formItemProps: {
            label: '交货方式',
            name: 'shippingMethod',
          },
        },
      ];

      if (shippingMethod === ShippingMethod['物流发货']) {
        // 如果选择物流发货，添加物流公司和物流单号
        const additionalColumns = [
          {
            key: 'logisticsCompanyId',
            type: 'logisticsCompanySelect',
            fieldProps: {
              placeholder: '请选择物流公司',
              allowClear: true,
              labelInValue: true,
              fieldNames: { label: 'label', value: 'value' },
              request: tmsUserLogisticsSearchInputMore,
              params: { enable: true },
            },
            formItemProps: {
              label: '物流公司',
              name: 'logisticsCompanyId',
            },
          },
          {
            key: 'logisticsNo',
            type: 'input',
            formItemProps: {
              label: '物流单号',
              name: 'logisticsNo',
            },
            fieldProps: {
              maxLength: 50,
            },
          },
        ];
        setFormDeliveryColumns([...commonColumns, ...additionalColumns]);
      } else {
        setFormDeliveryColumns(commonColumns);
      }
    },
    [setFormDeliveryColumns],
  );

  /**
   * @description: 判断是否为云仓
   * @param {string} warehouseId
   * @return {boolean}
   */
  const handleIsQimenOwnerWarehouse = useCallback(
    async (warehouseId: 'inWarehouseId' | 'outWarehouseId') => {
      const formValues = form.getFieldsValue();
      // 获取相应字段的值
      const getFormWarehouseId = formValues[warehouseId]?.value;

      if (isNil(getFormWarehouseId)) {
        return false;
      }

      const res = await isQimenOwnerWarehouse({ id: getFormWarehouseId });
      if (res.success && res?.data) {
        return res.data;
      } else {
        return false;
      }
    },
    [form, isQimenOwnerWarehouse],
  );

  /**初始清空下判断出入库云仓的状态 */
  const initIsQimenOwnerWarehouse = useCallback(
    async (
      inWareHouseId: string | undefined,
      outWareHouse: string | undefined,
    ) => {
      let inHouse = false;
      let outHouse = false;
      if (!isNil(inWareHouseId)) {
        const res = await isQimenOwnerWarehouse({ id: inWareHouseId });
        if (res?.data) {
          inHouse = res.data;
        }
      }

      if (!isNil(outWareHouse)) {
        const res = await isQimenOwnerWarehouse({ id: outWareHouse });
        if (res?.data) {
          outHouse = res.data;
        }
      }

      setIsWarehouse({ inWarehouseId: inHouse, outWarehouseId: outHouse });
    },
    [isQimenOwnerWarehouse, setIsWarehouse],
  );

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
          receiverLastAddressId,
          sendLastAddressId,
          shippingMethod,
          outWarehouseId,
          inWarehouseId,
          ...rest
        } = res.data;
        const sendAddress = await getAddressByLastId(sendLastAddressId);
        const receiverAddress = await getAddressByLastId(receiverLastAddressId);
        await initIsQimenOwnerWarehouse(inWarehouseId, outWarehouseId);
        //判断收获类型
        getFormDeliveryColumns(shippingMethod);

        const goodsList = onFlatList(
          transferBillDetailList,
        ) as TransferBillDetailListVO[];
        const values: CommonRecord = {
          billNo,
          billStatus,
          remark,
          shippingMethod,
          departmentId: wholeDepartmentId,
          billDateTime: billDateTime ? dayjs(billDateTime) : undefined,
          goodsList: transferBillDetailList,
          sendAddressId: sendAddress,
          receiverAddressId: receiverAddress,
          ...rest,
          ...formatLabelInValueEchoParams(res.data),
        };
        setGoodsList(goodsList);
        setDetailInfo(values);
      }

      setDetailLoading(false);
    },
    [
      getFormDeliveryColumns,
      onFlatList,
      setGoodsList,
      setDetailInfo,
      getAddressByLastId,
      initIsQimenOwnerWarehouse,
      queryPurchaseBillDetail,
    ],
  );

  useEffect(() => {
    id && getInventoryCheckQueryDetail(id);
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

  /**
   * @description: 给选择商品查询改仓库下的成本单价，并且就算成本金额（数量*单价）
   * 1、获取选择的商品信息（skuIdList）
   * 2、获取单据时间和仓库ID、根据skuIdList查询成本单价
   * 3、查询到的数据建立Map集合、查找并且修改数据
   * @param {TransferBillDetailListVO[]} list 选择的商品
   *  @param {boolean} isAddGoods 是否是添加商品
   * @return {TransferBillDetailListVO[]} goodsDataInfo
   */
  const setGoodsListCostAmountTotalAmountNumber = useCallback(
    async (list: TransferBillDetailListVO[], isAddGoods: boolean) => {
      if (list.length) {
        const skuIdList = list.map((v) => v.skuId);
        const { billDateTime, outWarehouseId: warehouseIdLabelInValue } =
          form.getFieldsValue();
        const warehouseId = warehouseIdLabelInValue?.value;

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
            } as TransferBillDetailListVO;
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
    async (list: BasicGoodsPageSkuDTO[]) => {
      //选过的商品需要过滤
      const filterListBySku = filterListBySkuId(list, dataSource);
      if (filterListBySku.length === 0) {
        return;
      }

      const flatList = onFlatList(
        filterListBySku,
      ) as TransferBillDetailListVO[];

      const newList = flatList?.map((item) => {
        return {
          rowId: item.rowIndex,
          uid: item.uid,
          goodsId: item.goodsId, //商品id
          skuId: item.id, //规格id
          goodsName: item.goodsName, //商品名称
          goodsCode: item.goodsNo, //商品编码
          skuName: item.goodsSkuName, //规格名称
          skuCode: item.goodsSkuNo, //规格编码
          pricingPrice: item.price, // 定价
          isbn: item.isbn, // isbn
          publisherName: item.publisherName, // 出版社
          brandName: item.brandName, // 品牌
          num: undefined, //数量
          costAmount: undefined,
          totalCostAmount: undefined,
          remark: undefined,
          costAmountSetType: CostAmountSetType['自动设置'],
        };
      }) as unknown as TransferBillDetailListVO[];

      await setGoodsListCostAmountTotalAmountNumber(newList, true);
    },
    [
      dataSource,
      filterListBySkuId,
      onFlatList,
      setGoodsListCostAmountTotalAmountNumber,
    ],
  );

  const judgeOutWarehouseIdEqualInWarehouseId = useCallback(() => {
    const {
      outWarehouseId: outWarehouseIdLabelInValue,
      inWarehouseId: inWarehouseIdLabelInValue,
    } = form.getFieldsValue();
    const outWarehouseId = outWarehouseIdLabelInValue?.value;
    const inWarehouseId = inWarehouseIdLabelInValue?.value;
    if (isNil(outWarehouseId) && isNil(inWarehouseId)) {
      return false;
    }
    return outWarehouseId === inWarehouseId;
  }, [form]);

  /**
   * @description:
   * @param {string} warehouseId
   * @param {number} type
   */
  const handleSetFormPersonInfo = useCallback(
    async (warehouseId: 'inWarehouseId' | 'outWarehouseId', type: number) => {
      const formValues = form.getFieldsValue();
      // 获取相应字段的值
      const id = formValues[warehouseId]?.value;
      if (isNil(id)) {
        return;
      }

      const res = await queryWarehouseLogisticsInfo({ id, type });
      if (res?.data) {
        const { contactName, mobile, addressId, addressName, detailAddress } =
          res.data;

        const key = [{ label: addressName, value: addressId }];
        const isOutWarehouse = warehouseId === 'outWarehouseId';
        const fields = {
          [isOutWarehouse ? 'sendUserName' : 'receiverUserName']: contactName,
          [isOutWarehouse ? 'sendUserTel' : 'receiverUserTel']: mobile,
          [isOutWarehouse ? 'sendUserAddress' : 'receiverUserAddress']:
            detailAddress,
        };

        form.setFieldsValue(fields);

        const addressCascaderRef = isOutWarehouse
          ? addressSendCascaderRef
          : addressReceiverCascaderRef;

        if (!isNil(addressId)) {
          addressCascaderRef?.current?.onManualTriggerEcho(key);
        } else {
          addressCascaderRef?.current?.onManualTriggerEcho([]);
        }
      }
    },
    [form, queryWarehouseLogisticsInfo],
  );
  const telPhoneNumberRex = useCallback(
    (telNumber: string) => {
      let tel: any = {
        validateStatus: '',
        help: '',
      };
      if (!isNil(telNumber)) {
        if (mobileRegexp.test(telNumber)) {
          tel = {
            validateStatus: '',
            help: '',
          };
        } else {
          tel = {
            validateStatus: 'error',
            help: '手机号格式不正确',
          };
        }
      }

      setTelNumber(tel);
    },
    [setTelNumber],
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

      //调拨出仓库变化
      if ('outWarehouseId' in values) {
        // 判断调拨出库和入库的仓库是否一样
        const isEqual = judgeOutWarehouseIdEqualInWarehouseId();
        if (isEqual) {
          // TODO:提示优化
          msgError('调入仓和调出仓不能相同');
          // return;
        }

        // 判断是否为云仓
        const outWarehouseId =
          await handleIsQimenOwnerWarehouse('outWarehouseId');

        setIsWarehouse({ ...isWarehouse, outWarehouseId });

        await handleSetFormPersonInfo('outWarehouseId', 1);
        await setGoodsListCostAmountTotalAmountNumber(dataSource, false);
      }

      // 调拨入库仓库变化
      if ('inWarehouseId' in values) {
        // 判断调拨出库和入库的仓库是否一样
        const isEqual = judgeOutWarehouseIdEqualInWarehouseId();
        if (isEqual) {
          msgError('调入仓和调出仓不能相同');
          // return;
        }

        // 判断是不是云仓,是云仓收货消息必填
        const inWarehouseId =
          await handleIsQimenOwnerWarehouse('inWarehouseId');
        setIsWarehouse({ ...isWarehouse, inWarehouseId });

        await handleSetFormPersonInfo('inWarehouseId', 2);
      }

      // 交货信息
      if ('shippingMethod' in values) {
        getFormDeliveryColumns(values['shippingMethod']);
      }

      if ('receiverUserTel' in values) {
        telPhoneNumberRex(values['values']);
      }

      /**业务员改变查询所属部门信息 */
      onSalesManChange(values);
    },
    [
      onSalesManChange,
      setGoodsListCostAmountTotalAmountNumber,
      dataSource,
      judgeOutWarehouseIdEqualInWarehouseId,
      handleIsQimenOwnerWarehouse,
      isWarehouse,
      handleSetFormPersonInfo,
      getFormDeliveryColumns,
      telPhoneNumberRex,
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
      const updateDataSource = dataSource.map((v) => ({
        ...v,
        [name]: value,
      }));
      const { outWarehouseId: outWarehouseIdLabelInValue } =
        form.getFieldsValue();
      const warehouseId = outWarehouseIdLabelInValue?.value;
      if (warehouseId) {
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
    },
    [form, dataSource, setGoodsList],
  );

  const getBillStatus = useCallback(
    (status: OrderStatus, isDraft: boolean) => {
      if (status === OrderStatus['已取消']) {
        return OrderStatus['已取消'];
      } else if (detailInfo?.outExtOriginalId || detailInfo?.inExtOriginalId) {
        return detailInfo.billStatus;
      } else {
        return isDraft
          ? DockingCloudWHBillStatusType['草稿']
          : DockingCloudWHBillStatusType['已确认'];
      }
    },
    [
      detailInfo?.billStatus,
      detailInfo?.inExtOriginalId,
      detailInfo?.outExtOriginalId,
    ],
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
            sendAddressId,
            billStatus,
            ...rest
          } = values;

          const transferBillDetailList = onRestoreList(
            goodsList,
            'resourceRowId',
          );

          const departmentIdValue = departmentId?.length
            ? departmentId[departmentId?.length - 1]
            : undefined;

          const [sendProvince, sendCity, sendArea, sendTown] =
            sendAddressId ?? [];
          const sendLastAddressId = sendAddressId?.length
            ? sendAddressId[sendAddressId.length - 1].value
            : undefined;

          const [receiverProvince, receiverCity, receiverArea, receiverTown] =
            receiverAddressId ?? [];
          const receiverLastAddressId = receiverAddressId?.length
            ? receiverAddressId[receiverAddressId.length - 1].value
            : undefined;

          const params = {
            ...rest,
            transferBillDetailList,
            billStatus: getBillStatus(billStatus, isDraft), // 草稿箱=1，直接保存=2,取消=3
            businessType: BillBusinessType.调拨单出库,
            departmentId: departmentIdValue,
            billDateTime: billDateTime
              ? formatDateAndTime(billDateTime)
              : undefined,
            id,
            receiverProvince: receiverProvince?.label,
            receiverCity: receiverCity?.label,
            receiverArea: receiverArea?.label,
            receiverTown: receiverTown?.label,
            receiverLastAddressId,
            sendProvince: sendProvince?.label,
            sendCity: sendCity?.label,
            sendArea: sendArea?.label,
            sendTown: sendTown?.label,
            sendLastAddressId,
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
    [form, onRestoreList, getBillStatus, id],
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
          openTab(routerMap.inventoryAllotOutDetail.route, {
            search: { id: receiptId, ignoreAuth: true },
          });
        }
      }
    },
    [addPurchaseBill, editPurchaseBill, closeAndRefreshPrevTab, id, openTab],
  );

  const convertToDecimal = (isWarehouse: {
    inWarehouseId: boolean;
    outWarehouseId: boolean;
  }) => {
    const { inWarehouseId, outWarehouseId } = isWarehouse;

    // 将布尔值转换为二进制字符串
    const binaryString = `${outWarehouseId ? '1' : '0'}${inWarehouseId ? '1' : '0'}`;

    // 将二进制字符串转换为十进制
    return parseInt(binaryString, 2) as AllotType;
  };

  const createModal = useCallback(
    (content: string, onOk: () => void) => {
      const modal = Modal.confirm({
        title: '温馨提示',
        content,
        footer: (
          <>
            <Flex gap={4} justify="flex-end">
              {/* 自定义取消按钮 */}
              <Button type="default" onClick={() => modal.destroy()}>
                取消
              </Button>
              {/* 自定义OK按钮 */}
              {authIds?.includes('2155') ? (
                <Button
                  type="primary"
                  authId="2155"
                  onClick={() => {
                    onOk();
                    modal.destroy();
                  }}
                >
                  推送云仓
                </Button>
              ) : null}
            </Flex>
          </>
        ),
      });

      return modal;
    },
    [authIds],
  );

  /**前置条件校验都通过后再去校验单据编号*/
  const handleCheckBillNoRepeat = useCallback(
    async (values: CommonRecord) => {
      /**业务类型 */
      const businessType = BillBusinessType.调拨单出库;
      /**单据编号 */
      const { billNo } = form.getFieldsValue();
      if (businessType && billNo) {
        const params = {
          id,
          businessType,
          billNo,
          billType: BillTypeEnum.调拨出库单,
        };
        const res = await checkBillNoRepeated(params);
        if (res.success && res.data) {
          const { continues, continuesResultList } = res.data;
          if (continues && !continuesResultList?.length) {
            //校验通过直接保存（弹窗来表示云仓）

            if (detailInfo?.outExtOriginalId || detailInfo?.inExtOriginalId) {
              void handleFinish(values);
              return;
            }

            switch (convertToDecimal(isWarehouse)) {
              case AllotType['出入库都不是云仓']:
                handleFinish(values);
                break;
              case AllotType['入库为云仓']:
                createModal('入库仓库为云仓仓库,保存将推送云仓入库。', () =>
                  handleFinish({
                    ...values,
                    billStatus: OrderStatus['待云仓处理'],
                  }),
                );
                break;
              case AllotType['出库为云仓']:
                createModal('出库仓库为云仓仓库,保存将推送云仓出库。', () =>
                  handleFinish({
                    ...values,
                    billStatus: OrderStatus['待云仓处理'],
                  }),
                );
                break;
              case AllotType['出入库都为云仓']:
                createModal(
                  '出入库仓库为云仓仓库，保存将推送云仓出库,云仓出库后，自动推送云仓进行入库',
                  () =>
                    handleFinish({
                      ...values,
                      billStatus: OrderStatus['待云仓处理'],
                    }),
                );
                break;
              default:
                handleFinish(values);
                break;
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
      checkBillNoRepeated,
      detailInfo?.outExtOriginalId,
      isWarehouse,
      handleFinish,
      createModal,
    ],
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
            values.transferBillDetailList[rowIndex].handWriteCostPrice =
              item.handWriteCostPrice;
            values.transferBillDetailList[rowIndex].costAmountSetType =
              CostAmountSetType['手动设置'];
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
    openTab(routerMap.inventoryAllotOutAdd.route);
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
    isWarehouse,
    telNumber,
    addressSendCascaderRef,
    addressReceiverCascaderRef,
    form,
    formDeliveryColumns,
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
    isDetailCloudWarehouse,
  };
};
