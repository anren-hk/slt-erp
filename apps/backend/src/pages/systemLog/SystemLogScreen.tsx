import React from 'react';
import { Flex } from '@slt/base-ui';
import { SystemLogList } from '@slt/biz-ui';
import { SystemLogType } from '@slt/utils';

/**
 * @name 系统日志
 */
const SystemLogScreen = () => {
  return (
    <Flex vertical className="h-full">
      <SystemLogList tableId="backendSystemLog" type={SystemLogType.BACKEND} />
    </Flex>
  );
};

export default SystemLogScreen;
