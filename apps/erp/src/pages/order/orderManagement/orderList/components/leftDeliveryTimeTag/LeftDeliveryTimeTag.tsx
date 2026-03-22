import { useMemo } from 'react';
import { DeadlineDeliveryFlag } from '@/pages/order/orderManagement/constants';
import { Tag } from '@slt/base-ui';

type Props = {
  /**剩余发货时间 */
  leftDeliveryTime?: string;
  /**截止发货时间标识*/
  deadlineDeliveryFlag?: DeadlineDeliveryFlag;
};

/**剩余发货时间 */
export const LeftDeliveryTimeTag = (props: Props) => {
  const { leftDeliveryTime, deadlineDeliveryFlag } = props;

  const { tagColor } = useMemo(() => {
    return {
      tagColor:
        deadlineDeliveryFlag === DeadlineDeliveryFlag['已超时']
          ? 'error'
          : 'warning',
    };
  }, [deadlineDeliveryFlag]);

  const tagText = useMemo(
    () =>
      deadlineDeliveryFlag ? DeadlineDeliveryFlag[deadlineDeliveryFlag] : null,
    [deadlineDeliveryFlag],
  );

  return (
    <>
      {tagText ? (
        <Tag color={tagColor} className="rounded-sm">
          {tagText}
        </Tag>
      ) : null}
      {leftDeliveryTime && leftDeliveryTime !== '0' ? leftDeliveryTime : null}
    </>
  );
};
