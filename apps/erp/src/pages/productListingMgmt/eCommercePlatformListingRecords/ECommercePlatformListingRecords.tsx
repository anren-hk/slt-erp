import { Form } from '@slt/base-ui';
import { formatDateAndTime } from '@slt/base-utils';
import { BizTable } from '@slt/biz-ui';
import { basicOperateProductDistributionRecord } from '@slt/services';
import dayjs from 'dayjs';
import { tableColumns, useSearchColumns } from './columns';

export const ECommercePlatformListingRecords = () => {
  const [form] = Form.useForm<Record<string, any>>();

  const searchColumns = useSearchColumns({ form });

  return (
    <BizTable
      requestConfig={{
        api: basicOperateProductDistributionRecord(),
      }}
      search={{
        form,
        initialValues: {
          distributionStartTime: formatDateAndTime(
            dayjs().startOf('day').subtract(30, 'd'),
          ),
          distributionEndTime: formatDateAndTime(dayjs().endOf('day')),
        },
        searchColumns,
      }}
      table={{
        id: '1737427835',
        columns: tableColumns,
        rowSelection: false,
        wrapperClassName: 'px-sm',
      }}
    />
  );
};
