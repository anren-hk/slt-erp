import { useEffect, useMemo, useRef } from 'react';
import { isEmpty } from 'lodash-es';
import {
  Button,
  Flex,
  SettingOutlined,
  Space,
  SysTooltip,
  Tooltip,
  Typography,
  useDesignToken,
} from '@slt/base-ui';
import {
  BatchDropdown,
  BizTable,
  ImportBusinessType,
  ImportButton,
  QuerySchemeModule,
} from '@slt/biz-ui';
import {
  omsSaleOrderPage,
  omsSaleOrderTotalDataService,
  omsSaleOrderDeliveryAdvanceAsync,
  type SaleOrderPageDTO,
} from '@slt/services';
import CancelOrder from '@/pages/orderDetails/components/CancelOrder';
import { DownloadOrderModal } from '../../components/downloadOrderModal/DownloadOrderModal';
import { BottomView } from '../bottomView/BottomView';
import { OrderContextProvider } from '../context/PageContext';
import { useOrderList } from '../hooks/useOrderList';
import type { SaleOrderAction } from '../types';
import { EditExpress } from './components/editExpress/EditExpress';
import {
  EditExpressSingle,
  type EditExpressSingleRef,
} from './components/editExpressSingle/EditExpressSingle';
import { EditSellerRemarkAndFlag } from './components/editSellerRemarkAndFlag/EditSellerRemarkAndFlag';
import { EditTag } from './components/editTag/EditTag';
import { EditWarehouse } from './components/editWarehouse/EditWarehouse';
import { MergeOrderHand } from './components/mergeOrderHand/MergeOrderHand';
import { MergeOrderIntelligence } from './components/mergeOrderIntelligence/MergeOrderIntelligence';
import { MergeOrderRestore } from './components/mergeOrderRestore/MergeOrderRestore';
import { SpecifySupplier } from './components/specifySupplier/SpecifySupplier';
import { SplitOrder } from './components/splitOrder/SplitOrder';
import { SplitOrderByStrategy } from './components/splitOrderByStrategy/SplitOrderByStrategy';
import { SplitOrderRestore } from './components/splitOrderRestore/SplitOrderRestore';
import { TransferDistributionOrder } from './components/transferDistributionOrder/TransferDistributionOrder';
import { TransferSelfOrder } from './components/transferSelfOrder/TransferSelfOrder';
import { BatchChangeGoods } from './components/batchChangeGoods/BatchChangeGoods';
import { batchQueryFieldsConfig, summaryData } from './columns';
import { ShopGoodsMapping } from '../bottomView/components/shopGoodsMapping/ShopGoodsMapping';
import { useTabSearch } from '@/store/system';
import { TurnException } from './components/turnException/TurnException';
import { ReverseApprove } from './components/reverseApprove/ReverseApprove';
import { EditSystemRemark } from './components/editSystemRemark/EditSystemRemark';
import { ExportOrder } from './components/exportOrder/ExportOrder';
import { TableActionCondition } from '@/components/biz';
import ApplyAfterSale from './components/applyAfterSale/Index';
import { SplitGroupGoods } from './components/splitGroupGoods/SplitGroupGoods';
import { reCalcStrategyData, searchInitialValues } from '../constants';
import { OrderSetting } from './components/orderSetting/OrderSetting';
import { MarkNotDelivery } from './components/markNotDelivery/MarkNotDelivery';
import { authIdsMap } from '@/constants/authIds';
import { SupplyAgainOriginalGoods } from './components/supplyAgainOriginalGoods/SupplyAgainOriginalGoods';

import {
  OrderDetails,
  type OrderDetailsRef,
} from '../../../orderDetails/OrderDetails';
import { useOrderContextMenu } from '../hooks/useOrderContextMenu';
import type { ApplyAfterSaleRef } from './components/applyAfterSale/Index';
import type { EditExpressRef } from './components/editExpress/EditExpress';
import type { CancelOrderRef } from '@/pages/orderDetails/components/CancelOrder';
import type { ExceptionModalRef } from '@/components/biz/selectExceptionModal/SelectExceptionModal';

const defaultSize = 300;

