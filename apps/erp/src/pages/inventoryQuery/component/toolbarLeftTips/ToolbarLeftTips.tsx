import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { Flex, Typography } from '@slt/base-ui';
import React, { useCallback } from 'react';

export const ToolbarLeftTips = () => {
  const { openTab } = useOpenTab();

  const toManualRecalculateCostPage = useCallback(() => {
    openTab(routerMap.manualRecalculateCost.route);
  }, [openTab]);

  return (
    <Flex gap={8} align="center">
      <Typography.Text type="secondary">
        注：成本均价，如果在产生业务后执行了修改期初库存数量及成本/插单/修单/删单，采用T+1的算法，成本需要在第二天才会更新显示为最新成本
      </Typography.Text>
      <Typography.Link authId="2261" onClick={toManualRecalculateCostPage}>
        去手工核算最新成本
      </Typography.Link>
    </Flex>
  );
};
