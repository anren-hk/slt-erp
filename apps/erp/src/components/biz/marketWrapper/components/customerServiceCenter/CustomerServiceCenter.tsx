import {
  CustomerServiceOutlined,
  Flex,
  Popover,
  Typography,
} from '@slt/base-ui';
import { TechSupportContent } from '@slt/biz-ui';

export const CustomerServiceCenter = () => {
  return (
    <Popover content={<TechSupportContent />} trigger={['click']}>
      <Flex
        vertical
        align="center"
        justify="space-between"
        className="w-[80px] cursor-pointer py-xxs"
      >
        <CustomerServiceOutlined className="text-[24px] leading-[24px]" />
        <Typography.Text className="text-base">客服中心</Typography.Text>
      </Flex>
    </Popover>
  );
};
