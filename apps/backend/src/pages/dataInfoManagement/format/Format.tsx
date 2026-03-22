import { DataInfoBaseTable } from '../components/DataInfoBaseTable';
import { useColumns } from './useColumns';
import {
  bossBookFormatPageQueryUrl,
  bossBookFormatCreate,
  bossBookFormatUpdate,
  basicBookFormatBatchDelete,
  bossBookFormatBatchEnable,
  bossBookFormatBatchDisable,
  basicBookFormatDelete,
} from '@slt/services';
import { useCallback } from 'react';
import { message, Modal } from '@slt/base-ui';
import { net } from '@slt/net';
export const Format = () => {
  const { columns, searchColumns } = useColumns();

  const onAdd = useCallback(async (params: { name: string }) => {
    const { name } = params;
    if (name.length) {
      const response = await net.fetch(
        bossBookFormatCreate({ formatName: name }),
      );
      if (response.data) {
        message.success('添加成功');
        return true;
      } else {
        return false;
      }
    } else {
      message.warning('名字不能为空');
      return false;
    }
  }, []);

  const onEdit = useCallback(async (params: { id: number; name: string }) => {
    const { id, name } = params;

    const response = await net.fetch(
      bossBookFormatUpdate({ id, formatName: name }),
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
      return await net.fetch(basicBookFormatDelete({ id: ids }));
    } else {
      return await net.fetch(basicBookFormatBatchDelete({ ids }));
    }
  }, []);

  const onEnable = useCallback(async (ids: string) => {
    return await net.fetch(bossBookFormatBatchEnable({ ids }));
  }, []);

  const onDisable = useCallback(async (ids: string) => {
    return await net.fetch(bossBookFormatBatchDisable({ ids }));
  }, []);

  return (
    <DataInfoBaseTable
      id="dataInfoManagementFormat"
      columns={columns}
      searchColumns={searchColumns}
      tableUrl={bossBookFormatPageQueryUrl}
      onAdd={onAdd}
      onEdit={onEdit}
      onDelete={onDelete}
      nameString="formatName"
      onEnable={onEnable}
      onDisable={onDisable}
    />
  );
};
