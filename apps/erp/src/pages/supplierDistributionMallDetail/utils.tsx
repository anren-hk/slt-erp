import { Typography } from '@slt/base-ui';
import type { ReactElement } from 'react';

export const renderFullfillAlertMsg = (
  count: number | undefined,
): ReactElement => {
  return (
    <Typography.Text>
      您的分销商城有
      <Typography.Text className="text-warning">
        &nbsp;{count || 0}&nbsp;
      </Typography.Text>
      个问题，影响您做分销，需完善
    </Typography.Text>
  );
};
