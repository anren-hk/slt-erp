import { BizTable } from '@slt/biz-ui';

import { hubDockingErpDownloadRecordList } from '@slt/services';
import { formatDateAndTime } from '@slt/base-utils';
import dayjs from 'dayjs';
import { Form } from '@slt/base-ui';
import { useTabSearchParams } from '@/store/system';
import { tableColumns, useSearchColumns } from './colums';

const ErpGoodsCaptureRecord = () => {
  const [form] = Form.useForm<Record<string, any>>();
  const searchParams = useTabSearchParams();
  const dockingId = searchParams.get('dockingId');

  const searchColumns = useSearchColumns();

  return (
    <BizTable
      requestConfig={{
        api: {
          url: hubDockingErpDownloadRecordList,
        },
        extraParams: {
          erpDockingId: dockingId,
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

export default ErpGoodsCaptureRecord;
