import { DataInfoBaseTable } from '../components/DataInfoBaseTable';
import { useColumns } from './useColumns';
import {
  bossBookPublisherPageQueryUrl,
  bossBookPublisherCreate,
  bossBookPublisherUpdate,
  bossBookPublisherBatchEnable,
  bossBookPublisherBatchDisable,
  basicBookPublisherBatchDelete,
  basicBookPublisherDelete,
} from '@slt/services';
import { useCallback } from 'react';
import { message, Modal } from '@slt/base-ui';
import { net } from '@slt/net';

export const Publisher = () => {
  const { columns, searchColumns } = useColumns();

  const onAdd = useCallback(async (params: { name: string }) => {
    const { name } = params;
    if (name.length) {
      const response = await net.fetch(
        bossBookPublisherCreate({ publisherName: name }),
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
      bossBookPublisherUpdate({ id, publisherName: name }),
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
      return await net.fetch(basicBookPublisherDelete({ id: ids }));
    } else {
      return await net.fetch(basicBookPublisherBatchDelete({ ids }));
    }
  }, []);

  const onEnable = useCallback(async (ids: string) => {
    return await net.fetch(bossBookPublisherBatchEnable({ ids }));
  }, []);

  const onDisable = useCallback(async (ids: string) => {
    return await net.fetch(bossBookPublisherBatchDisable({ ids }));
  }, []);

  return (
    <DataInfoBaseTable
      id="dataInfoManagementPublisher"
      columns={columns}
      searchColumns={searchColumns}
      tableUrl={bossBookPublisherPageQueryUrl}
      onAdd={onAdd}
      onEdit={onEdit}
      onDelete={onDelete}
      nameString="publisherName"
      onEnable={onEnable}
      onDisable={onDisable}
    />
  );
};
