import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useActions, useTabSearchParams, useUserInfo } from '@/store/system';
import { useCallback, useRef } from 'react';
import { Form, useAnchor } from '@slt/base-ui';
import { type PrintingBillCreateRequest } from '@slt/services';
import { useInitialValues } from './useInitialValues';

export const useNotifyForSheetOperation = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  const containerRef = useRef<HTMLDivElement>(null);
  const [form] = Form.useForm<PrintingBillCreateRequest>();
  const { getCurrentAnchor, onChange } = useAnchor();
  const { showName = '' } = useUserInfo() || {};
  const { detailData } = useInitialValues(id);

  const { closeActiveTab } = useActions();
  const { openTab } = useOpenTab();

  const handleAdd = useCallback(() => {
    openTab(routerMap.printingApplyForSheetAdd.route);
  }, [openTab]);

  const handleCancel = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  return {
    containerRef,
    form,
    showName,
    getCurrentAnchor,
    onChange,
    handleAdd,
    handleCancel,
    detailData,
    id,
  };
};
