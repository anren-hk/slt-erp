import { useCallback, useRef, useState, useMemo, type ReactNode } from 'react';
import {
  Form,
  msgWarn,
  msgSuccess,
  Flex,
  Modal,
  Typography,
  type TableColumnType,
  type IUploadFile,
} from '@slt/base-ui';
import { AfterSalesBusinessType, OrderBillBusinessType } from '@slt/utils';
import { batchOperationConfirm, ImportBusinessType } from '@slt/biz-ui';
import type { BizTableRef } from '@slt/biz-ui';
import { hasOverlap } from '@slt/base-utils';
import type {
  BatchOperationResultVO,
  AfterSaleOrderStatisticsVO,
  CommonTableResultVO,
  AfterSaleOrderDetailDTO,
  OmsAfterSaleMapListSelectInputVO,
} from '@slt/services';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { net } from '@slt/net';
import { useMutation, useQuery } from '@slt/net-query';
import {
  OrderStatus,
  ReturnedStatus,
  AfterSaleExceptionStatus,
} from '../../afterSaleOrderDetail/type';
import type {
  SaleOrderAction,
  ActionsApproveModalType,
  IQueryFormValuesType,
} from '../types';
import { CloudWarehousePushStatusEnum } from '../types';
import {
  omsAfterSalesBillAudit,
  omsAfterSalesBillReverseAudit,
  omsAfterSalesCancel,
  omsAfterSalesReverseCancel,
  omsAfterSalesSubmitSupplier,
  omsAfterSalesBillCancelReceiveGoods,
  omsAfterSalesBillCancelException,
  omsAfterSalesConfirmRefund,
  omsOrderDetailCancelOrder,
  omsAfterSalesPushCloudWarehouse,
  omsAfterSalesBillOrderEnumQuery,
  omsAfterSalesReGenBill,
  omsSaleOrderEnumsSelectInput,
  omsAfterSalesStatistics,
  omsAfterSalesReverseSupplier,
  omsAfterOrderImport,
  omsAfterSalesSyncQimenFailRetry,
  omsAfterSalesRevokeCloudWarehouse,
  omsAfterSaleOrderPlatformBatchConfirm,
  AfterSaleOrderApplyPlatformEnum,
} from '@slt/services';
import type { YTRequest } from '@slt/net';
import { AfterSaleOrderPermission } from '../../permission';
import type { AuditConfirmModalRef } from '../components/auditConfirmModal/types';
export const useOrderList = () => {
  /**当前点击行 */
  const [selectedRow, setSelectedRow] = useState<AfterSaleOrderDetailDTO>();
  const [afterStatistics, setAfterStatistics] =
    useState<AfterSaleOrderStatisticsVO>();
  const { data: dataEnum } = useQuery(omsAfterSalesBillOrderEnumQuery());
  const { mutate: getOmsAfterSalesStatistics } = useMutation(
    omsAfterSalesStatistics,
  );
  const [form] = Form.useForm<IQueryFormValuesType>();
  const [activeStatisticsIndex, setActiveStatistics] = useState<
    null | string
  >();
  const auditConfirmModalRef = useRef<AuditConfirmModalRef>(null);
  const tableRef = useRef<BizTableRef<AfterSaleOrderDetailDTO>>(null);

  const [exportDetailColumns, setExportDetailColumns] = useState<
    TableColumnType<any>[]
  >([]);

  const queryParamsRef = useRef<IQueryFormValuesType>({});

  /**售后状态 */
  const afterSaleStatusList = Form.useWatch('afterSaleStatusList', form);
  /**线上售后状态 */
  const mallAfterSaleStatusList = Form.useWatch(
    'mallAfterSaleStatusList',
    form,
  );
  /**退货状态 */
  const returnStatusList = Form.useWatch('returnStatusList', form);

  /**订单所有枚举 */
  const { data: orderEnums } = useQuery(omsSaleOrderEnumsSelectInput());

  const { openTab } = useOpenTab();
  useTabRefresh({
    refreshFunc: () => {
      onReload();
    },
  });

  //获取标签统计数量
  const getAfterSaleQueryTagsStatistics = useCallback(async () => {
    const res = await getOmsAfterSalesStatistics({
      afterSaleOrderPageQuery: {},
    });
    if (res.success) {
      setAfterStatistics(res.data);
    }
  }, [getOmsAfterSalesStatistics]);

  const onReload = useCallback(() => {
    tableRef?.current?.reload();
  }, []);

  const onRowClick = useCallback((record: AfterSaleOrderDetailDTO) => {
    setSelectedRow({
      ...record,
      // _t: new Date(),
    });
  }, []);

  const beforeSearchData = useCallback((params: IQueryFormValuesType) => {
    const {
      createTime,
      confirmTime,
      confirmReceiptTime,
      payTime,
      receiverInfoType,
      receiverInfoValue,
      ...rest
    } = params;

    let newParams = {
      ...rest,
    };

    /**收件人姓名 */
    if (receiverInfoType === 'receiverName' && receiverInfoValue) {
      newParams = {
        ...newParams,
        [receiverInfoType as keyof IQueryFormValuesType]:
          receiverInfoValue?.join(','),
      };
    }

    queryParamsRef.current = newParams;
    return newParams;
  }, []);

  const beforeListData = useCallback(
    (
      dataSource: AfterSaleOrderDetailDTO[],
      res: CommonTableResultVO<AfterSaleOrderDetailDTO>,
    ) => {
      const { list } = res;
      setSelectedRow(list?.length ? list[0] : undefined);
      void getAfterSaleQueryTagsStatistics();
      return dataSource;
    },
    [getAfterSaleQueryTagsStatistics],
  );

  /**获取当前勾选数据 */
  const getCheckedRows = useCallback((isSingle = false) => {
    const obj = tableRef.current?.getSelectedRows();
    if (obj?.selectedRowKeys?.length) {
      if (isSingle && obj?.selectedRowKeys?.length > 1) {
        msgWarn('请勾选一个订单');
        return;
      }
      return obj;
    } else {
      msgWarn(`请勾选${isSingle ? '一个' : ''}订单`);
    }
  }, []);

  /**新增订单 */
  const handleAddOrder = useCallback(() => {
    openTab(routerMap.afterSaleOrderAdd.route);
  }, [openTab]);

  /**复制订单 */
  const handleCopyOrder = useCallback(() => {
    const selected = getCheckedRows(true);
    if (selected?.selectedRowKeys) {
      const id = selected?.selectedRowKeys[0];
      openTab(routerMap.orderAdd.route, {
        search: { id },
        name: '复制订单',
      });
    }
  }, [getCheckedRows, openTab]);

  /**修改明细行 */
  const handleEditRowMethod = useCallback(
    async (
      request: (params: any) => YTRequest<boolean>,
      params: Record<string, any>,
    ): Promise<boolean> => {
      const res = await net.fetch(request(params));
      if (res.success) {
        onReload();
      }

      return false;
    },
    [onReload],
  );
  /**操作请求 */
  const actionRequest = useCallback(
    async (
      title: string,
      description: string | ReactNode,
      params: any,
      request: (params: any) => YTRequest<BatchOperationResultVO>,
      showDefaultConfirm = true,
    ) => {
      if (showDefaultConfirm) {
        Modal.confirm({
          title: title,
          content: (
            <Flex vertical>
              <Typography.Paragraph className="mb-0 text-description">
                <>
                  即将对符合条件数据进行{title}
                  操作，确定吗?
                </>
                {(() => {
                  if (!description) {
                    return null;
                  }
                  if (typeof description === 'string') {
                    return (
                      <Typography.Paragraph className="text-text-quaternary">
                        {description}
                      </Typography.Paragraph>
                    );
                  }
                  return description;
                })()}
              </Typography.Paragraph>
            </Flex>
          ),
          okText: '确认',
          onOk: async () => {
            const response = await net.fetch(request(params));
            if (response.success) {
              if (response?.data?.failList?.length === 0 || !response.data) {
                msgSuccess('操作成功');
                onReload?.();
              } else {
                onReload?.();
                batchOperationConfirm({
                  response: response,
                  tableId: 'originalOrder',
                  copyKey: 'key',
                  reload: onReload,
                  getTableColumns: () => [
                    {
                      title: title === '撤回供销售后' ? '售后订单号' : '订单号',
                      key: 'key',
                      dataIndex: 'key',
                      width: '40%',
                    },
                    {
                      title: '失败原因',
                      key: 'failReason',
                      dataIndex: 'failReason',
                      width: '50%',
                    },
                  ],
                });
              }
            }
          },
        });
      } else {
        const response = await net.fetch(request(params));
        if (response.success) {
          if (response?.data?.failList?.length === 0 || !response.data) {
            msgSuccess('操作成功');
            onReload?.();
          } else {
            onReload?.();
            batchOperationConfirm({
              response: response,
              tableId: 'originalOrder',
              copyKey: 'key',
              reload: onReload,
              getTableColumns: () => [
                {
                  title: '订单号',
                  key: 'key',
                  dataIndex: 'key',
                  width: '40%',
                },
                {
                  title: '失败原因',
                  key: 'failReason',
                  dataIndex: 'failReason',
                  width: '50%',
                },
              ],
            });
          }
        }
      }
    },
    [onReload],
  );
  const actionsApproveModal: ActionsApproveModalType = useMemo(() => {
    return {
      Receiving: [
        {
          //取消收货
          title: '取消收货',
          authId: AfterSaleOrderPermission.取消收货,
          action: 'CancelReceive',
          next: true,
          description: '取消收货后库存将会减少',
          queryTips: '',
          // 订单状态限制
          statusLimit: [
            ReturnedStatus.SellerAllReceived,
            ReturnedStatus.SellerPartReceived,
            ReturnedStatus.SellerHasReceiveGoods,
          ],
          validateFiled: 'returnStatus',
          limitText: '您选中的订单不是【已收货】、【部分收货】状态，请重新选择',
          actionRequest: omsAfterSalesBillCancelReceiveGoods,
        },
      ],
      Platform: [
        {
          //审核
          title: '同意仅退款',
          action: 'OnlyRefund',
          next: true,
          authId: AfterSaleOrderPermission.同意仅退款,
          // 订单状态限制
          statusLimit: [AfterSalesBusinessType.退款],
          validateFiled: 'afterSaleType',
          limitText: '您选中的订单不是【仅退款】售后单，请重新选择',
          description: '',
          actionRequest: omsAfterSaleOrderPlatformBatchConfirm,
          queryTips: false,
          modalContent: '',
          extraParams: {
            operationType: AfterSaleOrderApplyPlatformEnum.同意仅退款,
          },
        },
        {
          //审核
          title: '同意买家退货',
          action: 'BuyerReturn',
          next: true,
          authId: AfterSaleOrderPermission.同意买家退货,
          validateFiled: 'afterSaleType',
          description: '',
          queryTips: '',
          // 订单状态限制
          statusLimit: [
            AfterSalesBusinessType.退货,
            AfterSalesBusinessType.拒收退货,
          ],
          limitText:
            '您选中的订单不是【退货退款】或【拒收退货】售后单，请重新选择',
          actionRequest: omsAfterSaleOrderPlatformBatchConfirm,
          extraParams: {
            operationType: AfterSaleOrderApplyPlatformEnum.同意买家退货,
          },
        },
        {
          //审核
          title: '同意买家换货',
          action: 'BuyerReturnExchange',
          next: true,
          authId: AfterSaleOrderPermission.同意买家换货,
          validateFiled: 'afterSaleType',
          description: '',
          queryTips: '',
          // 订单状态限制
          statusLimit: [AfterSalesBusinessType.换货],
          limitText: '您选中的订单不是【换货】售后单，请重新选择',
          actionRequest: omsAfterSaleOrderPlatformBatchConfirm,
          extraParams: {
            operationType: AfterSaleOrderApplyPlatformEnum.同意买家换货,
          },
        },
        {
          //审核
          title: '买家已退货，同意退款',
          action: 'BuyerReceivedAgreeRefund',
          next: true,
          authId: AfterSaleOrderPermission.买家已退货同意退款,
          validateFiled: 'afterSaleType',
          description: '',
          queryTips: '',
          // 订单状态限制
          statusLimit: [
            AfterSalesBusinessType.退货,
            AfterSalesBusinessType.拒收退货,
          ],
          limitText:
            '您选中的订单不是【退货退款】或【拒收退货】售后单，请重新选择',
          actionRequest: omsAfterSaleOrderPlatformBatchConfirm,
          extraParams: {
            operationType: AfterSaleOrderApplyPlatformEnum.买家已退货同意退款,
          },
        },
      ],
      Approve: [
        {
          //审核
          title: '审核',
          action: 'Approve',
          next: true,
          authId: AfterSaleOrderPermission.审核,
          // 订单状态限制
          statusLimit: [OrderStatus.WaitAudited],
          validateFiled: 'afterSaleStatus',
          limitText: '您选中的订单不是【待审核】状态，请重新选择',
          description: '',
          actionRequest: omsAfterSalesBillAudit,
          queryTips: false,
          modalContent: '',
        },
        {
          //审核
          title: '反审核',
          action: 'ReverseApprove',
          next: true,
          authId: AfterSaleOrderPermission.反审核,
          validateFiled: 'afterSaleStatus',
          description: '',
          queryTips: '',
          // 订单状态限制
          statusLimit: [OrderStatus.HasAudited],
          limitText: '您选中的订单不是【已审核】状态，请重新选择',
          actionRequest: omsAfterSalesBillReverseAudit,
        },
      ],
      Exception: [
        {
          //审核
          title: '取消异常',
          description: '',
          action: 'CancelException',
          queryTips: '',
          authId: AfterSaleOrderPermission.取消异常,
          next: true,
          // 订单状态限制
          statusLimit: [],
          limitText: '',
          actionRequest: omsAfterSalesBillCancelException,
        },
      ],
      Publish: [
        {
          //推送云仓
          title: '推送云仓',
          action: 'pushCloudWarehouse',
          authId: AfterSaleOrderPermission.推送云仓,
          queryTips: '',
          description: (
            <div className="font-strong">
              仅退款售后单推送云仓后，类型将自动变更为拒收退货
            </div>
          ),
          next: true,
          // 订单状态限制
          statusLimit: [],
          limitText: '',
          actionRequest: omsAfterSalesPushCloudWarehouse,
        },
        {
          //推送云仓
          title: '撤回云仓售后',
          action: 'revokeCloudWarehouseAfterSale',
          description: '',
          authId: AfterSaleOrderPermission.撤回云仓售后,
          queryTips: '',
          next: true,
          // 订单状态限制
          statusLimit: [CloudWarehousePushStatusEnum.已推送],
          validateFiled: 'pushErpStatus',
          limitText: '只有已推送云仓的售后单，才可撤回云仓售后！',
          actionRequest: omsAfterSalesRevokeCloudWarehouse,
        },
        {
          //同步奇门收货失败重试
          title: '同步奇门收货失败重试',
          action: 'syncQimenFailRetry',
          description: '',
          queryTips: '',
          next: true,
          authId: AfterSaleOrderPermission.同步奇门收货失败重试,
          // 订单状态限制
          statusLimit: [AfterSaleExceptionStatus.同步奇门收货失败],
          validateFiled: 'refundExceptionId',
          limitText: '同步奇门收货失败的售后单才可重试',
          actionRequest: omsAfterSalesSyncQimenFailRetry,
        },
      ],
    };
  }, []);
  /**取消订单状态校验 */
  const cancelOrderStatusCheck = useCallback(() => {
    const obj = tableRef.current?.getSelectedRows();
    //是否勾选数据
    const selected = getCheckedRows();
    if (!selected) {
      return false;
    }

    //订单状态
    const selectedRowStatus = selected?.selectedRows?.map(
      (item) => item.afterSaleStatus,
    );
    //收货状态
    const selectedRowReceiveStatus = selected?.selectedRows?.map(
      (item) => item.returnStatus,
    );
    if (
      hasOverlap([OrderStatus.WaitAudited], selectedRowStatus || []) &&
      hasOverlap(
        [ReturnedStatus.NoRefundRequired, ReturnedStatus.SellerNotGoods],
        selectedRowReceiveStatus || [],
      )
    ) {
      void actionRequest(
        '取消',
        '',
        { afterSaleOrderIdList: selected?.selectedRowKeys },
        omsAfterSalesCancel,
      );
    } else {
      msgWarn(
        '您选中的订单不是【待审核】且收货状态不为【无需收货】、【未收货】状态，请重新选择',
      );
    }
    /**校验字段 */
  }, [actionRequest, getCheckedRows]);
  const cancelReverseOrderStatusCheck = useCallback(() => {
    //是否勾选数据
    const selected = getCheckedRows();
    if (!selected) {
      return false;
    }

    //订单状态
    const selectedRowStatus = selected?.selectedRows?.map(
      (item) => item.afterSaleStatus,
    );
    if (hasOverlap([OrderStatus.Canceled], selectedRowStatus || [])) {
      void actionRequest(
        '反取消',
        '',
        { afterSaleOrderIdList: selected?.selectedRowKeys },
        omsAfterSalesReverseCancel,
      );
    } else {
      msgWarn('您选中的订单不是【已取消】状态，请重新选择');
    }
    /**校验字段 */
  }, [actionRequest, getCheckedRows]);
  /**确认收款状态校验 */
  const confirmReceiveMoneyCheck = useCallback(() => {
    const obj = tableRef.current?.getSelectedRows();
    //是否勾选数据
    const selected = getCheckedRows();
    if (!selected) {
      return false;
    }

    //订单状态
    const selectedRowStatus = selected?.selectedRows?.map(
      (item) => item.afterSaleStatus,
    );
    //退款类型
    const afterSaleTypeArr = selected?.selectedRows?.map(
      (item) => item.afterSaleType,
    );
    if (
      hasOverlap([OrderStatus.HasAudited], selectedRowStatus || []) &&
      hasOverlap(
        [AfterSalesBusinessType.退款, AfterSalesBusinessType.退货],
        afterSaleTypeArr || [],
      )
    ) {
      void actionRequest(
        '确认收款',
        '',
        { afterSaleOrderIdList: selected?.selectedRowKeys },
        omsAfterSalesConfirmRefund,
      );
    } else {
      msgWarn(
        '您选中的订单不是【已审核】且订单类型不为【退货退款】、【仅退款】状态，请重新选择',
      );
    }
    /**校验字段 */
  }, [actionRequest, getCheckedRows]);
  /***撤回供销售后 */
  const reverseDistributionOrderStatusCheck = useCallback(() => {
    //是否勾选数据
    const selected = getCheckedRows();
    if (!selected) {
      return false;
    }

    //提交供应商状态需要已提交
    const selectedRowSubmitSupplier =
      selected?.selectedRows?.every((item) => item.submitSupplier === 1) ||
      false;
    if (!selectedRowSubmitSupplier) {
      msgWarn('只能选择已经提交供应商的售后单操作，请重新选择');
      return;
    }
    if (selectedRowSubmitSupplier) {
      void actionRequest(
        '撤回供销售后',
        '',
        { afterSaleOrderIdList: selected?.selectedRowKeys },
        omsAfterSalesReverseSupplier,
      );
    }
    /**校验字段 */
  }, [actionRequest, getCheckedRows]);
  /***submitSupplier至少选择一个售后单操作，只能选择未提交供应商的分销/代销售后单操作，未发货仅退款售后单不可推送 */
  const submitSupplier = useCallback(() => {
    const obj = tableRef.current?.getSelectedRows();
    //是否勾选数据
    const selected = getCheckedRows();
    if (!selected) {
      return false;
    }

    //提交供应商状态
    const selectedRowSubmitSupplier =
      selected?.selectedRows?.every(
        (item) =>
          item.submitSupplier === 0 ||
          item.submitSupplier === undefined ||
          item.submitSupplier === null ||
          item.submitSupplier === '',
      ) || false;
    //检查订单是否是分销代销，selected?.selectedRows
    const saveAndPushSupplier = [
      OrderBillBusinessType.普通订单分销订单,
      OrderBillBusinessType.普通订单代销订单,
      OrderBillBusinessType.换货订单分销订单,
      OrderBillBusinessType.换货订单代销订单,
      OrderBillBusinessType.补发订单分销订单,
      OrderBillBusinessType.补发订单代销订单,
      OrderBillBusinessType.线下订单分销订单,
      OrderBillBusinessType.线下订单代销订单,
    ];
    const allBusinessTypesValid =
      selected?.selectedRows?.every((item) =>
        saveAndPushSupplier.includes(item.businessType),
      ) || false;
    if (selectedRowSubmitSupplier && allBusinessTypesValid) {
      void actionRequest(
        '提交供应商',
        '',
        { afterSaleOrderIdList: selected?.selectedRowKeys },
        omsAfterSalesSubmitSupplier,
      );
    } else {
      msgWarn('只能选择未提交供应商的分销/代销售后单操作，请重新选择');
    }
    /**校验字段 */
  }, [actionRequest, getCheckedRows]);
  /**生成退货单 */
  const genGoodsReturnBill = useCallback(() => {
    const obj = tableRef.current?.getSelectedRows();
    //是否勾选数据
    const selected = getCheckedRows();
    if (!selected) {
      return false;
    }

    //收货状态
    const selectedRowReceiveStatus = selected?.selectedRows?.map(
      (item) => item.returnStatus,
    );
    if (
      hasOverlap(
        [ReturnedStatus.SellerHasReceiveGoods],
        selectedRowReceiveStatus || [],
      )
    ) {
      void actionRequest(
        '生成售后单',
        '',
        { afterSaleOrderIdList: selected?.selectedRowKeys },
        omsAfterSalesReGenBill,
      );
    } else {
      msgWarn('您选中的订单收货状态不为【已收货】状态，请重新选择');
    }
    /**校验字段 */
  }, [actionRequest, getCheckedRows]);
  /*** 订单操作条件映射
   */
  const generalCheck = useCallback(
    async (
      type: 'Approve' | 'Receiving' | 'Exception' | 'Publish' | 'Platform',
      action: SaleOrderAction,
      showDefaultConfirm = true,
      extraParams?: Record<string, any>,
    ): Promise<boolean> => {
      const currentFlowModal = actionsApproveModal?.[type].filter(
        (item) => item.action === action,
      )[0];
      const obj = tableRef.current?.getSelectedRows();
      const queryTips =
        currentFlowModal?.queryTips && obj?.selectedRowKeys.length === 0;
      /**校验字段 */
      const validateFiled = currentFlowModal?.validateFiled;
      //是否勾选数据
      const selected = queryTips ? null : getCheckedRows();
      if (!selected && !queryTips) {
        return false;
      }

      const selectedRowStatus = validateFiled
        ? selected?.selectedRows?.map(
            (item) =>
              item[validateFiled as keyof OmsAfterSaleMapListSelectInputVO],
          )
        : [];

      if (
        hasOverlap(
          currentFlowModal.statusLimit || [],
          selectedRowStatus || [],
        ) ||
        currentFlowModal.statusLimit?.length === 0 ||
        queryTips
      ) {
        if (selected?.selectedRowKeys && !currentFlowModal.next) {
          return true;
        } else if (
          (selected?.selectedRowKeys && currentFlowModal.next) ||
          queryTips
        ) {
          const params = {
            afterSaleOrderIdList: selected?.selectedRowKeys,
            ...extraParams,
          };
          if (
            type === 'Approve' &&
            action === 'Approve' &&
            showDefaultConfirm
          ) {
            auditConfirmModalRef.current?.showModal();
          } else {
            await actionRequest(
              currentFlowModal?.title,
              currentFlowModal?.description,
              params,
              currentFlowModal.actionRequest,
              showDefaultConfirm,
            );
          }

          return true;
        } else {
          msgWarn(currentFlowModal.limitText);
          return false;
        }
      } else {
        msgWarn(currentFlowModal.limitText);
        return false;
      }
    },
    [getCheckedRows, actionsApproveModal, actionRequest],
  );

  /***取消订单 */
  const handleCancel = useCallback(
    async (value: { cancelOrderReason?: string }) => {
      const ids = getCheckedRows()?.selectedRowKeys;
      const params = {
        saleOrderIds: ids,
        reasonCode: Number(value?.cancelOrderReason),
      };
      const response = await net.fetch(omsOrderDetailCancelOrder(params));
      if (response.success) {
        if (response?.data?.failList?.length === 0 || !response.data) {
          msgSuccess('取消订单成功');
          onReload?.();
        } else {
          batchOperationConfirm({
            response: response,
            tableId: 'originalOrder',
            copyKey: 'key',
            reload: onReload,
            getTableColumns: () => [
              { title: '订单号', key: 'key', dataIndex: 'key', width: '40%' },
              {
                title: '失败原因',
                key: 'failReason',
                dataIndex: 'failReason',
                width: '50%',
              },
            ],
          });
        }
      }
      return 'ok';
    },
    [getCheckedRows, onReload],
  );

  /**点击统计 */
  const setActiveStatisticsIndex = useCallback(
    (v: string) => {
      if (v === activeStatisticsIndex) {
        setActiveStatistics(null);
      } else {
        setActiveStatistics(v);
      }
    },
    [activeStatisticsIndex],
  );

  const contextValues = useMemo(() => {
    return {
      tableRef,
      form,
      queryParams: queryParamsRef.current,
      selectedRow,
      orderEnums,
      onReload,
      getCheckedRows,
      dataEnum,
      exportDetailColumns,
      setExportDetailColumns,
    };
  }, [
    form,
    selectedRow,
    orderEnums,
    onReload,
    getCheckedRows,
    dataEnum,
    exportDetailColumns,
  ]);
  /**导入订单 */
  const handleImportAfterOrder = useCallback(
    async (fileInfo: IUploadFile | undefined, cb?: () => void) => {
      if (fileInfo) {
        const { url, size, name } = fileInfo;
        const res = await net.fetch(
          omsAfterOrderImport({
            fileName: name,
            fileUrl: url,
            fileSize: size,
          }),
        );
        if (res.success) {
          cb?.();
          msgSuccess('操作成功');
          openTab(routerMap.importResult.route, {
            search: { businessType: ImportBusinessType.售后单导入 },
          });
        }
      }
    },
    [openTab],
  );

  return {
    afterSaleStatusList,
    mallAfterSaleStatusList,
    returnStatusList,
    queryParams: queryParamsRef.current,
    cancelOrderStatusCheck,
    genGoodsReturnBill,
    cancelReverseOrderStatusCheck,
    submitSupplier,
    reverseDistributionOrderStatusCheck,
    form,
    tableRef,
    onReload,
    onRowClick,
    beforeListData,
    handleAddOrder,
    handleCopyOrder,
    actionsApproveModal,
    generalCheck,
    handleCancel,
    handleEditRowMethod,
    dataEnum,
    afterStatistics,
    activeStatisticsIndex,
    setActiveStatisticsIndex,
    auditConfirmModalRef,
    contextValues,
    handleImportAfterOrder,
    beforeSearchData,
  };
};
