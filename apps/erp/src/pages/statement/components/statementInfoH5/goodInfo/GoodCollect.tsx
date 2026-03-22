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
import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  anonStatementGoodsReceivableCollectPage,
  statementGoodsReceivableCollectPage,
  type GoodsCollectQuery,
  type GoodsReceivableCollectVO,
} from '@slt/services';
import { useCallback, useEffect, useState } from 'react';
import { cloneDeep } from 'lodash-es';
import { removeInvisibleCharacters } from '@/pages/statement/utils/formatData';
import { MobileForm } from '@/components/biz/mobileFrom/MobileForm';
import { useGoodCollect } from '@/pages/statement/hooks/useGoodCollect';
import { useSetTableRef } from '@/pages/statement/hooks/useSetTableRef';

export const GoodCollect = (props: GoodTabCommonProps) => {
  const { infoType } = props;
  const { tableRef, billId, searchColumns, columns } = useGoodCollect(props);
  const [dataSource, setDataSource] = useState<GoodsReceivableCollectVO[]>([]);
  const goodCollectApi =
    infoType === StatementInfoTypeEnum.分享
      ? anonStatementGoodsReceivableCollectPage
      : statementGoodsReceivableCollectPage;

  const { mutate: mutateGoodCollect, isMutating } = useMutation(goodCollectApi);

  const tableColumns: TableColumnType<GoodsReceivableCollectVO>[] = [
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
    (params?: GoodsCollectQuery) => {
      void mutateGoodCollect({ statementId: billId, ...params }).then((res) => {
        if (!res.success) {
          return;
        }

        const data = res.data as CommonRecord;
        if (!data) {
          return;
        }

        setDataSource(data?.pageVO?.list || []);
      });
    },
    [mutateGoodCollect, billId],
  );

  const onFinish = useCallback(
    (values: GoodsCollectQuery) => {
      const { goodsCodeList, goodsName, skuCodeList, skuName } = values;
      const params = cloneDeep(values);
      if (goodsCodeList) {
        if (Array.isArray(goodsCodeList)) {
          // 去除空格
          const newGoodsCodeList = goodsCodeList.map((item) =>
            removeInvisibleCharacters(item),
          );
          params.goodsCodeList = newGoodsCodeList;
        } else {
          params.goodsCodeList = [removeInvisibleCharacters(goodsCodeList)];
        }
      }
      if (skuCodeList) {
        if (Array.isArray(skuCodeList)) {
          // 去除空格
          const newSkuCodeList = skuCodeList.map((item) =>
            removeInvisibleCharacters(item),
          );
          params.skuCodeList = newSkuCodeList;
        } else {
          params.skuCodeList = [removeInvisibleCharacters(skuCodeList)];
        }
      }
      if (goodsName) {
        params.goodsName = removeInvisibleCharacters(goodsName);
      }
      if (skuName) {
        params.skuName = removeInvisibleCharacters(skuName);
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
    <Flex className="good_collect" vertical>
      <MobileForm
        setRequestParams={setRequestParams}
        formColumns={searchColumns}
        onFinish={onFinish}
        beforeReset={getTableData}
      />
      <Table
        id="good_collect_1749804629532"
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
