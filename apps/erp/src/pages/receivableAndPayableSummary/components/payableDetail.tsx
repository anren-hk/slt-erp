import { useTabSearchParams } from '@/store/system';
import { Flex, IconFont } from '@slt/base-ui';
import { bigNumberCalc, type CommonRecord } from '@slt/base-utils';
import { BizTable, type ExportConfigApi } from '@slt/biz-ui';
import {
  financeContrastPayableDetailQuery,
  financeContrastSupplierDetailReconciliation,
  type RequestCollectionDetailQueryData,
  type ResponseDetailData,
  type ResponseDetailTotalData,
} from '@slt/services';
import { DEFAULT_AMOUNT, getSumToKeyByArray } from '@slt/utils';
import { useMemo, useRef, useState } from 'react';
import { useDetailColumns } from '../hooks/useDetailColumns';
import { EOperation } from '../types';
import { detailExportConfigMap } from '../utils';
import { StatisticsItem } from '@/components/biz/StatisticsItem';
import dayjs from 'dayjs';

interface DetailProps {
  detailType: EOperation;
}

function PayableDetail({ detailType }: DetailProps) {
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

  /** 是否为应付明细 */
  const isPayable = useMemo(
    () => detailType === EOperation.应付明细,
    [detailType],
  );

  const paymentText = useMemo(() => (isPayable ? '应' : '预'), [isPayable]);

  const beforeListData = (
    data: ResponseDetailData[],
    pageVO: unknown,
    allData: CommonRecord,
  ) => {
    const {
      // 应付/收发生额合计
      arrearsAmount = DEFAULT_AMOUNT,
      // 预付/收发生额合计
      advanceAmount = DEFAULT_AMOUNT,
      // 此前待付
      beforeAdvanceAmount = DEFAULT_AMOUNT,
      // 此前应付
      beforeArrearsAmount = DEFAULT_AMOUNT,
      // 前一页应付余额
      beforePagesArrearsAmount = DEFAULT_AMOUNT,
      // 前一页预付余额
      beforePagesAdvanceAmount = DEFAULT_AMOUNT,
    } = allData as ResponseDetailTotalData;
    setSummaryData({
      [amountKey]: amountKey === 'occurAmount' ? arrearsAmount : advanceAmount,
    });
    const amount = isPayable ? beforeArrearsAmount : beforeAdvanceAmount;
    setPreAmount(amount ?? DEFAULT_AMOUNT);

    if (data.length > 0) {
      const resultKey = isPayable ? 'balanceReceivable' : 'balanceAdvance';
      const itemKeys = isPayable ? 'occurAmount' : 'advanceAmount';
      const beforePagesAmount = isPayable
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
          proportion: 4,
        }}
        requestConfig={{
          api: {
            url: isPayable
              ? financeContrastSupplierDetailReconciliation().url
              : financeContrastPayableDetailQuery().url,
          },
          extraParams: isPayable ? {} : { receivableDetail: 0 },
          beforeData: {
            // NOTE: 请求前，需要将customerIds转为数组
            beforeSearchData: (data: CommonRecord) => {
              const { customer, bizUserIds } =
                data as RequestCollectionDetailQueryData;
              const newData: CommonRecord = { ...data };

              if (customer) {
                newData.customerIds = Array.isArray(customer)
                  ? customer.map((item) => item.value)
                  : [customer.value];
              }
              if (bizUserIds) {
                newData.bizUserIds = Array.isArray(bizUserIds)
                  ? bizUserIds
                  : [bizUserIds];
              }
              return newData;
            },
            beforeListData,
          },
        }}
        exportConfig={detailExportConfigMap[detailType] as ExportConfigApi}
        toolbar={{
          left: (
            <StatisticsItem
              icon={
                <IconFont type="icon-icon_jine" className="mr-xxs text-lg" />
              }
              label={`此前${paymentText}付`}
              value={preAmount}
              tooltip={`此前${paymentText}付指的是截止到查询开始时间之前我${isPayable ? '应该' : ''}付给供应商的历史${paymentText}付款合计`}
            />
          ),
        }}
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

export default PayableDetail;
