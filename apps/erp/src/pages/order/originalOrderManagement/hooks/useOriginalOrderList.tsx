import { Form, msgWarn } from '@slt/base-ui';
import { type BizTableRef } from '@slt/biz-ui';
import {
  type CommonTableResultVO,
  type MallOrderListPageResult,
} from '@slt/services';
import { useCallback, useMemo, useRef, useState } from 'react';
import { getColumns as getGoodsInfoColumns } from '../bottomView/goodsInfo/columns';
import { getColumns, getSearchColumns } from '../originalOrderList/columns';
import type { QueryFormValues } from '../types';
import { getPlatformUrl, windowOpen } from '@slt/utils';

export const useOriginalOrderList = () => {
  /**当前点击行 */
  const [selectedRow, setSelectedRow] = useState<MallOrderListPageResult>();

  const tableRef = useRef<BizTableRef<MallOrderListPageResult>>(null);
  const queryParamsRef = useRef<QueryFormValues>({});

  const [form] = Form.useForm<QueryFormValues>();

  const selectedTradeStatusList = Form.useWatch('tradeStatusList', form);

  const { srcChannel, platformType } = selectedRow || {};

  const linkToShopGoodsDetail = useCallback(
    (platformGoodsId: string) => {
      if (platformGoodsId && srcChannel && platformType) {
        const url = getPlatformUrl(srcChannel, platformType, platformGoodsId);
        url && windowOpen({ route: url, target: '_blank' });
      }
    },
    [platformType, srcChannel],
  );

  const detailColumns = useMemo(
    () =>
      getGoodsInfoColumns({ linkToShopGoodsDetail, platformType, srcChannel }),
    [linkToShopGoodsDetail, platformType, srcChannel],
  );

  const onReload = useCallback(() => {
    tableRef?.current?.reload();
  }, []);

  const beforeSearchData = useCallback((params: QueryFormValues) => {
    const { orderCreateTime, payTime, deliveryTime, ...rest } = params;
    const newParams = {
      ...rest,
    };
    queryParamsRef.current = newParams;
    return newParams;
  }, []);

  const beforeListData = useCallback(
    (
      dataSource: MallOrderListPageResult[],
      res: CommonTableResultVO<MallOrderListPageResult>,
    ) => {
      const { list } = res;
      setSelectedRow(list?.length ? list[0] : undefined);
      return dataSource;
    },
    [],
  );

  const onRowClick = useCallback((record: MallOrderListPageResult) => {
    setSelectedRow({
      ...record,
    });
  }, []);

  /**获取当前勾选数据 */
  const getCheckedRows = useCallback(() => {
    const obj = tableRef.current?.getSelectedRows();
    if (obj?.selectedRowKeys?.length) {
      return obj;
    } else {
      msgWarn('请先勾选数据');
    }
  }, []);

  const searchColumns = useMemo(
    () =>
      getSearchColumns({
        selectedTradeStatusList,
      }),
    [selectedTradeStatusList],
  );

  const columns = useMemo(() => getColumns(), []);

  return {
    searchColumns,
    columns,
    detailColumns,
    form,
    tableRef,
    queryParams: queryParamsRef.current,
    selectedRow,
    beforeSearchData,
    beforeListData,
    onReload,
    onRowClick,
    getCheckedRows,
  };
};
