import { Flex, Form } from '@slt/base-ui';
import { BizTable, ExportBusinessType, type BizTableRef } from '@slt/biz-ui';
import { useSummaryColumns } from './hooks/useSummaryColumns';
import { useMemo, useRef } from 'react';
import {
  basicReceivableSummaryQuery,
  financeAccountPayableSummaryQuery,
  financeAccountPayableTotalDataService,
  type ResponseSummaryData,
} from '@slt/services';
import { defaultDateFormat } from '@slt/base-utils';
import dayjs from 'dayjs';
import type { SummarySearchFormValues } from './types';

type Props = {
  type: 'receivable' | 'payable';
};

const exportConfigMap = {
  payable: {
    businessType: ExportBusinessType.应付账款汇总导出,
    authId: '2195',
  },
  receivable: {
    businessType: ExportBusinessType.应收账款汇总导出,
    authId: '2194',
  },
} as const;

export const SummaryPage = ({ type }: Props) => {
  const [form] = Form.useForm<SummarySearchFormValues>();
  const { searchColumns, tableColumns, summaryData } = useSummaryColumns({
    type,
    form,
  });
  const tableRef = useRef<BizTableRef<ResponseSummaryData>>(null);

  const initialValues = useMemo(() => {
    const timeRange = [dayjs().startOf('year'), dayjs()];
    return {
      amountShowType: 0,
      time: timeRange,
      startTime: timeRange[0].format(defaultDateFormat.startTime),
      endTime: timeRange[1].format(defaultDateFormat.lastTime),
    };
  }, []);

  return (
    <Flex className="h-full w-full">
      <BizTable
        search={{
          form,
          searchColumns,
          initialValues,
        }}
        requestConfig={{
          api: {
            url:
              type === 'receivable'
                ? basicReceivableSummaryQuery().url
                : financeAccountPayableSummaryQuery().url,
          },
          beforeData: {
            // NOTE: 请求前，需要将customerId转为数组
            beforeSearchData: (data) => {
              const { customerId, ...rest } = data;
              if (customerId) {
                return { ...rest, customerIds: [customerId] };
              }
              return data;
            },
          },
        }}
        exportConfig={exportConfigMap[type]}
        table={{
          tableRef,
          id: 'receivableSummary',
          columns: tableColumns,
          rowSelection: false,
          rowKey: 'customerId',
          wrapperClassName: 'px-sm',
          onRow: (record) => ({
            onClick: () => {
              tableRef.current?.setSelectedRows([record]);
            },
          }),
        }}
        summaryApi={financeAccountPayableTotalDataService({
          amountType: type === 'receivable' ? 1 : 2,
        })}
        summaryData={summaryData}
      />
    </Flex>
  );
};
