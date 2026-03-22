import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Flex,
  Form,
  Modal,
  Typography,
  msgSuccess,
  msgWarn,
  type IUploadFile,
} from '@slt/base-ui';
import {
  defaultDateFormat,
  judgeFormHasQueryValues,
  type CommonRecord,
} from '@slt/base-utils';
import {
  BizTable,
  ExportBusinessType,
  ImportBusinessType,
  ImportButton,
  type BizTableRef,
  type ExportParam,
} from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  omsSaleOrderSettleLogisticsCheckImport,
  omsSaleOrderSettleLogisticsCheckPage,
} from '@slt/services';
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import {
  formatSearchTimeParams,
  getColumns,
  getSearchColumns,
} from './columns';
import { CalculateFreightModal } from './components/calculateFreightModal/CalculateFreightModal';
import { LogisticsSettlementModal } from './components/logisticsSettlementModal/LogisticsSettlementModal';
import { LogisticsReconciliationSearchTimeType } from './data';
import { useTabSearch } from '@/store/system';
import dayjs from 'dayjs';

/**
 * @name 财务-对账-物流对账
 */
const LogisticsReconciliation = () => {
  const [form] = Form.useForm<CommonRecord>();
  const timeFormItemName =
    Form.useWatch<LogisticsReconciliationSearchTimeType>('timeType', form) ||
    LogisticsReconciliationSearchTimeType.发货时间;

  const [currentPageSize, setCurrentPageSize] = useState(20);
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);
  const { openTab } = useOpenTab();

  const { tabSearch = {} } = useTabSearch<{
    userLogisticsId?: string;
    customerName?: string;
    startTime?: string;
    endTime?: string;
  }>();
  const { userLogisticsId = '', startTime, endTime } = tabSearch;

  const initialValues = useMemo(() => {
    const startTimeValue =
      startTime && endTime
        ? dayjs(startTime)
        : dayjs().subtract(1, 'M').startOf('M');
    const endTimeValue =
      startTime && endTime
        ? dayjs(endTime)
        : dayjs().subtract(1, 'M').endOf('M');

    return {
      logisticsIdList: userLogisticsId ? [userLogisticsId] : undefined,
      [LogisticsReconciliationSearchTimeType.发货时间]: [
        startTimeValue,
        endTimeValue,
      ],
      startTime: startTimeValue.format(defaultDateFormat.time),
      endTime: endTimeValue.format(defaultDateFormat.time),
    };
  }, [userLogisticsId, endTime, startTime]);

  const { mutate: importAsync } = useMutation(
    omsSaleOrderSettleLogisticsCheckImport,
  );

  const onReload = useCallback(() => {
    tableRef.current?.reload();
  }, []);

  // 跳转费用单详情
  const toExpenseSheetDetail = useCallback(
    (record: CommonRecord) => {
      openTab(routerMap.expenseSheetView.route, {
        search: {
          id: record.incomeBillId,
        },
      });
    },
    [openTab],
  );

  // 跳转导入结果页
  const toImportResultPage = useCallback(() => {
    openTab(routerMap.importResult.route, {
      search: { businessType: ImportBusinessType.物流对账导入 },
    });
  }, [openTab]);

  // 导入账单
  const handleImport = useCallback(
    async (fileInfo: IUploadFile | undefined, cb?: () => void) => {
      const { url, size, name = '' } = fileInfo || {};
      if (!url || !size) {
        return;
      }

      const res = await importAsync({
        fileName: name,
        fileSize: size,
        fileUrl: url,
      });
      if (res.success) {
        cb?.();
        msgSuccess(
          <Typography.Text>
            操作成功，
            <Typography.Link onClick={toImportResultPage}>
              导入结果查询
            </Typography.Link>
          </Typography.Text>,
        );
      }
    },
    [importAsync, toImportResultPage],
  );

  // 导出物流对账
  const handleExport = useCallback(
    (exportApi?: (params: ExportParam) => Promise<void>) => {
      const formValues = form.getFieldsValue();
      const { logisticsNoListVagueType, timeType, ...queryParams } = formValues;
      const validValues = judgeFormHasQueryValues(queryParams);
      const saleOrderIdList =
        tableRef.current?.getSelectedRows()?.selectedRowKeys || [];

      if (!saleOrderIdList.length) {
        // 未勾选列表数据
        if (validValues) {
          // 存在查询条件
          Modal.confirm({
            title: '导出数据',
            content: (
              <Flex vertical>
                <Typography.Text>
                  您没有选中任何数据，将导出所有符合当前查询条件的数据!
                </Typography.Text>
                <Typography.Text type="secondary">
                  请尽可能设置精确的查询条件以节省导出时间。
                </Typography.Text>
              </Flex>
            ),
            okText: '确定导出',
            onOk: () => {
              // 导出所有符合查询条件的数据
              return exportApi?.({
                queryCondition: {
                  ...formatSearchTimeParams(timeFormItemName, formValues),
                  page: 1,
                  pageSize: currentPageSize,
                },
              });
            },
          });
        } else {
          msgWarn('请先输入查询条件');
          return;
        }
      } else {
        // 导出勾选的数据  后端要求带上固定的page pageSize及固定值
        exportApi?.({
          queryCondition: { saleOrderIdList, page: 1, pageSize: 10000 },
        });
      }
    },
    [form, timeFormItemName, currentPageSize],
  );

  const columns = useMemo(
    () => getColumns({ onReload, toExpenseSheetDetail }),
    [onReload, toExpenseSheetDetail],
  );
  const searchColumns = useMemo(
    () => getSearchColumns({ timeFormItemName }),
    [timeFormItemName],
  );

  const leftToolbar = useMemo((): ReactElement => {
    return (
      <Flex gap={8}>
        <LogisticsSettlementModal
          tableRef={tableRef}
          queryForm={form}
          timeFormItemName={timeFormItemName}
          onReload={onReload}
        />
        <ImportButton
          authIds={{ addImport: '2137' }}
          businessType={ImportBusinessType.物流对账导入}
          title="导入账单"
          type="default"
          importBtnText={{ add: '导入账单' }}
          importDesc={[{ text: '导入模板中红色字段必填' }]}
          onOk={handleImport}
        >
          导入账单
        </ImportButton>
        <CalculateFreightModal
          tableRef={tableRef}
          searchForm={form}
          timeFormItemName={timeFormItemName}
          onReload={onReload}
        />
      </Flex>
    );
  }, [form, handleImport, onReload, timeFormItemName]);

  return (
    <Flex vertical className="h-full w-full">
      <BizTable
        search={{
          initialValues,
          form,
          searchColumns,
          preserve: true,
        }}
        table={{
          id: 'logistics_reconciliation_table',
          columns,
          tableRef,
          rowKey: 'id',
          wrapperClassName: 'px-sm',
          rowSelection: { type: 'checkbox' },
          virtual: true,
        }}
        requestConfig={{
          api: omsSaleOrderSettleLogisticsCheckPage,
          beforeData: {
            beforeSearchData: (params) => {
              return formatSearchTimeParams(timeFormItemName, params);
            },
            beforeListData: (data, res: CommonRecord) => {
              const { pageSize = 20 } = res;
              setCurrentPageSize(pageSize);
              return data;
            },
          },
        }}
        toolbar={{
          left: leftToolbar,
        }}
        exportConfig={{
          businessType: ExportBusinessType.物流对账导出,
          authId: '2139',
          onExport: handleExport,
        }}
      />
    </Flex>
  );
};

export default LogisticsReconciliation;
