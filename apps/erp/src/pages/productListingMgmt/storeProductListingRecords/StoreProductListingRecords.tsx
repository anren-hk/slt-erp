import { BizTable } from '@slt/biz-ui';
import { tableColumns, useSearchColumns } from './columns';
import { basicOperatePlatformItemListingRecord } from '@slt/services';
import { formatDateAndTime } from '@slt/base-utils';
import dayjs from 'dayjs';
import { Form } from '@slt/base-ui';
import { ListingStatus } from '@slt/utils';

export const StoreProductListingRecords = () => {
  const [form] = Form.useForm<Record<string, any>>();

  const searchColumns = useSearchColumns({ form });

  return (
    <BizTable
      requestConfig={{
        api: basicOperatePlatformItemListingRecord(),
        beforeData: {
          beforeSearchData: (baseParams) => {
            const initOperateStatus =
              baseParams.operateStatusList as ListingStatus;

            const operateStatusList =
              initOperateStatus === ListingStatus.处理中
                ? [ListingStatus.上架中, ListingStatus.下架中]
                : [initOperateStatus];

            return {
              ...baseParams,
              ...(initOperateStatus ? { operateStatusList } : {}),
            };
          },
        },
      }}
      search={{
        form,
        initialValues: {
          operateTimeStart: formatDateAndTime(
            dayjs().startOf('day').subtract(30, 'd'),
          ),
          operateTimeEnd: formatDateAndTime(dayjs().endOf('day')),
        },
        searchColumns,
      }}
      table={{
        id: '1737427844',
        columns: tableColumns,
        rowSelection: false,
        wrapperClassName: 'px-sm',
      }}
    />
  );
};
