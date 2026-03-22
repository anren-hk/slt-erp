import { useCallback, useMemo } from 'react';
import { Space, Tag, Tooltip } from '@slt/base-ui';

const orderTagTooltips: { [key in string]: string } = {
  集运中转:
    '收件人地址及电话均为集运仓地址及联系电话，若您需要查看消费者信息，请您前往商家后台进行查看',
};

type OrderTagProps = {
  orderTag: string | string[];
};

/**订单标签 */
export const OrderTag = (props: OrderTagProps) => {
  const { orderTag } = props;

  const orderTagList = useMemo(() => {
    try {
      let list = orderTag;
      if (typeof orderTag === 'string') {
        list = orderTag ? orderTag?.split(',')?.filter(Boolean) : [];
      }
      return list as string[];
    } catch (error) {
      //
    }
    return [];
  }, [orderTag]);

  const renderTagNode = useCallback((value: string) => {
    return (
      <Tag key={value} color="default" className="!mr-0 rounded-sm">
        {value}
      </Tag>
    );
  }, []);

  return orderTagList && orderTagList?.length > 0 ? (
    <Space wrap>
      {orderTagList?.map((item) => {
        if (item && orderTagTooltips[item]) {
          return (
            <Tooltip key={item} title={orderTagTooltips[item]}>
              {renderTagNode(item)}
            </Tooltip>
          );
        } else if (item) {
          return renderTagNode(item);
        }
      })}
    </Space>
  ) : (
    '-'
  );
};
