import { useMemo } from 'react';
import { DeadlineDeliveryFlag } from '@/pages/order/orderManagement/constants';
import { Tag, useDesignToken } from '@slt/base-ui';

type Props = {
  /**剩余发货时间 */
  leftDeliveryTime?: string;
  /**截止发货时间标识*/
  deadlineDeliveryFlag?: DeadlineDeliveryFlag;
};

/**剩余发货时间 */
export const LeftDeliveryTimeTag = (props: Props) => {
  const { leftDeliveryTime, deadlineDeliveryFlag } = props;

  const token = useDesignToken();

  const { tagColor } = useMemo(() => {
    return {
      tagColor:
        deadlineDeliveryFlag === DeadlineDeliveryFlag['已超时']
          ? 'error'
          : 'warning',
    };
  }, [deadlineDeliveryFlag, token.colorError, token.colorWarning]);

  return leftDeliveryTime ? (
    <div>
      {deadlineDeliveryFlag &&
      [DeadlineDeliveryFlag['已超时'], DeadlineDeliveryFlag['快超时']].includes(
        deadlineDeliveryFlag,
      ) ? (
        <>
          <Tag color={tagColor} className="rounded-sm">
            {DeadlineDeliveryFlag[deadlineDeliveryFlag]}
          </Tag>
          {leftDeliveryTime}
        </>
      ) : (
        leftDeliveryTime
      )}
    </div>
  ) : null;
};
