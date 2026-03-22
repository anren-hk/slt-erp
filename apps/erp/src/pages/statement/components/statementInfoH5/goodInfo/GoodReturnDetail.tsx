import { useGoodReturnDetail } from '@/pages/statement/hooks/useGoodReturnDetail';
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
  anonStatementGoodsReceivableDetailPage,
  statementGoodsReceivableDetailPage,
  type GoodsReceivableWithDetailVO,
  type GoodsWithDetailQuery,
} from '@slt/services';
import { useCallback, useEffect, useState } from 'react';
import { cloneDeep } from 'lodash-es';
import { removeInvisibleCharacters } from '@/pages/statement/utils/formatData';
import { MobileForm } from '@/components/biz/mobileFrom/MobileForm';
import { useSetTableRef } from '@/pages/statement/hooks/useSetTableRef';

export const GoodReturnDetail = (props: GoodTabCommonProps) => {
  const { tableRef, billId, infoType, searchColumns, columns } =
    useGoodReturnDetail(props);
  const [dataSource, setDataSource] = useState<GoodsReceivableWithDetailVO[]>(
    [],
  );
  const goodReceivableDetailApi =
    infoType === StatementInfoTypeEnum.分享
      ? anonStatementGoodsReceivableDetailPage
      : statementGoodsReceivableDetailPage;
  const { mutate: mutateGoodsReceivableDetail, isMutating } = useMutation(
    goodReceivableDetailApi,
  );

  const tableColumns: TableColumnType<GoodsReceivableWithDetailVO>[] = [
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
    (params?: GoodsWithDetailQuery) => {
      void mutateGoodsReceivableDetail({ statementId: billId, ...params }).then(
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
    [mutateGoodsReceivableDetail, billId],
  );

  const onFinish = useCallback(
    (values: GoodsWithDetailQuery) => {
      const {
        billNoList,
        resourceBillNoList,
        resourceOnlineBillNoList,
        resourcePlatformBillNoList,
        goodsCodeList,
        skuCodeList,
        goodsName,
        skuName,
      } = values;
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
    <Flex className="good_return_detail" vertical>
      <MobileForm
        setRequestParams={setRequestParams}
        formColumns={searchColumns}
        onFinish={onFinish}
        beforeReset={getTableData}
      />
      <Table
        id="good_return_detail_1750039349153"
        columns={tableColumns}
        dataSource={dataSource}
        resizableHeader={false}
        loading={isMutating}
        pagination={false}
        bordered
        virtual
        rowKey="detailId"
        scroll={{ y: 500 }}
      />
    </Flex>
  );
};
