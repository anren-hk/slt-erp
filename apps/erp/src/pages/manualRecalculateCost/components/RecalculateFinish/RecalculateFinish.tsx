import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  CheckCircleFilled,
  Flex,
  HomeOutlined,
  IconFont,
  Image,
  Progress,
  Typography,
} from '@slt/base-ui';
import { inManualRecalculate } from '@slt/utils';
import { useCallback } from 'react';

export const RecalculateFinish = () => {
  const { openTab } = useOpenTab();

  const handleToInventoryManagementReport = useCallback(() => {
    openTab(routerMap.inventoryManagementReport.route);
  }, [openTab]);

  const handleToProfitList = useCallback(() => {
    openTab(routerMap.profitList.route);
  }, [openTab]);

  const handleToInventoryWarehouseQuery = useCallback(() => {
    openTab(routerMap.inventoryWarehouseQuery.route);
  }, [openTab]);

  const handleToInventoryQuery = useCallback(() => {
    openTab(routerMap.inventoryQuery.route);
  }, [openTab]);

  return (
    <Flex gap={24} vertical justify="center" align="center" className="h-full">
      <Image preview={false} src={inManualRecalculate} height={171} />
      <div className="w-[800px]">
        <Progress percent={100} type="line" />
        <Typography.Text>本次核算完成</Typography.Text>
      </div>
      <Flex
        gap={12}
        vertical
        className="w-[800px] bg-fill-tertiary px-lg py-base"
      >
        <Flex align="center">
          <CheckCircleFilled className="mr-xxs text-[16px] text-success" />
          <Typography.Text className="text-base text-text">
            本次手工核算成本已完成，系统内涉及成本的地方均已更新为最新成本，可以自行前往查看
          </Typography.Text>
        </Flex>
        <Flex justify="space-between">
          <Typography.Link
            className="flex items-center text-base"
            onClick={handleToInventoryQuery}
          >
            <IconFont type="icon-kucun1" className="mr-xxs text-[20px]" />
            库存查询
          </Typography.Link>
          <Typography.Link
            className="flex items-center text-base"
            onClick={handleToInventoryWarehouseQuery}
          >
            <IconFont type="icon-fencangku" className="mr-xxs text-[20px]" />
            分仓库查询
          </Typography.Link>
          <Typography.Link
            className="flex items-center text-base"
            onClick={handleToProfitList}
          >
            <IconFont type="icon-lirunbiao" className="mr-xxs text-[20px]" />
            利润表
          </Typography.Link>
          <Typography.Link
            className="flex items-center text-base"
            onClick={handleToInventoryManagementReport}
          >
            <IconFont type="icon-jinxiaocun" className="mr-xxs text-[20px]" />
            进销存报表
          </Typography.Link>
        </Flex>
      </Flex>
    </Flex>
  );
};
