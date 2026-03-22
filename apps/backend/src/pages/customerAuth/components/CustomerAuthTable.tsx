import { Flex } from '@slt/base-ui';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import {
  bossCustomerAuthenticationAuditPage,
  type ResponseCustomerAuthenticationAuditPage,
} from '@slt/services';
import { useRef } from 'react';
import { useColumns } from '../hooks/useColumns';
import { AuthInfoTypeEnum } from '../type';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

type CustomerAuthTableProps = {
  type: AuthInfoTypeEnum;
};

function CustomerAuthTable(props: CustomerAuthTableProps) {
  const { type } = props;
  const tableRef =
    useRef<BizTableRef<ResponseCustomerAuthenticationAuditPage>>(null);
  const { openTab } = useOpenTab();

  const handleToCustomerAuthDetail = (
    record: ResponseCustomerAuthenticationAuditPage,
  ) => {
    openTab(routerMap.realNameAuthDetail.route, {
      tabSearch: {
        authenticationType: record.authenticationType,
        tenantName: record.tenantName,
        businessManagerUserName: record.businessManagerUserName,
        contacts: record.contacts,
        tenantId: record.tenantId,
      },
    });
  };

  const { searchColumns, tableColumns } = useColumns({
    type,
    tableRef,
    handleToCustomerAuthDetail,
  });

  return (
    <Flex className="h-full w-full" vertical>
      <BizTable
        search={{
          searchColumns,
          proportion: 4,
        }}
        requestConfig={{
          api: {
            url: bossCustomerAuthenticationAuditPage().url,
          },
          extraParams: {
            authenticationStatusList:
              type === AuthInfoTypeEnum.审核通过 ? [3] : undefined,
          },
        }}
        table={{
          tableRef,
          id: 'customerAuthTable',
          rowKey: 'id',
          columns: tableColumns,
          rowSelection: { type: 'checkbox' },
          wrapperClassName: 'px-sm',
        }}
      />
    </Flex>
  );
}

export default CustomerAuthTable;
