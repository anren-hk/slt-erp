import { useCallback, useMemo, useRef, useState, type Key } from 'react';
import { Modal, msgSuccess } from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import {
  tmsLogisticsUserDefinedTemplateCopy,
  tmsLogisticsUserDefinedTemplateDelete,
  tmsLogisticsUserDefinedTemplateGroupClassifyList,
  tmsLogisticsUserDefinedTemplatePreset,
  type LogisticsUserDefinedTemplateGroupClassifyDTO,
  type LogisticsUserDefinedTemplatePageDTO,
} from '@slt/services';
import { useMutation, useQuery } from '@slt/net-query';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { isNil } from 'lodash-es';

export const useOtherPrintTemplate = () => {
  const [selectedKeysParams, setSelectedKeysParams] = useState({});
  const tableRef =
    useRef<BizTableRef<LogisticsUserDefinedTemplatePageDTO>>(null);

  const { openTab } = useOpenTab();

  const { mutate: deleteTemplate } = useMutation(
    tmsLogisticsUserDefinedTemplateDelete,
  );
  const { mutate: setDefaultTemplate } = useMutation(
    tmsLogisticsUserDefinedTemplatePreset,
  );
  const { mutate: copyTemplate } = useMutation(
    tmsLogisticsUserDefinedTemplateCopy,
  );
  const { data: groupClassifyList } = useQuery(
    tmsLogisticsUserDefinedTemplateGroupClassifyList(),
  );

  useTabRefresh({
    refreshFunc: () => {
      onReload();
    },
  });

  const onReload = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const onTreeSelect = useCallback(
    (
      selectedKeys: Key[],
      values: { node: { key: Key; children?: any }; selected: boolean },
    ) => {
      const { node, selected } = values;
      let params = {};
      if (node.key !== '-1') {
        if (!isNil(node.children)) {
          params = {
            templateGroupNo: node.key,
          };
        } else {
          params = {
            templateClassifyNo: node.key,
          };
        }
      }

      if (selected) {
        setSelectedKeysParams(params);
        setTimeout(() => {
          onReload();
        });
      }
    },
    [onReload],
  );

  const handleDelete = useCallback(
    (id?: string) => {
      Modal.confirm({
        title: '提示',
        content: '是否删除该模板？',
        onOk: async () => {
          const res = await deleteTemplate(id);
          if (res.success) {
            msgSuccess('删除成功');
            onReload();
          }
        },
      });
    },
    [deleteTemplate, onReload],
  );

  const handleSetDefaultTemplate = useCallback(
    async (id: string) => {
      const res = await setDefaultTemplate(id);
      if (res.success) {
        msgSuccess('操作成功');
        onReload();
      }
    },
    [onReload, setDefaultTemplate],
  );

  const handleEdit = useCallback(
    (id: string) => {
      if (id) {
        openTab(routerMap.customTemplateEdit.route, {
          search: { id },
        });
      }
    },
    [openTab],
  );

  const handleCopy = useCallback(
    async (id: string) => {
      const res = await copyTemplate(id);
      if (res.success && res.data) {
        msgSuccess('复制成功');
        onReload();
        openTab(routerMap.customTemplateAdd.route, {
          search: { id: res.data },
        });
      }
    },
    [copyTemplate, onReload, openTab],
  );

  const treeData = useMemo(() => {
    return [
      {
        title: '全部分类',
        key: '-1',
        children: groupClassifyList,
      },
    ] as LogisticsUserDefinedTemplateGroupClassifyDTO[];
  }, [groupClassifyList]);

  return {
    tableRef,
    treeData,
    selectedKeysParams,
    onReload,
    onTreeSelect,
    handleSetDefaultTemplate,
    handleDelete,
    handleEdit,
    handleCopy,
  };
};
