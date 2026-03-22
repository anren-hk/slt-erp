import { useMemo } from 'react';
import { Flex, useDesignToken } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import { platformTypeManagementListApi } from '@slt/services';
import { AddPlatformType } from '../addPlatformType/AddPlatformType';
import { usePlatformTypeList } from './usePlatformTypeList';
import { getColumns, getSearchColumns } from './columns';

const PlatformTypeList = () => {
  const token = useDesignToken();
  const { dockingTypeList, authTypeList, tableRef, onEnable, onReload } =
    usePlatformTypeList();

  const search = useMemo(() => {
    return {
      searchColumns: getSearchColumns({ authTypeList, dockingTypeList }),
      initialValues: { enable: '1' },
    };
  }, [authTypeList, dockingTypeList]);

  const columns = useMemo(() => {
    return getColumns({ authTypeList, dockingTypeList, onEnable, onReload });
  }, [authTypeList, dockingTypeList, onEnable, onReload]);

  const toolbarLeft = useMemo(() => {
    return (
      <AddPlatformType
        authId="239"
        dockingTypeList={dockingTypeList}
        authTypeList={authTypeList}
        onReload={onReload}
      />
    );
  }, [authTypeList, dockingTypeList, onReload]);

  return (
    <Flex
      style={{ backgroundColor: token.colorBgContainer }}
      className="h-full w-full px-sm"
    >
      <BizTable
        requestConfig={{
          api: {
            url: platformTypeManagementListApi,
          },
        }}
        toolbar={{
          left: toolbarLeft,
        }}
        search={search}
        table={{ id: 'platformTypeList', rowKey: 'id', columns, tableRef }}
      />
    </Flex>
  );
};

export default PlatformTypeList;
