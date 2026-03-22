import { useMemo, forwardRef, useImperativeHandle } from 'react';
import { Flex, ReloadOutlined, Table } from '@slt/base-ui';
import { useWaybillList } from './useWaybillList';
import { getColumns } from './columns';
import type { WaybillListProps, WaybillListRef } from '../types';

const WaybillList = forwardRef<WaybillListRef, WaybillListProps>(
  (props, ref) => {
    const { loading, dataSource, logisticsResourceNo, onEnable, onReload } =
      useWaybillList(props);

    useImperativeHandle(ref, () => ({
      onWaybillListReload: onReload,
    }));

    const columns = useMemo(() => {
      return getColumns({ logisticsResourceNo, onEnable, onReload });
    }, [logisticsResourceNo, onEnable, onReload]);

    return (
      <Flex vertical className="h-full bg-white px-sm">
        <Flex justify="end" align="center" className="my-xs">
          <div
            onClick={onReload}
            className="mr-xxs w-auto cursor-pointer select-none text-primary"
            title="刷新"
          >
            <ReloadOutlined className="mr-[2px]" />
            刷新
          </div>
        </Flex>
        <Flex className="flex-1 overflow-hidden">
          <Table
            id="waybillList"
            loading={loading}
            columns={columns}
            dataSource={dataSource}
            pagination={false}
            scroll={{ y: 'auto' }}
          />
        </Flex>
      </Flex>
    );
  },
);

export default WaybillList;
