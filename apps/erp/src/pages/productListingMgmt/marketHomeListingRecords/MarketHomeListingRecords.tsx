import { BizTable } from '@slt/biz-ui';
import { searchColumns, tableColumns } from './columns';
import { basicOperateMarketGoodsOperateLog } from '@slt/services';
import { formatDateAndTime } from '@slt/base-utils';
import dayjs from 'dayjs';

export const MarketHomeListingRecords = () => {
  return (
    <BizTable
      requestConfig={{
        api: basicOperateMarketGoodsOperateLog(),
      }}
      search={{
        initialValues: {
          operateTimeStart: formatDateAndTime(
            dayjs().startOf('day').subtract(30, 'd'),
          ),
          operateTimeEnd: formatDateAndTime(dayjs().endOf('day')),
        },
        searchColumns,
      }}
      table={{
        id: '1737427822',
        columns: tableColumns,
        rowSelection: false,
        wrapperClassName: 'px-sm',
      }}
    />
  );
};
