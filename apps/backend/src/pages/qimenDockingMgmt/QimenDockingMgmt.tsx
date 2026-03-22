import { Space, Tabs, type TabsProps } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { BizTable, PageContainer } from '@slt/biz-ui';
import { hubDockingQimenQueryPage } from '@slt/services';
import { useCallback, useRef, useState } from 'react';
import { useQimenDockingMgmt } from './useQimenDockingMgmt';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { EnableNumberEnum, QimenConfigTypeEnum } from '@slt/utils';
import { MSMgmtModal } from './components/MSMgmtModal';

const QimenDockingMgmt = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const [activeTab, setActiveTab] = useState<QimenConfigTypeEnum>(
    QimenConfigTypeEnum.WMS,
  );

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const { searchColumns, tableColumns } = useQimenDockingMgmt(
    activeTab,
    reloadTable,
  );

  const onChange = (key: QimenConfigTypeEnum) => {
    setActiveTab(key);
  };

  const items: TabsProps['items'] = [
    {
      key: QimenConfigTypeEnum.WMS,
      label: '我是货主方',
    },
    {
      key: QimenConfigTypeEnum.OMS,
      label: '我是云仓方',
    },
  ];

  return (
    <PageContainer flex>
      <Tabs
        activeKey={activeTab}
        items={items}
        onChange={(key) => {
          tableRef.current?.reset();
          onChange(key as QimenConfigTypeEnum);
        }}
      />
      <BizTable
        requestConfig={{
          api: hubDockingQimenQueryPage(),
          extraParams: {
            configType: activeTab,
          },
        }}
        table={{
          tableRef,
          rowKey: 'id',
          id: 'qimenDockingMgmt',
          columns: tableColumns,
          rowSelection: false,
        }}
        toolbar={{
          left: (
            <Space>
              <MSMgmtModal type={activeTab} />
            </Space>
          ),
        }}
        showRowIndex
        search={{
          searchColumns,
          initialValues: {
            enable: EnableNumberEnum.启用,
          },
        }}
      />
    </PageContainer>
  );
};

export default QimenDockingMgmt;
