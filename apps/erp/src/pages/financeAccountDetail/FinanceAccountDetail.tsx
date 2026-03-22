import { Flex, IconFont, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { BizTable } from '@slt/biz-ui';
import { net } from '@slt/net';
import {
  basicFinanceSettleAccountJourPageQueryUrl,
  basicFinanceSettleAccountJourPreviousAmount,
} from '@slt/services';
import { getDateTimeRangesMap } from '@slt/utils';
import dayjs from 'dayjs';
import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useColumns } from './hooks/useColumns';
import { useSearchColumns } from './hooks/useSearchColumns';

const FinanceAccountDetail = () => {
  const { columns } = useColumns();

  const [searchParams] = useSearchParams();

  const id = searchParams.get('id');

  const name = searchParams.get('name');

  const { searchColumns } = useSearchColumns();

  const [previousBalance, setPreviousBalance] = useState<string | undefined>(
    undefined,
  );

  const fetchPreviousBalance = useCallback(async (params: CommonRecord) => {
    const { account, ...rest } = params;
    const response = await net.fetch(
      basicFinanceSettleAccountJourPreviousAmount({
        ...rest,
        accountId: account?.value,
      }),
    );
    if (response.success) {
      setPreviousBalance(response.data);
    }
  }, []);

  const leftToolBar = useMemo(() => {
    if (previousBalance !== undefined) {
      return (
        <Flex className="mx-lg" align="center">
          <IconFont type="icon-icon_jine" className="mr-xxs text-lg" />
          <Typography.Text>此前余额：</Typography.Text>
          <Typography.Text className="text-xl font-strong">
            {previousBalance}
          </Typography.Text>
        </Flex>
      );
    } else {
      return null;
    }
  }, [previousBalance]);

  return (
    <BizTable
      table={{
        columns,
        id: 'financeAccountDetail',
        className: 'px-base',
        rowSelection: false,
      }}
      search={{
        searchColumns,
        initialValues: {
          billDateTime: getDateTimeRangesMap().thisWeek,
          billDateTimeStart: dayjs()
            .startOf('week')
            .format('YYYY-MM-DD 00:00:00'),
          billDateTimeEnd: dayjs().format('YYYY-MM-DD 23:59:59'),
          account: {
            label: name,
            value: id,
          },
        },
      }}
      toolbar={{
        left: leftToolBar,
      }}
      requestConfig={{
        api: {
          url: basicFinanceSettleAccountJourPageQueryUrl,
        },
        beforeData: {
          beforeSearchData: (data) => {
            fetchPreviousBalance(data);
            const { account, ...rest } = data;
            return {
              ...rest,
              accountId: account?.value,
            };
          },
        },
      }}
    />
  );
};

export default FinanceAccountDetail;
