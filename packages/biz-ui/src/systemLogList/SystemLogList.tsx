import { useMemo } from 'react';
import { logRecordPageList } from '@slt/services';
import { Typography } from '@slt/base-ui';
import { SystemLogType, getDateTimeRangesMap } from '@slt/utils';
import { BizTable } from '../table/BizTable';
import { basicOperateLogColumns, getSearchColumns } from './columns';
import type { SystemLogListProps } from './SystemLogList.types';
import { defaultDateFormat } from '@slt/base-utils';

export const SystemLogList = (props: SystemLogListProps) => {
  const { type, tableId } = props;
  const isBackend = useMemo(() => type === SystemLogType.BACKEND, [type]);

  const searchColumns = useMemo(
    () => getSearchColumns({ isBackend }),
    [isBackend],
  );

  const columns = useMemo(
    () =>
      // erp不展示[操作员类型]
      basicOperateLogColumns.filter(
        (r) => type === SystemLogType.BACKEND || r.key !== 'operateUserType',
      ),
    [type],
  );

  const initialValues = useMemo(() => {
    const { last7Days } = getDateTimeRangesMap();
    return {
      gmtCreate: last7Days,
      startTime: last7Days[0].format(defaultDateFormat.time),
      endTime: last7Days[1].format(defaultDateFormat.time),
    };
  }, []);

  return (
    <BizTable
      table={{
        id: tableId,
        rowKey: 'id',
        rowSelection: false,
        columns,
        wrapperClassName: 'px-sm',
      }}
      search={{
        searchColumns,
        initialValues,
      }}
      requestConfig={{
        api: logRecordPageList,
        extraParams: { logTypeList: [type, SystemLogType.OTHER] },
      }}
      toolbar={{
        left: (
          <Typography.Text type="secondary">
            注意：操作日志仅需保留近1年的记录
          </Typography.Text>
        ),
      }}
    />
  );
};
