import { Space, SysTooltip, Tag, Tooltip } from '@slt/base-ui';
import type { OrderMarkVO } from '@slt/services';

type OrderMarkTagProps = {
  orderMarkList?: OrderMarkVO[];
};

/**订单标记 */
export const OrderMarkTag = (props: OrderMarkTagProps) => {
  const { orderMarkList = [] } = props;
  return orderMarkList?.length > 0 ? (
    <Space wrap>
      {orderMarkList?.map((item) => {
        const { showRGB, markName, iconTips, hoverTips } = item;

        return hoverTips ? (
          <Tooltip title={hoverTips}>
            <Tag key={markName} color={showRGB} className="!mr-0 rounded-sm">
              {markName}
            </Tag>
          </Tooltip>
        ) : (
          <Tag key={markName} color={showRGB} className="!mr-0 rounded-sm">
            {markName}
            {iconTips ? <SysTooltip title={iconTips} /> : null}
          </Tag>
        );
      })}
    </Space>
  ) : (
    '-'
  );
};
