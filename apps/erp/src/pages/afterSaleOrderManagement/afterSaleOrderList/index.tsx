import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabSearch } from '@/store/system';
import {
  Button,
  Flex,
  Space,
  Tag,
  Typography,
  useAuthProps,
  useDesignToken,
} from '@slt/base-ui';
import {
  BatchDropdown,
  BizTable,
  ExportBusinessType,
  ImportBusinessType,
  ImportButton,
} from '@slt/biz-ui';
import {
  omsAfterSaleOrderTotalDataService,
  omsAfterSalesBillListQuery,
  omsAfterSalesUpdateWarehouse,
} from '@slt/services';
import { isEmpty } from 'lodash-es';
import { useEffect, useMemo } from 'react';
import { DownloadOrderModal } from '../components/downloadOrderModal/DownloadOrderModal';
import { AfterSaleOrderPermission } from '../permission';
import { BottomView } from './bottomView/BottomView';
import {
  batchQueryFieldsConfig,
  getColumns,
  getSearchColumns,
  summaryData,
} from './columns';
import AfterSaleSetting from './components/afterSaleSetting';
import { AuditConfirmModal } from './components/auditConfirmModal';
import { OrderContextProvider } from './context/PageContext';
import { useOrderList } from './hooks/useOrderList';
import type { SaleOrderAction } from './types';
import { AfterSaleStatistics } from './types';
import ConfirmReceive from './components/confirmReceive/ConfirmReceive';
import { ExportOrder } from '@/components/biz';
import { AfterSaleTimeType } from './constants';
import UpdateFlagAndSellerRemark from './components/updateFlagAndSellerRemark';
import { BatchUpdateWarehouse } from './components/batchUpdateWarehouse/BatchUpdateWarehouse';
import { useMutation } from '@slt/net-query';

const Link = Typography.Link;

