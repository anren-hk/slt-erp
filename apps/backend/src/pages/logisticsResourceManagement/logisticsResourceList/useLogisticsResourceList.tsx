import { useCallback, useRef, useState } from 'react';
import { msgSuccess } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import {
  tmsBatchEnableLogisticsResources,
  tmsOnEnableLogisticsResources,
  type LogisticsResourceItemDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';

export const useLogisticsResourceList = () => {
  const [selectedRow, setSelectedRow] = useState<LogisticsResourceItemDTO>();

  const expressTableRef = useRef<BizTableRef<LogisticsResourceItemDTO>>(null);

  const { mutate: onBatchEnable } = useMutation(
    tmsBatchEnableLogisticsResources,
    {
      mutationOptions: {
        onSuccess: (data, params) => {
          if (data.success) {
            onReload();
          }
        },
      },
    },
  );

  const beforeListData = useCallback(
    (dataSource: LogisticsResourceItemDTO[], res: CommonRecord) => {
      const { list } = res;
      setSelectedRow(list?.length ? list[0] : undefined);
      return dataSource;
    },
    [],
  );

  /**启用禁用 */
  const onEnable = async (id: string, value: boolean) => {
    const params = {
      idList: [id],
      enable: Number(value),
    };
    const res = await tmsOnEnableLogisticsResources(params);
    if (res.success) {
      msgSuccess('操作成功');
      onReload();
    }
  };

  const onRowClick = useCallback((record: any) => {
    setSelectedRow(record);
  }, []);

  const onReload = useCallback(() => {
    expressTableRef.current?.reload();
  }, [expressTableRef]);

  return {
    expressTableRef,
    selectedRow,
    beforeListData,
    onRowClick,
    onEnable,
    onBatchEnable,
    onReload,
  };
};
