import { useNavigateTabSearchParams } from '@/hooks/bizHooks';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import {
  Alert,
  Flex,
  Form,
  Modal,
  msgSuccess,
  msgWarn,
  Typography,
  usePageContext,
  type CheckboxChangeEvent,
  type IUploadFile,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { hasOverlap } from '@slt/base-utils';
import {
  batchOperationConfirm,
  batchOperationTipConfirmModal,
  ImportBusinessType,
} from '@slt/biz-ui';
import { net } from '@slt/net';
import { useMutation, useQuery, type NetQueryDataType } from '@slt/net-query';
import type {
  BatchOperationResultVO,
  CommonTableResultVO,
  OmsOrderSalesActionsParams,
  OmsSaleOrderUpdateDeliveryMethodParams,
  SaleOrderExceptionCountDTO,
  SaleOrderPageDTO,
  SaleOrderStatusCountDTO,
} from '@slt/services';
import {
  omsOrderDetailApprove,
  omsOrderDetailCancelException,
  omsOrderDetailCancelOrder,
  omsOrderDetailReverseCancelOrder,
  omsOrderImport,
  omsOrderStrategySelectMergeByTenant,
  omsSaleOrderDeliveryTaskBatchManualHandling,
  omsSaleOrderDeliveryTaskBatchManualRetry,
  omsSaleOrderEnumsSelectInput,
  omsSaleOrderExceptionCount,
  omsSaleOrderExecuteStrategy,
  omsSaleOrderForceConfirm,
  omsSaleOrderGenBill,
  omsSaleOrderIntelligenceAsyncConfirm,
  omsSaleOrderStatusCount,
  omsSaleOrderUpdateDeliveryMethod,
} from '@slt/services';
import { ASYNC_API_SUCCESS_TIPS, genTabContainerId } from '@slt/utils';
import { useCallback, useMemo, useRef, useState } from 'react';
import type { ReCalcStrategyEnum } from '../constants';
import { DeliveryMethodEnum, OrderLayoutEnum, OrderStatus } from '../constants';
import { getColumns, getSearchColumns } from '../orderList/columns';
import type { QueryFormValues, SaleOrderAction } from '../types';
import { useOrderLayoutInfo } from '@/store/system';
import { OrderSetting } from '../orderList/components/orderSetting/OrderSetting';
import { formatAddressQueryParams } from '../../utils';

export const useOrderList = () => {
  /**当前点击行 */
  const [selectedRow, setSelectedRow] = useState<SaleOrderPageDTO>();
  const [currentPagination, setCurrentPagination] = useState({});
  const [orderStatusCount, setOrderStatusCount] = useState<
    SaleOrderStatusCountDTO[]
  >([]);
  const [exceptionCountStatus, setExceptionCountStatus] = useState<
    SaleOrderExceptionCountDTO[]
  >([]);

  const queryParamsRef = useRef<QueryFormValues>({});

  const { mutate: editDeliveryMethod } = useMutation(
    omsSaleOrderUpdateDeliveryMethod,
  );
  const { mutate: queryExceptionCount } = useMutation(
    omsSaleOrderExceptionCount,
  );
  const { mutate: queryOrderStatusCount } = useMutation(
    omsSaleOrderStatusCount,
  );
  const { mutate: deliveryTaskRetry } = useMutation(
    omsSaleOrderDeliveryTaskBatchManualRetry,
  );
  const { mutate: deliveryTaskHandling } = useMutation(
    omsSaleOrderDeliveryTaskBatchManualHandling,
  );
  const { mutate: executeStrategy } = useMutation(omsSaleOrderExecuteStrategy);

  /**订单配置-合并规则配置项 */
  const { data: orderStrategyConfig } = useQuery(
    omsOrderStrategySelectMergeByTenant(),
  );
  /**订单所有枚举 */
  const { data: orderEnums = {} } = useQuery(omsSaleOrderEnumsSelectInput());

  const { tableRef, form } = useNavigateTabSearchParams<
    SaleOrderPageDTO,
    QueryFormValues
  >();

  const orderStatusList = Form.useWatch('orderStatusList', form);
  const exceptionIdList = Form.useWatch('exceptionIdList', form);

  const { id: pageId } = usePageContext();
  const tabContainerId = genTabContainerId(pageId);
  const { openTab } = useOpenTab();
  const orderLayoutInfo = useOrderLayoutInfo();

  useTabRefresh({
    refreshFunc: () => {
      onReload();
    },
  });

  const getExceptionStatistics = useCallback(async () => {
    const res = await queryExceptionCount();
    if (res.success) {
      setExceptionCountStatus(res?.data || []);
    } else {
      setExceptionCountStatus([]);
    }
  }, [queryExceptionCount]);

  const getOrderStatusStatistics = useCallback(async () => {
    const res = await queryOrderStatusCount();
    if (res.success) {
      setOrderStatusCount(res?.data || []);
    } else {
      setOrderStatusCount([]);
    }
  }, [queryOrderStatusCount]);

  const onReload = useCallback(() => {
    tableRef?.current?.reload();
  }, [tableRef]);

  const onRowClick = useCallback((record: SaleOrderPageDTO) => {
    setSelectedRow({
      ...record,
    });
  }, []);

  const beforeSearchData = useCallback((params: QueryFormValues) => {
    const {
      createTime,
      platOrderCreateTime,
      payTime,
      confirmTime,
      printTime,
      deliveryTime,
      deadlineDeliveryTime,
      inspectionTime,
      weightTime,
      postAmount,
      sellerActualReceiveAmount,
      weighWeight,
      skuCodeType,
      skuCodeValue,
      receiverInfoType,
      receiverAddressValue,
      receiverInfoValue,
      otherStatusList,
      includeTagList,
      excludeTagList,
      shopIdList,
      ...rest
    } = params;

    let newParams = {
      ...rest,
      [skuCodeType as keyof QueryFormValues]: skuCodeValue,
      includeTagList: includeTagList?.length
        ? includeTagList?.map((item) => item?.label)
        : undefined,
      excludeTagList: excludeTagList?.length
        ? excludeTagList?.map((item) => item?.label)
        : undefined,
      [receiverInfoType as keyof QueryFormValues]: receiverInfoValue
        ? receiverInfoValue
        : undefined,
      shopIdList: shopIdList?.length
        ? shopIdList?.map((item) => item.value)
        : undefined,
    } as QueryFormValues;

    /**收件人省、市、区 */
    if (receiverInfoType && receiverAddressValue) {
      newParams = {
        ...newParams,
        [receiverInfoType as keyof QueryFormValues]: formatAddressQueryParams(
          receiverInfoType,
          receiverAddressValue,
        ),
      };
    }

    /**其他查询项 */
    if (otherStatusList?.length) {
      otherStatusList.forEach((item) => {
        (newParams as CommonRecord)[item] = true;
      });
    }

    return newParams;
  }, []);

  const beforeListData = useCallback(
    (
      dataSource: SaleOrderPageDTO[],
      res: CommonTableResultVO<SaleOrderPageDTO>,
    ) => {
      const { page, pageSize, list } = res;
      setCurrentPagination({ page, pageSize });
      setSelectedRow(list?.length ? list[0] : undefined);

      return dataSource;
    },
    [],
  );

  const onRequestFinally = useCallback(() => {
    const queryParams =
      tableRef?.current?.getRequestParams() as QueryFormValues;
    queryParamsRef.current = queryParams;
    void getOrderStatusStatistics();
    void getExceptionStatistics();
  }, [getExceptionStatistics, getOrderStatusStatistics, tableRef]);

  /**获取当前勾选数据 */
  const getCheckedRows = useCallback(
    (isSingle = false) => {
      const obj = tableRef.current?.getSelectedRows();
      if (obj?.selectedRowKeys?.length) {
        if (isSingle && obj?.selectedRowKeys?.length > 1) {
          msgWarn('请勾选一个订单');
          return;
        }
        return obj;
      } else {
        msgWarn(`请先勾选${isSingle ? '一个' : ''}订单`);
      }
    },
    [tableRef],
  );

  /**新增订单 */
  const handleAddOrder = useCallback(() => {
    openTab(routerMap.orderAdd.route);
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

  /**批量操作失败 */
  const getTableColumns = useCallback(
    () => [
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
    [],
  );

  /**修改配送方式 */
  const handleEditDeliveryMethod = useCallback(
    async (
      values: CommonRecord,
      record: SaleOrderPageDTO,
    ): Promise<boolean> => {
      const { id, logisticsId } = record;
      const deliveryMethod = values?.deliveryMethod?.value as number;
      if (id && deliveryMethod) {
        //配送方式=物流
        const isLogistics =
          DeliveryMethodEnum.物流 === (deliveryMethod as DeliveryMethodEnum);
        if (isLogistics && !logisticsId) {
          msgWarn('请先设置快递公司');
          return false;
        }

        const params: OmsSaleOrderUpdateDeliveryMethodParams = {
          saleOrderIdList: [id],
          deliveryMethod,
          logisticsId: isLogistics ? logisticsId : undefined,
        };
        const res = await editDeliveryMethod(params);
        if (res.success) {
          msgSuccess('操作成功');
          onReload();
          return true;
        }
      }

      return false;
    },
    [editDeliveryMethod, onReload],
  );

  /**审核操作结果特殊处理*/
  const handleApproveOperateConfirm = useCallback(
    (response: NetQueryDataType<BatchOperationResultVO>) => {
      const newResponse = response;
      let extraContent = null;

      const { failList = [] } = response?.data || {};
      /**过滤存在亏损的记录 */
      const newFailList = failList?.filter((item) => !item.successTip);
      /**存在亏损的记录 */
      const hasLossList = failList?.filter((item) => item.successTip);

      if (hasLossList?.length) {
        const message = (
          <>
            检测到审核成功的订单中有
            <span className="text-error">{hasLossList?.length}</span>
            笔可能亏损
            <Typography.Link
              className="mx-xxs"
              onClick={() => {
                openTab(routerMap.orderManagement.route, {
                  tabSearch: {
                    saleOrderIdList: hasLossList?.map((item) => item.key),
                  },
                  search: {
                    newTab: true,
                  },
                });
              }}
            >
              查看亏损单
            </Typography.Link>
            <OrderSetting title="开启拦截亏损订单" btnText="开启拦截亏损订单" />
          </>
        );
        extraContent = <Alert type="warning" showIcon message={message} />;
        if (newResponse.data) {
          newResponse.data.failList = newFailList;
        }
      }

      batchOperationTipConfirmModal({
        extraContent,
        response: newResponse,
        tableId: 'approveOrderOperateResult',
        copyKey: 'key',
        getTableColumns,
        modalProps:
          newFailList?.length === 0
            ? {
                footer: false,
                closable: true,
                getContainer: () =>
                  document.getElementById(
                    tabContainerId as string,
                  ) as HTMLElement,
              }
            : {},
      });
    },
    [getTableColumns, openTab, tabContainerId],
  );

  const actionsApproveModal = useMemo(() => {
    return {
      Approve: [
        {
          //审核
          title: '审核',
          action: 'Approve',
          next: true,
          // 订单状态限制
          statusLimit: [OrderStatus.WaitAudit, OrderStatus.Exception],
          limitText:
            '您选中的订单不是【待审核】或【异常（缺货）】状态，请重新选择',
          actionRequest: omsOrderDetailApprove,
          queryTips:
            '您未勾选订单，将审核当前查询条件下所有状态为【待审核】或【异常（缺货）】订单。',
          tooltips: (
            <>
              <div>分销/代销订单点击【审核】，会推送至供应商发货；</div>
              <div>供销/普通订单点击【审核】，会进入自有打单发货流程；</div>
              <div>
                如未勾选订单，将审核当前查询条件下所有状态为【待审核】或【异常（缺货）】订单。
              </div>
            </>
          ),
          authId: '753',
        },
        {
          action: 'ForceApprove',
          title: '强制审核',
          next: true,
          queryTips: '',
          // 订单状态限制
          statusLimit: [OrderStatus.WaitAudit, OrderStatus.Exception],
          limitText: '您选中的订单不是【待审核】或【异常】状态，请重新选择',
          actionRequest: omsSaleOrderForceConfirm,
          authId: '754',
        },
        {
          //审核
          title: '智能审核',
          action: 'IntelligentApprove',
          next: true,
          // 订单状态限制
          statusLimit: [],
          queryTips: '',
          limitText: '您选中的订单不是【待审核】或【异常】状态，请重新选择',
          actionRequest: omsSaleOrderIntelligenceAsyncConfirm,
          authId: '755',
        },
      ],
      Exception: [
        {
          //取消异常
          title: '取消异常',
          action: 'CancelException',
          queryTips: '',
          next: true,
          // 订单状态限制
          statusLimit: [OrderStatus.Exception, OrderStatus.ProcessingPayment],
          limitText: '您选中的订单不是【异常】、【支付中】状态，请重新选择',
          actionRequest: omsOrderDetailCancelException,
          authId: '762',
        },
      ],
      Cancel: [
        {
          //取消订单
          title: '取消订单',
          action: 'CancelOrder',
          next: false,
          // 订单状态限制
          statusLimit: [
            OrderStatus.WaitPay,
            OrderStatus.WaitAudit,
            OrderStatus.Exception,
            OrderStatus.Delivering,
            OrderStatus.ProcessingPayment,
          ],
          queryTips: '',
          limitText:
            '您选中的订单不是【待付款】、【待审核】、【支付中】、【异常】、【发货中】状态，请重新选择',
          actionRequest: omsOrderDetailCancelOrder,
          authId: '776',
        },
        {
          //反取消订单
          title: '反取消订单',
          action: 'ReverseCancelOrder',
          queryTips: '',
          next: true,
          // 订单状态限制
          statusLimit: [OrderStatus.Cancel],
          limitText: '您选中的订单不是【取消】状态，请重新选择',
          actionRequest: omsOrderDetailReverseCancelOrder,
          authId: '777',
        },
      ],
    };
  }, []);
  /*** 订单操作条件映射
   */
  const generalCheck = useCallback(
    (
      type: 'Exception' | 'Approve' | 'Cancel',
      action: SaleOrderAction,
      defaultSelectRows?: SaleOrderPageDTO[],
    ) => {
      const currentFlowModal = actionsApproveModal?.[type].filter(
        (item) => item.action === action,
      )[0];
      const obj = tableRef.current?.getSelectedRows();
      const queryTips =
        currentFlowModal?.queryTips &&
        obj?.selectedRowKeys.length === 0 &&
        !defaultSelectRows?.length;
      //是否勾选数据
      const originalSelected =
        action === 'IntelligentApprove' || queryTips || defaultSelectRows
          ? null
          : getCheckedRows();
      const selected = defaultSelectRows || originalSelected;
      const selectRows = defaultSelectRows || originalSelected?.selectedRows;
      const selectedRowKeys =
        defaultSelectRows?.map((item) => item.id) ||
        originalSelected?.selectedRowKeys;
      if (!selected && action !== 'IntelligentApprove' && !queryTips) {
        return false;
      }

      //是否满足状态条件
      const selectedRowStatus = selectRows?.map((item) => item.orderStatus);
      if (
        hasOverlap(currentFlowModal.statusLimit, selectedRowStatus || []) ||
        currentFlowModal.statusLimit.length === 0 ||
        queryTips
      ) {
        if (selectedRowKeys && !currentFlowModal.next) {
          return true;
        } else if (
          (selectedRowKeys && currentFlowModal.next) ||
          action === 'IntelligentApprove' ||
          queryTips
        ) {
          Modal.confirm({
            title: `${currentFlowModal.title}`,
            content: (
              <Flex vertical>
                <Typography.Paragraph className="text-description">
                  {queryTips ? (
                    <>{currentFlowModal?.queryTips}</>
                  ) : (
                    <>
                      即将对符合条件数据进行{currentFlowModal.title}
                      操作，确定吗?
                    </>
                  )}
                </Typography.Paragraph>
              </Flex>
            ),
            okText: '确认',
            onOk: async () => {
              const params: OmsOrderSalesActionsParams =
                type === 'Cancel'
                  ? { saleOrderIds: selectedRowKeys }
                  : { saleOrderIdList: selectedRowKeys };
              if (queryTips) {
                params.query = queryParamsRef.current;
              }

              const response = await net.fetch(
                currentFlowModal.actionRequest(params),
              );

              if (response.success) {
                if (action === 'IntelligentApprove') {
                  // 智能审核
                  msgSuccess(ASYNC_API_SUCCESS_TIPS);
                  onReload?.();
                  return true;
                }

                if (response?.data?.failList?.length === 0 || !response.data) {
                  msgSuccess('操作成功');
                  onReload?.();
                } else {
                  //审核操作结果特殊处理
                  if (type === 'Approve') {
                    handleApproveOperateConfirm(response);
                  } else {
                    batchOperationConfirm({
                      response,
                      tableId: 'otherOrderOperateResult',
                      copyKey: 'key',
                      reload: onReload,
                      getTableColumns,
                    });
                  }

                  onReload?.();
                }
              }
            },
          });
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
    [
      actionsApproveModal,
      tableRef,
      getCheckedRows,
      queryParamsRef,
      onReload,
      handleApproveOperateConfirm,
      getTableColumns,
    ],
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
            tableId: 'cancelOrderOperateResult',
            copyKey: 'key',
            reload: onReload,
            getTableColumns,
          });
        }
      }
      return 'ok';
    },
    [getCheckedRows, getTableColumns, onReload],
  );

  /**生成出库单 */
  const handleSaleOrderGenBill = useCallback(async () => {
    const ids = getCheckedRows()?.selectedRowKeys ?? [];
    if (!ids.length) {
      return;
    }

    const response = await net.fetch(
      omsSaleOrderGenBill({ saleOrderIdList: ids }),
    );
    if (response.success) {
      if (response?.data?.failList?.length === 0 || !response.data) {
        msgSuccess('生成出库单成功');
        onReload?.();
      } else {
        batchOperationConfirm({
          response: response,
          tableId: 'saleOrderGenBillOperateResult',
          copyKey: 'key',
          reload: onReload,
          getTableColumns,
        });
      }
    }
    return 'ok';
  }, [getCheckedRows, getTableColumns, onReload]);

  /**发货失败重试 */
  const handleDeliveryFailedRetry = useCallback(async () => {
    const selected = getCheckedRows();
    if (selected?.selectedRowKeys?.length) {
      const response = await deliveryTaskRetry({
        saleOrderIds: selected?.selectedRowKeys,
      });
      if (response.success) {
        batchOperationConfirm({
          response,
          tableId: 'deliveryTaskRetryResult',
          copyKey: 'key',
          reload: onReload,
          getTableColumns,
        });
      }
    }
  }, [deliveryTaskRetry, getCheckedRows, getTableColumns, onReload]);

  /**标记已处理 */
  const handleMarkProcessed = useCallback(() => {
    const selected = getCheckedRows();
    if (selected?.selectedRowKeys?.length) {
      Modal.confirm({
        title: '标记已处理',
        content: (
          <>
            <div>是否确认将选中订单的同步发货状态标记为已处理？</div>
            <div className="text-description">
              标记已处理后不能执行发货失败重试，请确保平台订单已手工完成发货。
            </div>
          </>
        ),
        onOk: async () => {
          const response = await deliveryTaskHandling({
            saleOrderIds: selected?.selectedRowKeys,
          });
          if (response.success) {
            batchOperationConfirm({
              response,
              tableId: 'deliveryTaskHandlingResult',
              copyKey: 'key',
              reload: onReload,
              getTableColumns,
            });
          }
        },
      });
    }
  }, [deliveryTaskHandling, getCheckedRows, getTableColumns, onReload]);

  /**重算策略 */
  const handleReCalcStrategy = useCallback(
    async (strategyType: ReCalcStrategyEnum) => {
      const selected = getCheckedRows();
      if (selected?.selectedRowKeys?.length) {
        const response = await executeStrategy({
          strategyType,
          saleOrderIdList: selected?.selectedRowKeys,
        });
        if (response.success) {
          batchOperationConfirm({
            response,
            tableId: 'reCalcStrategyResult',
            copyKey: 'key',
            reload: onReload,
            getTableColumns,
          });
        }
      }
    },
    [executeStrategy, getCheckedRows, getTableColumns, onReload],
  );

  /**导入订单 */
  const handleImportOrder = useCallback(
    async (fileInfo: IUploadFile | undefined, cb?: () => void) => {
      if (fileInfo) {
        const { url, size, name } = fileInfo;
        const res = await net.fetch(
          omsOrderImport({
            fileName: name,
            fileUrl: url,
            fileSize: size,
          }),
        );
        if (res.success) {
          cb?.();
          msgSuccess('操作成功');
          openTab(routerMap.importResult.route, {
            search: { businessType: ImportBusinessType.订单导入 },
          });
        }
      }
    },
    [openTab],
  );

  /**页面是否左右布局 */
  const isLayoutLeftRight = useMemo(
    () => orderLayoutInfo?.saleOrderDisplayType === OrderLayoutEnum.LeftRight,
    [orderLayoutInfo?.saleOrderDisplayType],
  );

  /**订单状态（异常）改变 */
  const onExceptionChange = useCallback(
    (e: CheckboxChangeEvent) => {
      !e.target.checked && form.setFieldValue('exceptionIdList', undefined);
    },
    [form],
  );

  /**异常标签改变-自动选中订单状态（异常）*/
  const onExceptionItemChange = useCallback(
    (list: string[]) => {
      if (list?.length) {
        const list = [
          ...new Set([...(orderStatusList || []), OrderStatus.Exception]),
        ];
        form.setFieldValue('orderStatusList', list);
      }
    },
    [form, orderStatusList],
  );

  const getExceptionCount = useCallback(
    (id: string) => {
      return (
        exceptionCountStatus.find((item) => item?.exceptionId === `${id}`)
          ?.exceptionCount || 0
      );
    },
    [exceptionCountStatus],
  );

  const getOrderStatusCount = useCallback(
    (orderStatus: number) => {
      return (
        orderStatusCount.find((item) => item?.orderStatus === orderStatus)
          ?.count || 0
      );
    },
    [orderStatusCount],
  );

  const searchColumns = useMemo(() => {
    return getSearchColumns({
      form,
      orderEnums,
      orderStatusList,
      exceptionIdList,
      onExceptionChange,
      onExceptionItemChange,
      getOrderStatusCount,
      getExceptionCount,
    });
  }, [
    exceptionIdList,
    form,
    getExceptionCount,
    getOrderStatusCount,
    onExceptionChange,
    onExceptionItemChange,
    orderEnums,
    orderStatusList,
  ]);

  const columns = useMemo(() => {
    return getColumns({
      isLayoutLeftRight,
      orderLayoutInfo,
      onReload,
      handleEditDeliveryMethod,
    });
  }, [handleEditDeliveryMethod, isLayoutLeftRight, onReload, orderLayoutInfo]);

  return {
    canMergeShipping: orderStrategyConfig?.canMergeShipping,
    searchColumns,
    columns,
    form,
    tableRef,
    queryParams: queryParamsRef.current,
    selectedRow,
    currentPagination,
    orderEnums,
    actionsApproveModal,
    exceptionCountStatus,
    orderStatusCount,
    orderStrategyConfig,
    isLayoutLeftRight,
    onRequestFinally,
    beforeSearchData,
    onReload,
    onRowClick,
    beforeListData,
    getCheckedRows,
    handleAddOrder,
    handleCopyOrder,
    generalCheck,
    handleCancel,
    handleSaleOrderGenBill,
    handleImportOrder,
    handleDeliveryFailedRetry,
    handleMarkProcessed,
    handleReCalcStrategy,
  };
};