const OrderList = () => {
  const token = useDesignToken();
  const {
    form,
    tableRef,
    queryParams,
    afterSaleStatusList,
    mallAfterSaleStatusList,
    returnStatusList,
    beforeListData,
    onRowClick,
    onReload,
    handleAddOrder,
    actionsApproveModal,
    generalCheck,
    dataEnum,
    afterStatistics,
    activeStatisticsIndex,
    setActiveStatisticsIndex,
    cancelOrderStatusCheck,
    cancelReverseOrderStatusCheck,
    submitSupplier,
    reverseDistributionOrderStatusCheck,
    genGoodsReturnBill,
    auditConfirmModalRef,
    contextValues,
    handleImportAfterOrder,
    beforeSearchData,
  } = useOrderList();

  const searchColumns = useMemo(
    () =>
      getSearchColumns({
        dataEnum,
        afterSaleStatusList,
        mallAfterSaleStatusList,
        returnStatusList,
      }),
    [afterSaleStatusList, dataEnum, mallAfterSaleStatusList, returnStatusList],
  );

  const toolbarLeft = useMemo(() => {
    return (
      <Space className="mx-xs" wrap>
        <BatchDropdown
          tableRef={tableRef}
          buttonProps={{ type: 'primary' }}
          title="确认收货"
          customItems={{
            after: [
              {
                key: '1',
                authId: AfterSaleOrderPermission.确认收货,
                label: (
                  <ConfirmReceive
                    tableRef={tableRef}
                    authId={AfterSaleOrderPermission.确认收货}
                  />
                ),
              },
              ...actionsApproveModal['Receiving'].map(
                ({ title, action, authId }) => {
                  return {
                    key: action,
                    authId: authId,
                    label: (
                      <Typography.Link
                        authId={authId}
                        onClick={() =>
                          generalCheck('Receiving', action as SaleOrderAction)
                        }
                      >
                        {title}
                      </Typography.Link>
                    ),
                  };
                },
              ),
            ],
          }}
        />
        <BatchDropdown
          tableRef={tableRef}
          title="同意仅退款"
          customItems={{
            after: actionsApproveModal['Platform'].map(
              ({ title, action, authId, extraParams }) => {
                return {
                  key: action,
                  authId: authId,
                  label: (
                    <Typography.Link
                      onClick={() => {
                        void generalCheck(
                          'Platform',
                          action as SaleOrderAction,
                          true,
                          extraParams,
                        );
                      }}
                    >
                      {title}
                    </Typography.Link>
                  ),
                };
              },
            ),
          }}
        />
        <BatchDropdown
          tableRef={tableRef}
          title="审核"
          customItems={{
            after: actionsApproveModal['Approve'].map(
              ({ title, action, authId }) => {
                return {
                  key: action,
                  authId: authId,
                  label: (
                    <Typography.Link
                      onClick={() => {
                        void generalCheck('Approve', action as SaleOrderAction);
                      }}
                    >
                      {title}
                    </Typography.Link>
                  ),
                };
              },
            ),
          }}
        />
        <AuditConfirmModal
          ref={auditConfirmModalRef}
          onOk={async (data) => {
            await generalCheck(
              'Approve',
              'Approve' as SaleOrderAction,
              false,
              data,
            );
            auditConfirmModalRef.current?.closeModal();
          }}
        />
        <BatchDropdown
          tableRef={tableRef}
          title="新建售后单"
          customItems={{
            after: [
              {
                key: '1',
                authId: AfterSaleOrderPermission.新增售后单,
                label: (
                  <Typography.Link onClick={handleAddOrder}>
                    新建售后单
                  </Typography.Link>
                ),
              },
              {
                key: '3',
                authId: AfterSaleOrderPermission.手工下载售后单,
                label: (
                  <DownloadOrderModal reload={onReload} type="originOrder" />
                ),
              },
            ],
          }}
        />
        {/* <ConfirmReturnMoney handleQuery={handleQuery} tableRef={tableRef} /> */}
        <BatchDropdown
          tableRef={tableRef}
          title="提交供应商"
          customItems={{
            after: [
              {
                key: '1',
                authId: AfterSaleOrderPermission.提交供应商,
                label: (
                  <Typography.Link onClick={submitSupplier}>
                    提交供应商
                  </Typography.Link>
                ),
              },
              {
                key: '3',
                authId: AfterSaleOrderPermission.撤回供销售后,
                label: (
                  <Typography.Link
                    onClick={reverseDistributionOrderStatusCheck}
                  >
                    撤回供销售后
                  </Typography.Link>
                ),
              },
            ],
          }}
        />
        <BatchDropdown
          tableRef={tableRef}
          title="取消"
          customItems={{
            after: [
              {
                key: '1',
                authId: AfterSaleOrderPermission.取消,
                label: (
                  <Typography.Link onClick={cancelOrderStatusCheck}>
                    取消
                  </Typography.Link>
                ),
              },
              {
                key: '2',
                authId: AfterSaleOrderPermission.反取消,
                label: (
                  <Typography.Link onClick={cancelReverseOrderStatusCheck}>
                    反取消
                  </Typography.Link>
                ),
              },
            ],
          }}
        />

        <BatchDropdown
          tableRef={tableRef}
          title="推送云仓"
          customItems={{
            after: [
              {
                key: '1',
                authId: AfterSaleOrderPermission.推送云仓,
                label: (
                  <Typography.Link
                    onClick={() =>
                      generalCheck('Publish', 'pushCloudWarehouse')
                    }
                  >
                    推送云仓
                  </Typography.Link>
                ),
              },
              {
                key: '2',
                authId: AfterSaleOrderPermission.撤回云仓售后,
                label: (
                  <Typography.Link
                    onClick={() =>
                      generalCheck('Publish', 'revokeCloudWarehouseAfterSale')
                    }
                  >
                    撤回云仓售后
                  </Typography.Link>
                ),
              },
              {
                key: '3',
                authId: AfterSaleOrderPermission.同步奇门收货失败重试,
                label: (
                  <Typography.Link
                    onClick={() =>
                      generalCheck('Publish', 'syncQimenFailRetry')
                    }
                  >
                    同步奇门收货失败重试
                  </Typography.Link>
                ),
              },
            ],
          }}
        />

        <Button
          authId={AfterSaleOrderPermission.生成退货单}
          onClick={genGoodsReturnBill}
        >
          生成退货单
        </Button>
        <ImportButton
          authIds={{
            addImport: AfterSaleOrderPermission.导入售后单,
          }}
          businessType={ImportBusinessType.售后单导入}
          title="导入售后单"
          importDesc={[
            {
              text: '原始订单号和内部订单号至少填写其中一项',
            },
            {
              text: '导入模板中红色字段必填，若是退货退款、拒收退货和换货，还必须填写退货物流公司和退货物流单号。',
            },
            {
              text: '售后原因、类型请直接选择模板中提供的选项内容。',
            },
            {
              text: '售后类型为换货时，同规格编码的商品必须同时存在一条类型为换货和一条类型为退货的明细。',
            },
            {
              text: '关于收货人信息，默认与原订单一致，如需调整，导入成功后，请手动修改。',
            },
            {
              text: '同一售后单有多条商品的，请保持售后单基础信息（退货物流公司、退货物流单号、售后原因、退货仓库、售后备注）一致。',
            },
            {
              text: '售后金额不填写时，默认与订单销售金额一致，若原订单无该商品，默认为0。',
            },
          ]}
          importBtnText={{
            add: '导入售后单',
          }}
          onOk={handleImportAfterOrder}
        />
        <BatchDropdown
          tableRef={tableRef}
          title="批量修改"
          customItems={{
            after: [
              {
                key: '1',
                authId: AfterSaleOrderPermission.编辑,
                label: <UpdateFlagAndSellerRemark tableRef={tableRef} />,
              },
              {
                key: '2',
                authId: AfterSaleOrderPermission.编辑,
                label: <BatchUpdateWarehouse tableRef={tableRef} />,
              },
              {
                key: '3',
                authId: AfterSaleOrderPermission.取消异常,
                label: (
                  <Typography.Link
                    onClick={() => generalCheck('Exception', 'CancelException')}
                  >
                    取消异常
                  </Typography.Link>
                ),
              },
            ],
          }}
        />
      </Space>
    );
  }, [
    tableRef,
    actionsApproveModal,
    auditConfirmModalRef,
    handleAddOrder,
    onReload,
    submitSupplier,
    reverseDistributionOrderStatusCheck,
    cancelOrderStatusCheck,
    cancelReverseOrderStatusCheck,
    genGoodsReturnBill,
    handleImportAfterOrder,
    generalCheck,
  ]);

  const { hasAuth: editAuthAble } = useAuthProps({
    authId: AfterSaleOrderPermission.编辑,
  });
  const { openBillDetailTabByBillType } = useOpenTab();
  const { mutate: updateWarehouse } = useMutation(omsAfterSalesUpdateWarehouse);
  const columns = useMemo(() => {
    return getColumns({
      onReload,
      dataEnum,
      editAuthAble,
      openBillDetailTabByBillType,
      updateWarehouse,
    });
  }, [
    onReload,
    dataEnum,
    editAuthAble,
    openBillDetailTabByBillType,
    updateWarehouse,
  ]);

  const toolbarRight = useMemo(() => {
    return (
      <Flex align="center">
        <AfterSaleSetting authId={AfterSaleOrderPermission.售后设置} />
        <Flex className="p-xs">
          <ExportOrder
            tableId="afterSalesOrderList"
            detailTableId="afterSaleOrderSkuList"
            authId="2187"
            showReceiptInfo
            exportType={ExportBusinessType.售后处理导出}
            theme="售后单"
            idListKey="afterSaleOrderIdList"
            tableRef={tableRef}
            listColumns={columns}
            detailColumns={contextValues.exportDetailColumns}
            queryParams={queryParams}
          />
        </Flex>
      </Flex>
    );
  }, [columns, contextValues.exportDetailColumns, queryParams, tableRef]);

  const toolbarTop = useMemo(() => {
    return (
      <Flex className="p-[8px] pt-[12px]">
        {AfterSaleStatistics.map((el) => {
          return (
            <Tag
              key={el.value}
              onClick={() => setActiveStatisticsIndex(el.value)}
              className={`${activeStatisticsIndex === el.value ? 'text-primary' : ''} cursor-pointer`}
            >
              {el.label}
              <Link
                style={{
                  color:
                    afterStatistics?.[el.value] > 0 ? '#1677ff' : undefined,
                }}
                className="ml-[4px]"
              >
                {afterStatistics?.[el.value] || 0}
              </Link>
            </Tag>
          );
        })}
      </Flex>
    );
  }, [activeStatisticsIndex, afterStatistics, setActiveStatisticsIndex]);

  const { tabSearch } = useTabSearch();

  useEffect(() => {
    if (!isEmpty(tabSearch) && form) {
      form.resetFields();
      form.setFieldsValue(tabSearch);
      setTimeout(() => {
        onReload();
      }, 0);
    }
  }, [tabSearch, form, onReload]);

  return (
    <OrderContextProvider value={contextValues}>
      <Flex
        style={{ backgroundColor: token.colorBgContainer }}
        className="h-full w-full"
      >
        <BizTable
          manualRequest={!isEmpty(tabSearch)}
          requestConfig={{
            needHandleBatchQuery: true,
            api: omsAfterSalesBillListQuery(),
            extraParams: {
              statisticsQueryType: AfterSaleStatistics.find(
                (el) => el.value === activeStatisticsIndex,
              )?.key,
            },
            beforeData: {
              beforeSearchData,
              beforeListData,
            },
            batchQueryFieldsConfig,
          }}
          summaryApi={omsAfterSaleOrderTotalDataService({
            ...queryParams,
            statisticsQueryType: AfterSaleStatistics.find(
              (el) => el.value === activeStatisticsIndex,
            )?.key,
          })}
          summaryData={summaryData}
          search={{
            searchColumns,
            form,
            layout: 'vertical',
            initialValues: {
              timeType: AfterSaleTimeType.申请时间,
            },
          }}
          toolbar={{
            top: toolbarTop,
            left: toolbarLeft,
            right: toolbarRight,
          }}
          table={{
            id: 'afterSalesOrderList',
            rowKey: 'id',
            tableRef,
            columns,
            autoRowClickStyle: true,
            onRow: (record) => {
              return {
                onClick: () => {
                  onRowClick(record);
                },
              };
            },
            rowSelection: {
              type: 'checkbox',
            },
            pagination: {
              defaultPageSize: 200,
            },
            virtual: true,
          }}
          bottomView={<BottomView />}
          tableWrapperClassName="mx-xs"
        />
      </Flex>
    </OrderContextProvider>
  );
};

export default OrderList;
