import { useMemo } from 'react';
import { Flex, ReloadOutlined, Table } from '@slt/base-ui';
import { getColumns, summaryData } from './columns';
import { useSkuInfo } from './useSkuInfo';

const tableId = 'printShipmentSkuList';

export const SkuInfo = () => {
  const { isLoading, dataSource, onReload } = useSkuInfo();

  const columns = useMemo(() => getColumns(), []);

  return (
    <Flex vertical className="h-full">
      <Flex justify="end" align="center">
        <div
          onClick={onReload}
          className="mb-xs mr-xxs cursor-pointer select-none text-primary"
          title="刷新"
        >
          <ReloadOutlined className="mr-[2px]" />
        </div>
      </Flex>
      <Table
        id={tableId}
        rowKey="id"
        columnsSetting
        resizableHeader
        loading={isLoading}
        columns={columns}
        summary={{
          summaryData: summaryData,
        }}
        dataSource={dataSource}
        pagination={false}
        autoScrollY
        virtual
      />
    </Flex>
  );
};
