import {
  Flex,
  ReloadOutlined,
  Table,
  type TableColumnType,
} from '@slt/base-ui';
import type { MallOrderGoodsListResult } from '@slt/services';
import { useGoodsInfo } from './useGoodsInfo';

const tableId = 'originalOrderGoodsList';

export type GoodsInfoProps = {
  detailColumns: TableColumnType<MallOrderGoodsListResult>[];
};

export const GoodsInfo = (props: GoodsInfoProps) => {
  const { detailColumns } = props;
  const { isLoading, dataSource, summaryData, onReload } = useGoodsInfo();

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
        loading={isLoading}
        dataSource={dataSource}
        columns={detailColumns}
        summary={{
          summaryData,
        }}
        pagination={false}
        virtual
        autoScrollY
      />
    </Flex>
  );
};
