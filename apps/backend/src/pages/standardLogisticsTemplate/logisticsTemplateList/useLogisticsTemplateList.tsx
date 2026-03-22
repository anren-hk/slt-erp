import { useCallback, useMemo, useRef, useState } from 'react';
import { msgSuccess } from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation, useQuery } from '@slt/net-query';
import {
  tmsLogisticsStandardTemplateEnable,
  tmsLogisticsStandardTemplateChannelPlatform,
  tmsLogisticsStandardTemplateUpdate,
} from '@slt/services';

export const useLogisticsTemplateList = () => {
  const [activeKey, setActiveKey] = useState<string | undefined>('CN');

  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { mutate: enableStandardTemplate } = useMutation(
    tmsLogisticsStandardTemplateEnable,
  );
  const { mutate: batchUpdateStandardTemplate } = useMutation(
    tmsLogisticsStandardTemplateUpdate,
  );

  const { data: channelPlatformList } = useQuery(
    tmsLogisticsStandardTemplateChannelPlatform(),
  );

  const onReload = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  /**启用禁用 */
  const onEnable = useCallback(
    async (id: string, enable: boolean) => {
      const params = {
        id,
        enable,
      };
      const res = await enableStandardTemplate(params);
      if (res.success) {
        msgSuccess('操作成功');
        onReload();
      }
    },
    [enableStandardTemplate, onReload],
  );

  /**列表-改变模板类型 */
  const onTemplateTypeChange = useCallback(
    async (id: string, templateType: number) => {
      const params = {
        templateIdList: [id],
        templateType,
      };
      const res = await batchUpdateStandardTemplate(params);
      if (res.success) {
        msgSuccess('修改成功');
      }

      onReload();
    },
    [batchUpdateStandardTemplate, onReload],
  );

  const onTabsChange = useCallback((value: string) => {
    setActiveKey(value);
  }, []);

  const channelPlatformOptions = useMemo(() => {
    return channelPlatformList
      ?.map((item) => {
        return {
          ...item,
          label: item.channelName,
          key: item.channelCode,
        };
      })
      ?.sort((pre, next) => pre.channelName.localeCompare(next.channelName));
  }, [channelPlatformList]);

  const currentChannelPlatform = useMemo(() => {
    return channelPlatformOptions?.find((item) => item.key === activeKey);
  }, [activeKey, channelPlatformOptions]);

  return {
    currentChannelPlatform,
    activeKey,
    channelPlatformOptions,
    tableRef,
    onTabsChange,
    onEnable,
    onReload,
    onTemplateTypeChange,
  };
};
