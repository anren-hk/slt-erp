import {
  Alert,
  Button,
  Flex,
  msgInfo,
  Typography,
  type StrOption,
} from '@slt/base-ui';
import { BizTable, ExportBusinessType, type BizTableRef } from '@slt/biz-ui';
import {
  basicExpiredQuery,
  type CommonTableResultVO,
  type ResponseExpiredData,
} from '@slt/services';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useColumns } from './useColumns';
import type { CreditAvailableStatusEnum } from '@slt/utils';
import { DEFAULT_AMOUNT, getDateTimeRangesMap } from '@slt/utils';
import ModifyExpirationTimeModal from './ModifyExpirationTimeModal';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';
import { defaultDateFormat } from '@slt/base-utils';
import { useTabSearch } from '@/store/system';
import { isNil } from 'lodash-es';
import type { Dayjs } from 'dayjs';

type FormValues = {
  billDateRange?: Dayjs[];
  billStartTime?: string;
  billEndTime?: string;
  customers?: StrOption[];
  creditAvailableStatus?: CreditAvailableStatusEnum;
  billNo?: string;
  billTypes?: string[];
  businessTypes?: string[];
  salesManIds?: string[];
  expiredDateRange?: Dayjs[];
  expiredStartTime?: string;
  expiredEndTime?: string;
};

function OverdueReceivables() {
  const tableRef = useRef<BizTableRef<ResponseExpiredData>>(null);
  const { searchColumns, tableColumns, setBusinessTypes } = useColumns({
    tableRef,
  });
  const [expiredAmount, setExpiredAmount] = useState(DEFAULT_AMOUNT);

  const { openTab } = useOpenTab();
  const { tabSearch } = useTabSearch<{
    creditAvailableStatus?: CreditAvailableStatusEnum;
    customers?: StrOption[];
  }>();
  const {
    creditAvailableStatus: searchCreditAvailableStatus,
    customers: searchCustomers,
  } = tabSearch || {};

  const handleToCollection = () => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;
    if (!selectedRows || selectedRows.length === 0) {
      return openTab(routerMap.receivedBillAdd.route);
    }

    const firstCustomerId = selectedRows[0].customerId;
    const isSameAllCustomerId = selectedRows.every(
      (obj) => obj.customerId === firstCustomerId,
    );
    if (!isSameAllCustomerId) {
      return msgInfo('仅支持针对单个客户收款，请选择同一个客户的单据后操作');
    }

    openTab(routerMap.receivedBillAdd.route, {
      tabSearch: {
        ids: selectedRows.map((item) => item.id),
        customer: {
          label: selectedRows[0].customerName,
          value: firstCustomerId,
        },
      },
    });
  };

  const toDistributorMgmtPage = useCallback(() => {
    openTab(routerMap.distributorMgmt.route);
  }, [openTab]);

  const initialValues = useMemo(() => {
    const last90Days = getDateTimeRangesMap().last90Days;

    if (isNil(searchCreditAvailableStatus)) {
      return {
        billDateRange: last90Days,
        billStartTime: last90Days[0].format(defaultDateFormat.time),
        billEndTime: last90Days[1].format(defaultDateFormat.time),
      };
    } else {
      return {
        creditAvailableStatus: searchCreditAvailableStatus,
        customers: searchCustomers,
        customerIds: Array.isArray(searchCustomers)
          ? searchCustomers.map((r) => r.value)
          : [],
      };
    }
  }, [searchCreditAvailableStatus, searchCustomers]);

  return (
    <Flex vertical className="h-full w-full">
      <div className="bg-white px-xs pt-xs">
        <Alert
          type="info"
          message={
            <Flex vertical>
              <Typography.Text>
                存在超期应收款的客户，系统会自动冻结该客户的信用额度，冻结后在做订单审核推单/销售出库单/其他收入单时都会阻止。若不想阻止该客户的正常业务，可以有如下处理方式：
              </Typography.Text>
              <Typography.Text>
                1、对该客户的所有超期单据做收款，收款完成后会自动解除信用冻结
              </Typography.Text>
              <Typography.Text>
                2、延长该客户的所有超期单据的还款到期时间，延长后会自动解除信用冻结
              </Typography.Text>
              <Typography.Text>
                3、到【
                <Typography.Link onClick={toDistributorMgmtPage}>
                  客户管理-批量操作
                </Typography.Link>
                】去手工解除该客户的信用冻结状态（该种处理方式只能解决临时推单的问题，但是当晚12点的时候由于还是存在超期应收单据，会再次被系统自动冻结信用额度）
              </Typography.Text>
            </Flex>
          }
        />
      </div>
      <BizTable
        search={{
          initialValues,
          searchColumns,
          onReset: () => {
            setBusinessTypes([]);
          },
        }}
        requestConfig={{
          api: {
            url: basicExpiredQuery().url,
          },
          beforeData: {
            // NOTE: 后端要求billNos需要传数组
            beforeSearchData: (data: FormValues) => {
              const { billNo, customers, ...rest } = data;
              const billNos = billNo || billNo === '' ? [billNo] : [];
              const customerIds = customers?.map((item) => item.value) || [];

              return { ...rest, billNos, customerIds };
            },
            beforeListData: (data, pageVO, allData) => {
              const { expiredAmount = DEFAULT_AMOUNT } =
                allData as CommonTableResultVO<ResponseExpiredData> & {
                  expiredAmount?: string;
                };
              setExpiredAmount(expiredAmount);
              return data;
            },
          },
        }}
        toolbar={{
          left: (
            <Flex>
              <Button
                authId="815"
                type="primary"
                className="mr-sm"
                onClick={handleToCollection}
              >
                去收款
              </Button>
              <ModifyExpirationTimeModal tableRef={tableRef} />
            </Flex>
          ),
          right: (
            <Typography.Text className="mr-xs">
              合计超期金额：
              <Typography.Text type="danger" strong>
                {expiredAmount}
              </Typography.Text>
            </Typography.Text>
          ),
        }}
        exportConfig={{
          businessType: ExportBusinessType.超期应收款导出,
          authId: '2196',
        }}
        table={{
          tableRef,
          id: 'overdueReceivables',
          columns: tableColumns,
          rowSelection: {
            type: 'checkbox',
          },
          rowKey: 'id',
          wrapperClassName: 'px-sm',
        }}
      />
    </Flex>
  );
}

export default OverdueReceivables;
