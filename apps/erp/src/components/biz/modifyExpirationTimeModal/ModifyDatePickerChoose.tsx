import { useState, useMemo, type RefObject } from 'react';
import dayjs from 'dayjs';
import {
  DatePicker,
  Flex,
  Typography,
  useAuthProps,
  type DatePickerProps,
} from '@slt/base-ui';
import { formatDateAndTime } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import type { BizTableRef } from '@slt/biz-ui';
import type { YTRequest } from '@slt/net';
import { useTopScrollMessage } from '@/hooks/bizHooks';

type Props<T extends { id: string }> = {
  /**table表的实例，用来reload */
  tableRef: RefObject<BizTableRef<T>>;
  /**时间值 */
  value: string;
  /**当前行 */
  record: T;
  /**权限id */
  authId: string;
  /**接口函数 */
  updateFunc: (params: {
    idList: string[];
    settlementTime?: string;
  }) => YTRequest<{
    success: string;
    data: boolean;
  }>;
};

type ResponseExpiredData = { id: string };
type RequestExpiredModifyData = { idList: string[]; settlementTime?: string };

export const ModifyDatePickerChoose = <T extends { id: string }>(
  props: Props<T>,
) => {
  const { tableRef, value, record, authId, updateFunc } = props;
  const [currentExpiredTimeId, setCurrentExpiredTimeId] = useState<string>();
  const { hasAuth: canEditExpiredTime } = useAuthProps({ authId });
  const { mutate: updateExpiredTime } = useMutation(updateFunc);
  const { refreshScrollMessage } = useTopScrollMessage();

  const handleUpdateExpiredTime = async (
    record: ResponseExpiredData,
    value?: DatePickerProps['value'],
  ) => {
    const params: RequestExpiredModifyData = { idList: [record.id] };
    if (value) {
      params.settlementTime = formatDateAndTime(value, 'YMDEnd');
    }

    await updateExpiredTime(params)
      .then((res) => {
        if (res.success) {
          tableRef.current?.reload();
          refreshScrollMessage({ delay: true });
        }
      })
      .finally(() => setCurrentExpiredTimeId(void 0));
  };

  const handleOpenExpiredTime = (record: ResponseExpiredData) => {
    if (canEditExpiredTime) {
      setCurrentExpiredTimeId(record.id);
    }
  };

  const expiredTimeLinkStyle = useMemo(() => {
    return canEditExpiredTime
      ? undefined
      : {
          color: '#000000',
          cursor: 'default',
        };
  }, [canEditExpiredTime]);

  return (
    <Flex>
      {currentExpiredTimeId === record.id ? (
        <DatePicker
          defaultPickerValue={dayjs(value)}
          defaultValue={dayjs(value)}
          minDate={dayjs('1990')}
          open
          onOpenChange={(open) => {
            if (!open) {
              setCurrentExpiredTimeId(void 0);
            }
          }}
          onChange={async (dateValue) => {
            if (dateValue) {
              await handleUpdateExpiredTime(record, dateValue);
            } else {
              // 清空到期时间
              await handleUpdateExpiredTime(record);
            }
          }}
        />
      ) : (
        <Typography.Link
          onClick={() => handleOpenExpiredTime(record)}
          style={expiredTimeLinkStyle}
        >
          {formatDateAndTime(value, 'YMD')}
        </Typography.Link>
      )}
    </Flex>
  );
};
