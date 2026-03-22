import { useMemo } from 'react';
import { Flex, Space, Tabs, useDesignToken } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import { tmsLogisticsStandardTemplateListPage } from '@slt/services';
import { useLogisticsTemplateList } from './useLogisticsTemplateList';
import { getColumns, getSearchColumns } from './columns';
import { DownloadStandardTemplate } from '../components/downloadStandardTemplate/DownloadStandardTemplate';
import { BatchEditTemplate } from '../components/batchEditTemplate/BatchEditTemplate';

const LogisticsTemplateList = () => {
  const token = useDesignToken();
  const {
    activeKey,
    channelPlatformOptions,
    tableRef,
    currentChannelPlatform,
    onTabsChange,
    onEnable,
    onReload,
    onTemplateTypeChange,
  } = useLogisticsTemplateList();

  const search = useMemo(() => {
    return {
      searchColumns: getSearchColumns(),
    };
  }, []);

  const columns = useMemo(() => {
    return getColumns({ onEnable, onTemplateTypeChange });
  }, [onEnable, onTemplateTypeChange]);

  const toolbarLeft = useMemo(() => {
    return (
      <Space>
        <DownloadStandardTemplate
          currentChannelPlatform={currentChannelPlatform}
          onReload={onReload}
        />
        <BatchEditTemplate tableRef={tableRef} onReload={onReload} />
      </Space>
    );
  }, [currentChannelPlatform, onReload, tableRef]);

  return (
    <Flex
      vertical
      style={{ backgroundColor: token.colorBgContainer }}
      className="h-full w-full px-sm"
    >
      <Tabs
        activeKey={activeKey}
        items={channelPlatformOptions}
        onChange={onTabsChange}
      />
      <BizTable
        requestConfig={{
          api: tmsLogisticsStandardTemplateListPage(),
          extraParams: { waybillChannelCode: activeKey },
        }}
        table={{ id: 'logisticsTemplateList', rowKey: 'id', columns, tableRef }}
        toolbar={{
          left: toolbarLeft,
        }}
        search={search}
      />
    </Flex>
  );
};

export default LogisticsTemplateList;
