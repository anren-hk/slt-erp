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
      <SystemLogList tableId="erpSystemLog" type={SystemLogType.ERP} />
    </Flex>
  );
};

export default SystemLogScreen;
