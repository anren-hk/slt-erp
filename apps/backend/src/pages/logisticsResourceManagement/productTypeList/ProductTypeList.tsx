import { Flex, Table } from '@slt/base-ui';
import type { ProductTypeListProps } from '../types';
import { useProductTypeList } from './useProductTypeList';
import { getColumns } from './columns';
import { AddProductType } from './components/addProductType/AddProductType';

export const ProductTypeList = (props: ProductTypeListProps) => {
  const {
    logisticsResourcesId,
    waybillCodeId,
    dataSource,
    onEnable,
    onReload,
  } = useProductTypeList(props);

  const columns = getColumns({ waybillCodeId, onEnable, onReload });

  return (
    <Flex vertical className="h-full">
      <AddProductType
        authId="2086"
        logisticsResourcesId={logisticsResourcesId}
        waybillCodeId={waybillCodeId}
        onReload={onReload}
      />
      <Flex className="flex-1 overflow-hidden">
        <Table
          rowKey="id"
          id="id"
          columns={columns}
          dataSource={dataSource}
          pagination={false}
          scroll={{ y: 'auto' }}
        />
      </Flex>
    </Flex>
  );
};
