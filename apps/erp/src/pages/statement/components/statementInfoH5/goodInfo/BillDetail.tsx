import { useGoodBillDetail } from '@/pages/statement/hooks/useGoodBillDetail';
import {
  StatementInfoTypeEnum,
  type GoodTabCommonProps,
} from '@/pages/statement/types';
import {
  ColumnWidth,
  Flex,
  Table,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import {
  anonStatementGoodsReceivablePage,
  statementGoodsReceivablePage,
  type GoodsReceivableQuery,
  type GoodsReceivableVO,
} from '@slt/services';
import { useCallback, useEffect, useState } from 'react';
import { useMutation } from '@slt/net-query';
import type { CommonRecord } from '@slt/base-utils';
import { cloneDeep } from 'lodash-es';
import { removeInvisibleCharacters } from '@/pages/statement/utils/formatData';
import { MobileForm } from '@/components/biz/mobileFrom/MobileForm';
import { useSetTableRef } from '@/pages/statement/hooks/useSetTableRef';

export const BillDetail = (props: GoodTabCommonProps) => {
  const { tableRef, billId, infoType, searchColumns, columns } =
    useGoodBillDetail(props);
  const [dataSource, setDataSource] = useState<GoodsReceivableVO[]>([]);
  const goodReceivableApi =
    infoType === StatementInfoTypeEnum.分享
      ? anonStatementGoodsReceivablePage
      : statementGoodsReceivablePage;
  const { mutate: mutateGoodsReceivable, isMutating } =
    useMutation(goodReceivableApi);

  const tableColumns: TableColumnType<GoodsReceivableVO>[] = [
    {
      width: 'rowIndex',
      title: '序号',
      key: 'id',
      render: (_, record, index) => (
        <Typography.Text className="text-sm" ellipsis>
          {index + 1}
        </Typography.Text>
      ),
    },
    ...columns,
  ];

  const getTableData = useCallback(
    (params?: GoodsReceivableQuery) => {
      void mutateGoodsReceivable({ statementId: billId, ...params }).then(
        (res) => {
          if (!res.success) {
            return;
          }

          const data = res.data as CommonRecord;
          if (!data) {
            return;
          }

          setDataSource(data?.pageVO?.list || []);
        },
      );
    },
    [mutateGoodsReceivable, billId],
  );

  const onFinish = useCallback(
    (values: GoodsReceivableQuery) => {
      const {
        billNoList,
        resourceBillNoList,
        resourceOnlineBillNoList,
        resourcePlatformBillNoList,
      } = values;
      const params = cloneDeep(values);
      if (billNoList) {
        if (Array.isArray(billNoList)) {
          // 去除空格
          const newBillNoList = billNoList.map((item) =>
            removeInvisibleCharacters(item),
          );
          params.billNoList = newBillNoList;
        } else {
          params.billNoList = [removeInvisibleCharacters(billNoList)];
        }
      }
      if (resourceBillNoList) {
        if (Array.isArray(resourceBillNoList)) {
          // 去除空格
          const newResourceBillNoList = resourceBillNoList.map((item) =>
            removeInvisibleCharacters(item),
          );
          params.resourceBillNoList = newResourceBillNoList;
        } else {
          params.resourceBillNoList = [
            removeInvisibleCharacters(resourceBillNoList),
          ];
        }
      }
      if (resourceOnlineBillNoList) {
        if (Array.isArray(resourceOnlineBillNoList)) {
          // 去除空格
          const newResourceOnlineBillNoList = resourceOnlineBillNoList.map(
            (item) => removeInvisibleCharacters(item),
          );
          params.resourceOnlineBillNoList = newResourceOnlineBillNoList;
        } else {
          params.resourceOnlineBillNoList = [
            removeInvisibleCharacters(resourceOnlineBillNoList),
          ];
        }
      }
      if (resourcePlatformBillNoList) {
        if (Array.isArray(resourcePlatformBillNoList)) {
          // 去除空格
          const newResourcePlatformBillNoList = resourcePlatformBillNoList.map(
            (item) => removeInvisibleCharacters(item),
          );
          params.resourcePlatformBillNoList = newResourcePlatformBillNoList;
        } else {
          params.resourcePlatformBillNoList = [
            removeInvisibleCharacters(resourcePlatformBillNoList),
          ];
        }
      }

      getTableData(params);
    },
    [getTableData],
  );

  const { setRequestParams } = useSetTableRef({
    tableRef,
    formRequest: onFinish,
    initRequest: getTableData,
  });

  useEffect(() => {
    getTableData();
  }, [getTableData]);

  return (
    <Flex className="bill_detail" vertical>
      <MobileForm
        setRequestParams={setRequestParams}
        formColumns={searchColumns}
        onFinish={onFinish}
        beforeReset={getTableData}
      />
      <Table
        id="bill_detail_1750041061760"
        columns={tableColumns}
        dataSource={dataSource}
        resizableHeader={false}
        loading={isMutating}
        pagination={false}
        bordered
        virtual
        scroll={{ y: 500 }}
      />
    </Flex>
  );
};