const OrderList = () => {
  const orderDetailsRef = useRef<OrderDetailsRef>(null);
  const applyAfterSaleRef = useRef<ApplyAfterSaleRef>(null);
  const editExpressRef = useRef<EditExpressRef>(null);
  const cancelOrderRef = useRef<CancelOrderRef>(null);
  const turnExceptionRef = useRef<ExceptionModalRef>(null);
  const editExpressSingleRef = useRef<EditExpressSingleRef>(null);
  const token = useDesignToken();
  const {
    searchColumns,
    columns,
    form,
    tableRef,
    queryParams,
    selectedRow,
    orderEnums,
    actionsApproveModal,
    exceptionCountStatus,
    orderStatusCount,
    canMergeShipping,
    isLayoutLeftRight,
    onRequestFinally,
    beforeSearchData,
    beforeListData,
    onRowClick,
    onReload,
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
  } = useOrderList();

  const values = useMemo(() => {
    return {
      tableRef,
      form,
      queryParams,
      selectedRow,
      orderEnums,
      exceptionCountStatus,
      orderStatusCount,
      onReload,
      getCheckedRows,
    };
  }, [
    tableRef,
    form,
    queryParams,
    selectedRow,
    orderEnums,
    exceptionCountStatus,
    orderStatusCount,
    onReload,
    getCheckedRows,
  ]);

  const toolbarLeft = useMemo(() => {
    const approveList = actionsApproveModal['Approve'].map(
      ({ title, action, authId, tooltips }) => {
        return {
          key: action,
          label: (
            <Typography.Text
              onClick={() => generalCheck('Approve', action as SaleOrderAction)}
              authId={authId}
            >
              {title}
              {tooltips ? <SysTooltip title={tooltips} /> : null}
            </Typography.Text>
          ),
          authId,
        };
      },
    );

    /**反审核 */
    approveList.splice(1, 0, {
      key: 'reverseApprove',
      label: <ReverseApprove />,
      authId: '756',
    });

    return (
      <Space className="mx-xs" wrap>
        <BatchDropdown
          tableRef={tableRef}
          buttonProps={{ type: 'primary' }}
          title="审核"
          customItems={{
            after: approveList,
          }}
        />
        <BatchDropdown
          tableRef={tableRef}
          title="新建订单"
          customItems={{
            after: [
              {
                key: '1',
                label: (
                  <Typography.Link onClick={handleAddOrder} authId="757">
                    新建订单
                  </Typography.Link>
                ),
                authId: '757',
              },
              {
                key: '2',
                label: (
                  <Typography.Link onClick={handleCopyOrder} authId="757">
                    复制订单
                  </Typography.Link>
                ),
                authId: '757',
              },
              {
                key: '3',
                label: <DownloadOrderModal type="systemOrder" authId="759" />,
                authId: '759',
              },
            ],
          }}
        />
        <TurnException ref={turnExceptionRef} />
        <Button
          onClick={() => generalCheck('Exception', 'CancelException')}
          authId="762"
        >
          取消异常
        </Button>
        <BatchDropdown
          tableRef={tableRef}
          title="批量修改"
          customItems={{
            after: [
              {
                key: '1',
                label: (
                  <EditExpress
                    ref={editExpressRef}
                    authId="763"
                    queryParams={queryParams}
                    tableRef={tableRef}
                    onReload={onReload}
                  />
                ),
                authId: '763',
              },
              {
                key: '2',
                label: <EditWarehouse />,
                authId: '764',
              },
              {
                key: '3',
                label: <EditTag />,
                authId: '765',
              },
              {
                key: '4',
                label: <EditSellerRemarkAndFlag />,
                authId: '766',
              },
              {
                key: '5',
                label: <EditSystemRemark />,
                authId: '767',
              },
              {
                key: '6',
                label: <BatchChangeGoods />,
                authId: '2120',
              },
              {
                key: '7',
                label: <MarkNotDelivery />,
                authId: authIdsMap.order.markVirtualDelivery,
              },
            ],
          }}
        />
        <BatchDropdown
          tableRef={tableRef}
          title="合并&拆分"
          customItems={{
            after: [
              {
                key: '1',
                label: <MergeOrderIntelligence />,
                authId: '770',
              },
              {
                key: '2',
                label: <MergeOrderHand canMergeShipping={canMergeShipping} />,
                authId: '771',
              },
              {
                key: '3',
                label: <MergeOrderRestore />,
                authId: '772',
              },
              {
                key: '4',
                label: <SplitOrder />,
                authId: '773',
              },
              {
                key: '5',
                label: <SplitOrderByStrategy />,
                authId: '774',
              },
              {
                key: '6',
                label: <SplitOrderRestore />,
                authId: '775',
              },
            ],
          }}
        />
        <BatchDropdown
          tableRef={tableRef}
          title="批量操作"
          customItems={{
            after: [
              {
                key: '1',
                label: (
                  <CancelOrder
                    authId="776"
                    type="text"
                    ref={cancelOrderRef}
                    checkStatus={() => {
                      return generalCheck('Cancel', 'CancelOrder');
                    }}
                    onOk={(value) => handleCancel(value)}
                  />
                ),
                authId: '776',
              },
              {
                key: '2',
                label: (
                  <Typography.Link
                    onClick={() => generalCheck('Cancel', 'ReverseCancelOrder')}
                    authId="777"
                  >
                    反取消订单
                  </Typography.Link>
                ),
                authId: '777',
              },
              {
                key: '3',
                label: <TransferSelfOrder />,
                authId: '778',
              },
              {
                key: '4',
                label: <TransferDistributionOrder />,
                authId: '779',
              },
              {
                key: '5',
                label: <SpecifySupplier />,
                authId: '2062',
              },
              {
                key: '6',
                label: (
                  <Typography.Link
                    onClick={handleSaleOrderGenBill}
                    authId="2063"
                  >
                    生成出库单
                  </Typography.Link>
                ),
                authId: '2063',
              },
              {
                key: '7',
                label: <SplitGroupGoods />,
                authId: '2328',
              },
              {
                key: '8',
                label: '重算策略',
                type: 'group',
                children: reCalcStrategyData?.map((item) => {
                  return {
                    key: `8-${item.value}`,
                    label: (
                      <Typography.Link
                        onClick={() => handleReCalcStrategy(item.value)}
                      >
                        {item.label}
                      </Typography.Link>
                    ),
                    authId: item.authId,
                  };
                }),
              },
            ],
          }}
        />
        <BatchDropdown
          tableRef={tableRef}
          title="同步发货"
          customItems={{
            after: [
              {
                key: '0',
                label: (
                  <TableActionCondition<SaleOrderPageDTO>
                    isAsync
                    title="平台预发货"
                    tableRef={tableRef}
                    queryParams={queryParams}
                    request={omsSaleOrderDeliveryAdvanceAsync}
                    trigger={<Typography.Link>平台预发货</Typography.Link>}
                  />
                ),
                authId: '780',
              },
              {
                key: '1',
                label: (
                  <Typography.Link onClick={handleDeliveryFailedRetry}>
                    发货失败重试
                  </Typography.Link>
                ),
                authId: '2118',
              },
              {
                key: '2',
                label: (
                  <SysTooltip
                    title="将同步发货失败的记录标记为已处理"
                    placement="top"
                    wrapperClassName="w-full py-[5px]"
                  >
                    <Typography.Text
                      className="!pr-[2px]"
                      onClick={handleMarkProcessed}
                    >
                      标记已处理
                    </Typography.Text>
                  </SysTooltip>
                ),
                authId: '2119',
              },
            ],
          }}
        />
        <ShopGoodsMapping />
        <BatchDropdown
          tableRef={tableRef}
          title="申请售后"
          customItems={{
            after: [
              {
                key: '0',
                label: (
                  <ApplyAfterSale ref={applyAfterSaleRef} tableRef={tableRef} />
                ),
                authId: authIdsMap.order.applyAfterSale,
              },
              {
                key: '1',
                label: <SupplyAgainOriginalGoods />,
                authId: authIdsMap.order.supplyAgainOriginalGoods,
              },
            ],
          }}
        />
        <ImportButton
          authIds={{
            addImport: '2121',
          }}
          businessType={ImportBusinessType.订单导入}
          title="导入订单（按店铺）"
          importDesc={[
            {
              text: '导入模板中红色字段必填',
            },
            {
              text: '同一店铺，线上交易单号不能和系统内已有的重复，否则导入失败',
            },
            {
              text: '同一订单多条商品的请保持订单基础信息（店铺、收件人信息、线上交易单号）一致',
            },
            {
              text: '收件人省市区可不填，将包含省市区的完整地址填写到详细地址列，系统会自动解析，解析失败的请手动处理',
            },
          ]}
          importBtnText={{
            add: '订单导入',
          }}
          onOk={handleImportOrder}
        />
      </Space>
    );
  }, [
    actionsApproveModal,
    tableRef,
    handleAddOrder,
    handleCopyOrder,
    queryParams,
    onReload,
    canMergeShipping,
    handleSaleOrderGenBill,
    handleDeliveryFailedRetry,
    handleMarkProcessed,
    handleImportOrder,
    generalCheck,
    handleCancel,
    handleReCalcStrategy,
  ]);

  const toolbarRight = useMemo(() => {
    return (
      <Space className="ml-xs mr-sm h-[32px]">
        <OrderSetting
          authId="782"
          title="订单设置"
          btnText={
            <Tooltip title="订单设置">
              <SettingOutlined className="relative top-[-1px] mr-[2px] px-xs text-[16px]" />
            </Tooltip>
          }
        />
        <ExportOrder />
      </Space>
    );
  }, []);

  const { tabSearch } = useTabSearch();

  const { getRowContextMenu } = useOrderContextMenu({
    generalCheck,
    orderDetailsRef,
    applyAfterSaleRef,
    editExpressRef,
    tableRef,
    cancelOrderRef,
    turnExceptionRef,
    editExpressSingleRef,
  });

  /**2025.6.3客户问题hotFix:
   * 首页进入订单处理,进入页面的时候查询了2次，
   * 一次查询全部的，一次查询对应的查询参数，有时候查询结果加载慢被查询全部的结果给覆盖了(偶发性),导致列表数据不对 */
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
    <OrderContextProvider value={values}>
      <Flex
        style={{ backgroundColor: token.colorBgContainer }}
        className="h-full w-full"
      >
        <BizTable
          manualRequest={!isEmpty(tabSearch)}
          rowContextMenu={getRowContextMenu}
          requestConfig={{
            api: omsSaleOrderPage(),
            extraParams: {
              supportSwitchDisplay: isLayoutLeftRight,
            },
            beforeData: {
              beforeSearchData,
              beforeListData,
            },
            needHandleBatchQuery: true,
            batchQueryFieldsConfig,
            onRequestFinally,
          }}
          search={{
            searchColumns,
            form,
            layout: 'vertical',
            initialValues: searchInitialValues,
            enableQuerySettings: true,
            enableFormAnchorPoint: true,
            id: '1766107456',
            querySchemeConfig: {
              type: QuerySchemeModule.orderManagement,
            },
            showQueryBtnLoading: true,
          }}
          toolbar={{
            left: toolbarLeft,
            right: toolbarRight,
          }}
          table={{
            id: 'systemOrder',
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
              showQuickJumper: false,
              simple: { readOnly: true },
            },
            virtual: true,
          }}
          summaryApi={omsSaleOrderTotalDataService}
          summaryData={summaryData}
          bottomView={{
            showBottomView: !isLayoutLeftRight,
            bottomViewNode: <BottomView />,
          }}
          tableWrapperClassName="mx-xs"
          verticalSplitPaneConfig={{
            defaultSize,
            minSize: defaultSize,
            maxSize: defaultSize,
          }}
        />
        <OrderDetails ref={orderDetailsRef} saleOrderId="" hideTrigger />
        <ApplyAfterSale
          ref={applyAfterSaleRef}
          tableRef={tableRef}
          hideTrigger
        />
        <EditExpress
          ref={editExpressRef}
          hideTrigger
          queryParams={queryParams}
          tableRef={tableRef}
          onReload={onReload}
        />
        <EditExpressSingle
          ref={editExpressSingleRef}
          hideTrigger
          orderId=""
          onReload={onReload}
        />
        <CancelOrder ref={cancelOrderRef} hideTrigger reload={onReload} />
        <EditExpressSingle onReload={onReload} orderId="" hideTrigger />
      </Flex>
    </OrderContextProvider>
  );
};

export default OrderList;
