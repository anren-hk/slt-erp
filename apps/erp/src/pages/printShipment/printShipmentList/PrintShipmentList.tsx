import { useMemo } from 'react';
import {
  Button,
  Flex,
  Space,
  Switch,
  SysTooltip,
  Typography,
  useDesignToken,
} from '@slt/base-ui';
import { BatchDropdown, BizTable } from '@slt/biz-ui';
import {
  omsSaleOrderDeliveryPage,
  omsSaleOrderDeliveryTotalDataService,
} from '@slt/services';
import { BottomView } from '../bottomView/BottomView';
import { PrintShipmentContextProvider } from '../context/PageContext';
import { usePrintShipmentList } from '../hooks/usePrintShipmentList';
import {
  batchQueryFieldsConfig,
  getColumns,
  summaryData,
  getSearchColumns,
} from './columns';
import { EditExpress } from '@/pages/order/orderManagement/orderList/components/editExpress/EditExpress';
import { DeliveryByHand } from './components/deliveryByHand/DeliveryByHand';
import { PrintModal } from './components/printModal/PrintModal';
import { PrintType } from './components/printModal/types';
import { ImportShipmentModal } from '@/pages/scanShipment/components/importShipmentModal/ImportShipmentModal';
import { LogisticsWayBillModal } from './components/logisticsWayBillModal/LogisticsWayBillModal';

const PrintShipmentList = () => {
  const token = useDesignToken();

  const {
    form,
    tableRef,
    queryParams,
    selectedRow,
    printedDelivery,
    orderStatusList,
    beforeSearchData,
    beforeListData,
    onRowClick,
    onReload,
    getCheckedRows,
    handleClearLogisticsNo,
    handleRecycleCheck,
    handleBatchDelivery,
    handleBatchDeliveryResult,
    onSwitchChange,
    getPrintedDeliveryConfig,
  } = usePrintShipmentList();

  const values = useMemo(() => {
    return {
      tableRef,
      queryParams,
      selectedRow,
      onReload,
      getCheckedRows,
      handleBatchDeliveryResult,
      getPrintedDeliveryConfig,
    };
  }, [
    getCheckedRows,
    getPrintedDeliveryConfig,
    handleBatchDeliveryResult,
    queryParams,
    onReload,
    selectedRow,
    tableRef,
  ]);
  const toolbarLeft = useMemo(() => {
    return (
      <Space className="mx-xs">
        <BatchDropdown
          tableRef={tableRef}
          title="获取电子面单"
          buttonProps={{
            type: 'primary',
          }}
          customItems={{
            after: [
              {
                key: '1',
                label: <LogisticsWayBillModal />,
                authId: '2020',
              },
              {
                key: '2',
                label: (
                  <Typography.Link
                    onClick={handleClearLogisticsNo}
                    authId="2027"
                  >
                    清空单号
                  </Typography.Link>
                ),
                authId: '2027',
              },
              {
                key: '3',
                label: (
                  <Typography.Link onClick={handleRecycleCheck} authId="2028">
                    清空并回收单号
                  </Typography.Link>
                ),
                authId: '2028',
              },
            ],
          }}
        />
        <PrintModal printType={PrintType.LogisticsBill} authId="2021" />
        <Button onClick={handleBatchDelivery} authId="2024">
          批量发货
        </Button>
        <PrintModal printType={PrintType.DeliveryBill} authId="2022" />
        <PrintModal printType={PrintType.SummaryBill} authId="2023" />
        <DeliveryByHand />
        <EditExpress
          authId="2026"
          btnText="批量修改物流"
          queryParams={queryParams}
          tableRef={tableRef}
          onReload={onReload}
        />
        <ImportShipmentModal isScanShipment={false} />
      </Space>
    );
  }, [
    tableRef,
    handleClearLogisticsNo,
    handleRecycleCheck,
    handleBatchDelivery,
    queryParams,
    onReload,
  ]);

  const toolbarRight = useMemo(() => {
    return (
      <Space className="ml-xs mr-sm">
        <Flex className="whitespace-nowrap">
          <SysTooltip title="开启此参数，打印物流单成功后自动执行发货，无需点击批量发货。">
            打单后直接发货
          </SysTooltip>
          <Switch
            checkedChildren="开"
            unCheckedChildren="关"
            className="ml-xxs"
            checked={printedDelivery}
            onChange={onSwitchChange}
          />
        </Flex>
      </Space>
    );
  }, [onSwitchChange, printedDelivery]);

  const searchColumns = useMemo(() => {
    return getSearchColumns({
      form,
      orderStatusList,
    });
  }, [form, orderStatusList]);

  const columns = useMemo(() => {
    return getColumns();
  }, []);

  return (
    <PrintShipmentContextProvider value={values}>
      <Flex
        style={{ backgroundColor: token.colorBgContainer }}
        className="h-full w-full"
      >
        <BizTable
          requestConfig={{
            api: omsSaleOrderDeliveryPage(),
            needHandleBatchQuery: true,
            beforeData: {
              beforeSearchData,
              beforeListData,
            },
            batchQueryFieldsConfig,
          }}
          search={{
            searchColumns,
            form,
            layout: 'vertical',
            showQueryBtnLoading: true,
          }}
          toolbar={{
            left: toolbarLeft,
            right: toolbarRight,
          }}
          table={{
            id: 'printShipmentList',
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
          summaryApi={omsSaleOrderDeliveryTotalDataService}
          summaryData={summaryData}
          bottomView={<BottomView />}
          tableWrapperClassName="mx-xs"
        />
      </Flex>
    </PrintShipmentContextProvider>
  );
};

export default PrintShipmentList;
