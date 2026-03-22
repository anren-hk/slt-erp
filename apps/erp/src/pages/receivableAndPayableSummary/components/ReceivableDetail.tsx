import { Flex, IconFont } from '@slt/base-ui';
import { EOperation } from '../types';
import { BizTable, type ExportConfigApi } from '@slt/biz-ui';
import { useMemo, useRef, useState } from 'react';
import { useDetailColumns } from '../hooks/useDetailColumns';
import {
  basicArrearsDetailQuery,
  basicAdvanceDetailQuery,
  type ResponseDetailData,
  type RequestCollectionDetailQueryData,
  type ResponseDetailTotalData,
} from '@slt/services';
import { useTabSearchParams } from '@/store/system';
import { detailExportConfigMap } from '../utils';
import { bigNumberCalc, type CommonRecord } from '@slt/base-utils';
import { DEFAULT_AMOUNT, getSumToKeyByArray } from '@slt/utils';
import { StatisticsItem } from '@/components/biz/StatisticsItem';
import dayjs from 'dayjs';

interface DetailProps {
  detailType: EOperation;
}

function ReceivableDetail({ detailType }: DetailProps) {
  const tableRef = useRef(null);
  const { searchColumns, tableColumns, amountKey } =
    useDetailColumns(detailType);
  const [preAmount, setPreAmount] = useState<string>();
  const [summaryData, setSummaryData] = useState<CommonRecord>({});

  const searchParams = useTabSearchParams();
  const customerId = searchParams.get('customerId');
  const customerName = searchParams.get('customerName');
  const startTime = searchParams.get('startTime');
  const endTime = searchParams.get('endTime');

  /** 是否为应收明细 */
  const isReceivable = useMemo(
    () => detailType === EOperation.应收明细,
    [detailType],
  );

  const receiveText = useMemo(
    () => (isReceivable ? '应' : '预'),
    [isReceivable],
  );

  const beforeListData = (
    data: ResponseDetailData[],
    pageVO: unknown,
    allData: CommonRecord,
  ) => {
    const {
      // 应收发生额合计
      arrearsAmount = DEFAULT_AMOUNT,
      // 预收发生额合计
      advanceAmount = DEFAULT_AMOUNT,
      // 此前待收
      beforeAdvanceAmount = DEFAULT_AMOUNT,
      // 此前应收
      beforeArrearsAmount = DEFAULT_AMOUNT,
      // 前一页应收余额
      beforePagesArrearsAmount = DEFAULT_AMOUNT,
      // 前一页预收余额
      beforePagesAdvanceAmount = DEFAULT_AMOUNT,
    } = allData as ResponseDetailTotalData;
    setSummaryData({
      [amountKey]:
        detailType === EOperation.应付明细 || isReceivable
          ? arrearsAmount
          : advanceAmount,
    });
    const amount = isReceivable ? beforeArrearsAmount : beforeAdvanceAmount;
    setPreAmount(amount ?? DEFAULT_AMOUNT);

    if (data.length > 0) {
      const resultKey = isReceivable ? 'balanceReceivable' : 'balanceAdvance';
      const itemKeys = isReceivable ? 'occurAmount' : 'advanceAmount';
      const beforePagesAmount = isReceivable
        ? beforePagesArrearsAmount
        : beforePagesAdvanceAmount;
      const initValue = bigNumberCalc(`${amount} + ${beforePagesAmount}`);
      const newData = getSumToKeyByArray(initValue, data, resultKey, [
        itemKeys,
      ]);
      return newData;
    }
    return data;
  };

  const initialValues = useMemo(() => {
    return {
      // customerIds: customerId ?? undefined,
      customer:
        customerId && customerName
          ? { label: customerName, value: customerId }
          : undefined,
      ...(startTime && endTime
        ? {
            billDateRange: [dayjs(startTime), dayjs(endTime)],
            startTime,
            endTime,
          }
        : {}),
    };
  }, [customerId, customerName, startTime, endTime]);

  return (
    <Flex className="h-full w-full">
      <BizTable
        search={{
          searchColumns,
          initialValues,
        }}
        requestConfig={{
          api: {
            url: isReceivable
              ? basicArrearsDetailQuery().url
              : basicAdvanceDetailQuery().url,
          },
          extraParams: isReceivable ? {} : { receivableDetail: 0 },
          beforeData: {
            // NOTE: 请求前，需要将customerIds转为数组
            beforeSearchData: (data: RequestCollectionDetailQueryData) => {
              const { customer, bizUserIds } = data;
              if (customer) {
                data.customerIds = Array.isArray(customer)
                  ? customer.map((item) => item.value)
                  : [customer.value];
              }
              if (bizUserIds) {
                data.bizUserIds = Array.isArray(bizUserIds)
                  ? bizUserIds
                  : [bizUserIds];
              }
              return data;
            },
            beforeListData,
          },
        }}
        toolbar={{
          left: (
            <StatisticsItem
              icon={
                <IconFont type="icon-icon_jine" className="mr-xxs text-lg" />
              }
              label={`此前${receiveText}收`}
              value={preAmount}
              tooltip={`此前${receiveText}收指的是截止到查询开始时间之前对该客户收的历史${receiveText}收款合计`}
            />
          ),
        }}
        exportConfig={detailExportConfigMap[detailType] as ExportConfigApi}
        table={{
          tableRef,
          id: 'summaryDetail',
          columns: tableColumns,
          rowSelection: false,
          wrapperClassName: 'px-xs',
        }}
        summaryData={summaryData}
      />
    </Flex>
  );
}

export default ReceivableDetail;
