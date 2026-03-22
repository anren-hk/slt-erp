import { useCallback, useRef } from 'react';
import { Modal, msgSuccess } from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import {
  tmsLogisticsUserDefinedTemplateCopy,
  tmsLogisticsUserDefinedTemplateDelete,
  tmsLogisticsUserDefinedTemplatePreset,
  type LogisticsUserDefinedTemplatePageDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useTabRefresh } from '@/hooks/useTabRefresh';

export const useLogisticsPrintTemplate = () => {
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

  useTabRefresh({
    refreshFunc: () => {
      onReload();
    },
  });

  const onReload = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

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
        openTab(routerMap.logisticsTemplateEdit.route, {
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
        openTab(routerMap.logisticsTemplateAdd.route, {
          search: { id: res.data },
        });
      }
    },
    [copyTemplate, onReload, openTab],
  );

  return {
    tableRef,
    onReload,
    handleDelete,
    handleSetDefaultTemplate,
    handleEdit,
    handleCopy,
  };
};
