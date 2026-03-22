import { useMemo } from 'react';
import { Flex, Partition, useDesignToken } from '@slt/base-ui';
import { useAddressList } from './useAddressList';
import { BizTable } from '@slt/biz-ui';
import { AddAddress } from '../addAddress/AddAddress';
import { OperateType } from '../types';
import { addressListApi } from '@slt/services';
import { getColumns } from './columns';

const AddressList = () => {
  const {
    tableRef,
    selectedNodeName,
    treeData,
    expandedKeys,
    selectedKeys,
    loadedKeys,
    onTreeSelect,
    onTreeExpand,
    onLoadTreeData,
    onReload,
    onTreeSearch,
  } = useAddressList();

  const token = useDesignToken();

  const columns = useMemo(() => {
    return getColumns({ onReload });
  }, [onReload]);

  const toolbarLeft = useMemo(() => {
    return (
      <Flex vertical>
        <h2 className="pl-xs">{selectedNodeName}</h2>
        {/* <Partition title="下级地址">
          <AddAddress
            type={OperateType.Add}
            nodeId={selectedKeys[0] as string}
            onReload={onReload}
          />
        </Partition> */}
      </Flex>
    );
  }, [selectedNodeName]);

  return (
    <Flex
      style={{ backgroundColor: token.colorBgContainer }}
      className="h-full w-full overflow-hidden"
    >
      <BizTable
        requestConfig={{
          api: {
            url: addressListApi,
          },
          extraParams: {
            nodeId: selectedKeys?.[0],
          },
        }}
        treeProps={{
          treeData,
          expandedKeys,
          selectedKeys,
          loadedKeys: loadedKeys,
          autoExpandParent: false,
          draggable: false,
          treeLoading: false,
          showSearch: true,
          searchPlaceholder: '请输入关键字搜索',
          onSearch: onTreeSearch,
          loadData: onLoadTreeData,
          onExpand: onTreeExpand,
          onSelect: onTreeSelect,
        }}
        table={{
          id: 'addressList',
          columns,
          tableRef,
          rowSelection: false,
        }}
        toolbar={{ left: toolbarLeft }}
      />
    </Flex>
  );
};

export default AddressList;
