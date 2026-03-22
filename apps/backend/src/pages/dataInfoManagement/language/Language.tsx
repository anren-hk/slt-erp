import { DataInfoBaseTable } from '../components/DataInfoBaseTable';
import { useColumns } from './useColumns';
import {
  bossBookLanguagePageQueryUrl,
  bossBookLanguageCreate,
  bossBookLanguageUpdate,
  basicBookLanguageBatchDelete,
  bossBookLanguageBatchEnable,
  bossBookLanguageBatchDisable,
  basicBookLanguageDelete,
} from '@slt/services';
import { useCallback } from 'react';
import { message, Modal } from '@slt/base-ui';
import { net } from '@slt/net';

export const Language = () => {
  const { columns, searchColumns } = useColumns();

  const onAdd = useCallback(async (params: { name: string }) => {
    const { name } = params;
    if (name.length) {
      const response = await net.fetch(
        bossBookLanguageCreate({ languageName: name }),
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
      bossBookLanguageUpdate({ id, languageName: name }),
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
      return await net.fetch(basicBookLanguageDelete({ id: ids }));
    } else {
      return await net.fetch(basicBookLanguageBatchDelete({ ids }));
    }
  }, []);

  const onEnable = useCallback(async (ids: string) => {
    return await net.fetch(bossBookLanguageBatchEnable({ ids }));
  }, []);

  const onDisable = useCallback(async (ids: string) => {
    return await net.fetch(bossBookLanguageBatchDisable({ ids }));
  }, []);

  return (
    <DataInfoBaseTable
      id="dataInfoManagementLanguage"
      columns={columns}
      searchColumns={searchColumns}
      tableUrl={bossBookLanguagePageQueryUrl}
      onAdd={onAdd}
      onEdit={onEdit}
      onDelete={onDelete}
      nameString="languageName"
      onEnable={onEnable}
      onDisable={onDisable}
    />
  );
};
