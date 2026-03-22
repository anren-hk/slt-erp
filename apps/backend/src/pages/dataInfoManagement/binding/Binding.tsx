import {
  basicBookBindingBatchDelete,
  bossBookBindingBatchDisable,
  bossBookBindingBatchEnable,
  bossBookBindingCreate,
  basicBookBindingDelete,
  bossBookBindingPageQueryUrl,
  bossBookBindingUpdate,
} from '@slt/services';
import { message } from '@slt/base-ui';
import { net } from '@slt/net';
import { useCallback } from 'react';
import { DataInfoBaseTable } from '../components/DataInfoBaseTable';
import { useColumns } from './useColumns';

export const Binding = () => {
  const { columns, searchColumns } = useColumns();

  const onAdd = useCallback(async (params: { name: string }) => {
    const { name } = params;
    const response = await net.fetch(
      bossBookBindingCreate({ bindingName: name }),
    );
    if (response.data) {
      message.success('添加成功');
      return true;
    } else {
      return false;
    }
  }, []);

  const onEdit = useCallback(async (params: { id: number; name: string }) => {
    const { id, name } = params;

    const response = await net.fetch(
      bossBookBindingUpdate({ id, bindingName: name }),
    );
    if (response.data) {
      message.success('编辑成功');
      return true;
    } else {
      return false;
    }
  }, []);

  const onDelete = useCallback(async (ids: string, single?: boolean) => {
    if (single) {
      return await net.fetch(basicBookBindingDelete({ id: ids }));
    } else {
      return await net.fetch(basicBookBindingBatchDelete({ ids }));
    }
  }, []);

  const onEnable = useCallback(async (ids: string) => {
    return await net.fetch(bossBookBindingBatchEnable({ ids }));
  }, []);

  const onDisable = useCallback(async (ids: string) => {
    return await net.fetch(bossBookBindingBatchDisable({ ids }));
  }, []);

  return (
    <DataInfoBaseTable
      id="dataInfoManagementBinding"
      tableUrl={bossBookBindingPageQueryUrl}
      columns={columns}
      searchColumns={searchColumns}
      nameString="bindingName"
      onAdd={onAdd}
      onEdit={onEdit}
      onDelete={onDelete}
      onEnable={onEnable}
      onDisable={onDisable}
    />
  );
};
