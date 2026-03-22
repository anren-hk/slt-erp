import { BizTable, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicOpeningAccountPageQueryUrl,
  basicOpeningAccountTotalData,
  type BasicOpeningAccountPageQueryParams,
  type OpeningAccountVO,
} from '@slt/services';
import { isNil } from 'lodash-es';
import { useCallback, useMemo, useRef, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { getTableColumns, searchColumns } from './columns';

/**
 * @description 期初账户余额
 * @author anye
 * @date 2025-01-06
 */
const InitialAccountBalanceScreen = () => {
  const [totalCount, setTotalCount] = useState<number>();

  const tableRef = useRef<BizTableRef<OpeningAccountVO>>(null);

  const { mutate: mutateTotalData } = useMutation(basicOpeningAccountTotalData);

  const reload = async () => {
    await tableRef.current?.reload();
  };

  const beforeSearchData = useCallback(
    (
      params: BasicOpeningAccountPageQueryParams,
    ): BasicOpeningAccountPageQueryParams => {
      mutateTotalData(params).then((res) => {
        if (!isNil(res.data)) {
          setTotalCount(res.data);
        }
      });

      return params;
    },
    [mutateTotalData],
  );

  const tableColumns = useMemo(() => {
    return getTableColumns({ reload });
  }, []);

  return (
    <div className="h-full w-full">
      <BizTable
        table={{
          id: '1736330288',
          wrapperClassName: twMerge('px-sm'),
          columns: tableColumns,
          rowKey: 'id',
          tableRef,
          rowSelection: false,
        }}
        summaryData={{ openingAccount: totalCount }}
        search={{ searchColumns }}
        requestConfig={{
          api: { url: basicOpeningAccountPageQueryUrl },
          beforeData: { beforeSearchData },
        }}
      />
    </div>
  );
};

export default InitialAccountBalanceScreen;
