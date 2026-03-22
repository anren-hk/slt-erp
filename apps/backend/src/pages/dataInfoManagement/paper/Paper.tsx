import { DataInfoBaseTable } from '../components/DataInfoBaseTable';
import { useColumns } from './useColumns';
import {
  bossBookPaperPageQueryUrl,
  bossBookPaperCreate,
  bossBookPaperUpdate,
  basicBookPaperBatchDelete,
  bossBookPaperBatchEnable,
  bossBookPaperBatchDisable,
  basicBookPaperDelete,
} from '@slt/services';
import { useCallback } from 'react';
import { message, Modal } from '@slt/base-ui';
import { net } from '@slt/net';

export const Paper = () => {
  const { columns, searchColumns } = useColumns();

  const onAdd = useCallback(async (params: { name: string }) => {
    const { name } = params;
    if (name.length) {
      const response = await net.fetch(
        bossBookPaperCreate({ paperName: name }),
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
      bossBookPaperUpdate({ id, paperName: name }),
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
      return await net.fetch(basicBookPaperDelete({ id: ids }));
    } else {
      return await net.fetch(basicBookPaperBatchDelete({ ids }));
    }
  }, []);

  const onEnable = useCallback(async (ids: string) => {
    return await net.fetch(bossBookPaperBatchEnable({ ids }));
  }, []);

  const onDisable = useCallback(async (ids: string) => {
    return await net.fetch(bossBookPaperBatchDisable({ ids }));
  }, []);

  return (
    <DataInfoBaseTable
      id="dataInfoManagementPaper"
      columns={columns}
      searchColumns={searchColumns}
      tableUrl={bossBookPaperPageQueryUrl}
      onAdd={onAdd}
      onEdit={onEdit}
      onDelete={onDelete}
      onEnable={onEnable}
      onDisable={onDisable}
      nameString="paperName"
    />
  );
};
