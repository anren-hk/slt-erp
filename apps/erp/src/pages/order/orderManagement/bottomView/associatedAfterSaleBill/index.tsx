import { Flex, useAuthProps } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import { omsAfterSalesBillListQuery } from '@slt/services';
import { memo, useMemo, useCallback, useRef } from 'react';

import { useOrderContext } from '../../context/PageContext';
import { AfterSaleOrderPermission } from '@/pages/afterSaleOrderManagement/permission';

import { getColumns } from './columns';
import type { BizTableRef } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';

const AfterSaleBillComponent = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);
  const onReload = useCallback(() => {
    tableRef?.current?.reload();
  }, []);
  const { selectedRow } = useOrderContext();
  const { id } = selectedRow || {};
  const { hasAuth: editAuthAble } = useAuthProps({
    authId: AfterSaleOrderPermission.编辑,
  });
  const columns = useMemo(() => {
    return getColumns({
      onReload,
      editAuthAble,
    });
  }, [onReload, editAuthAble]);

  return (
    <Flex vertical className="h-full w-full p-xxs">
      <BizTable
        requestConfig={
          id
            ? {
                api: omsAfterSalesBillListQuery(),
                extraParams: {
                  saleOrderIdList: [id],
                },
              }
            : false
        }
        search={false}
        table={{
          id: 'associatedAfterSaleBillListTable',
          rowKey: 'id',
          tableRef: tableRef,
          columns,
          autoRowClickStyle: true,
          rowSelection: false,
          pagination: {
            defaultPageSize: 200,
          },
          virtual: true,
        }}
        tableWrapperClassName="mx-xs"
      />
    </Flex>
  );
};

export const AfterSaleBill = memo(AfterSaleBillComponent);
