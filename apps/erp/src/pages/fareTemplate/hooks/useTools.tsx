import { Button } from '@slt/base-ui';
import type { TemplateTypeEnum } from '../utils';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

export const useTools = (type: TemplateTypeEnum) => {
  const { openTab } = useOpenTab();

  const handleAdd = () => {
    openTab(routerMap.fareTemplateAdd.route, {
      search: {
        templateType: type,
      },
    });
  };

  return {
    left: (
      <Button type="primary" authId="828" onClick={handleAdd}>
        新增
      </Button>
    ),
  };
};
