import React, { useMemo } from 'react';
import { Flex } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import { bossDemandFeedbackPageQuery } from '@slt/services';
import { clientFeedbackSearchColumns, getColumns } from './columns';

/**
 * @name 客户运营-客户管理-客户反馈
 */
const ClientFeedbackScreen = () => {
  const columns = useMemo(() => getColumns(), []);

  return (
    <Flex vertical className="h-full">
      <BizTable
        table={{
          id: 'clientFeedbackTable',
          rowKey: 'id',
          rowSelection: false,
          columns,
          wrapperClassName: 'px-sm',
        }}
        search={{
          searchColumns: clientFeedbackSearchColumns,
        }}
        requestConfig={{
          api: bossDemandFeedbackPageQuery,
        }}
      />
    </Flex>
  );
};

export default ClientFeedbackScreen;
