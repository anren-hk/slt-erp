import { useCallback, useMemo, useRef, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { isNil } from 'lodash-es';
import { useNavigateTabSearchParams } from '@/hooks/bizHooks';
import { useMutation } from '@slt/net-query';
import {
  omsOrderFinanceStatisticsHeadTotal,
  omsOrderFinanceStatisticsTotal,
  type CommonTableResultVO,
  type OrderFinanceStatisticsPageDTO,
  type OrderFinanceStatisticsTotalDTO,
} from '@slt/services';
import { getColumns, getSearchColumns } from '../columns';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import type { QueryFormValues } from '../types';
import { GroupFieldEnum } from '../constants';
import type { CommonRecord } from '@slt/base-utils';

export const useOrderSaleStatistics = () => {
  const [loading, setLoading] = useState(false);
  const [groupFieldList, setGroupFieldList] = useState<GroupFieldEnum[]>([2]);
  const [statisticsHeadTotal, setStatisticsHeadTotal] =
    useState<OrderFinanceStatisticsTotalDTO>({});
  const [statisticsTotal, setStatisticsTotal] =
    useState<OrderFinanceStatisticsTotalDTO>({});

  const queryParamsRef = useRef<CommonRecord>({});

  const { mutate: queryOrderFinanceStatisticsHeadTotal } = useMutation(
    omsOrderFinanceStatisticsHeadTotal,
  );

  const { mutate: queryOrderFinanceStatisticsTotal } = useMutation(
    omsOrderFinanceStatisticsTotal,
  );

  const { tableRef, form } = useNavigateTabSearchParams<
    OrderFinanceStatisticsPageDTO,
    QueryFormValues
  >();

  useTabRefresh({
    refreshFunc: () => {
      onReload();
    },
  });

  const getOrderFinanceStatisticsHeadTotal = useCallback(
    async (pagination: { page: number; pageSize: number }) => {
      const res = await queryOrderFinanceStatisticsHeadTotal({
        ...pagination,
        ...queryParamsRef.current,
        groupFieldList,
      });
      if (res.success) {
        setStatisticsHeadTotal(res?.data || {});
      } else {
        setStatisticsHeadTotal({});
      }
    },
    [groupFieldList, queryOrderFinanceStatisticsHeadTotal, queryParamsRef],
  );

  const getOrderFinanceStatisticsTotal = useCallback(
    async (pagination: { page: number; pageSize: number }) => {
      const res = await queryOrderFinanceStatisticsTotal({
        ...pagination,
        ...queryParamsRef.current,
        groupFieldList,
      });
      if (res.success && res.data) {
        const {
          saleOrderNum, //销售订单数
          selfOrderNum, //自发订单量
          proxyOrderNum, //代发订单量
          deliverySaleOrderNum, //实发单量
          afterSaleOrderNum, //售后订单数
          selfAfterSaleOrderNum, //自发订单售后量
          proxyAfterSaleOrderNum, //代发订单售后量
          actualSaleOrderNum, //净订单数
          ...rest
        } = res.data || {};
        const values =
          groupFieldList?.includes(GroupFieldEnum.按商品) ||
          groupFieldList?.includes(GroupFieldEnum.按规格)
            ? rest
            : res.data;
        setStatisticsTotal(values);
      } else {
        setStatisticsTotal({});
      }
    },
    [groupFieldList, queryOrderFinanceStatisticsTotal, queryParamsRef],
  );

  const beforeSearchData = useCallback((params: QueryFormValues) => {
    const {
      createTime,
      platOrderCreateTime,
      payTime,
      confirmTime,
      deliveryTime,
      splitFlag,
      mergeFlag,
      skuCodeType,
      skuCodeValue,
      includeTagList,
      excludeTagList,
      ...rest
    } = params;

    const newParams = {
      ...rest,
      splitFlag: !isNil(splitFlag) ? Number(splitFlag) : undefined, //拆分订单
      mergeFlag: !isNil(mergeFlag) ? Number(mergeFlag) : undefined, //合并订单
      [skuCodeType as keyof QueryFormValues]: skuCodeValue,
      includeTagList: includeTagList
        ? includeTagList?.map((item) => item?.label)
        : undefined,
      excludeTagList: excludeTagList
        ? excludeTagList?.map((item) => item?.label)
        : undefined,
    } as QueryFormValues;

    queryParamsRef.current = newParams;
    return newParams;
  }, []);

  const beforeListData = useCallback(
    (
      dataSource: OrderFinanceStatisticsPageDTO[],
      res: CommonTableResultVO<OrderFinanceStatisticsPageDTO>,
    ) => {
      const { page, pageSize } = res;
      const params = { page, pageSize };
      void getOrderFinanceStatisticsHeadTotal(params);
      void getOrderFinanceStatisticsTotal(params);

      return dataSource?.map((item) => {
        return {
          ...item,
          id: uuidv4(),
        };
      });
    },
    [getOrderFinanceStatisticsHeadTotal, getOrderFinanceStatisticsTotal],
  );

  const onReload = useCallback(
    (resetPageIndex: boolean = false) => {
      tableRef?.current?.reload(resetPageIndex);
    },
    [tableRef],
  );

  const onGroupFieldChange = useCallback(
    (checkedValues: GroupFieldEnum[]) => {
      let selectedList = checkedValues;
      if (
        checkedValues.includes(GroupFieldEnum.按日) &&
        checkedValues.includes(GroupFieldEnum.按月)
      ) {
        if (groupFieldList?.includes(GroupFieldEnum.按日)) {
          selectedList = selectedList.filter(
            (item) => item !== GroupFieldEnum.按日,
          );
        } else {
          selectedList = selectedList.filter(
            (item) => item !== GroupFieldEnum.按月,
          );
        }
      }

      setLoading(true);
      setGroupFieldList(selectedList);
      onReload(true);
    },
    [groupFieldList, onReload],
  );

  const searchColumns = useMemo(() => {
    return getSearchColumns({ form });
  }, [form]);

  const columns = useMemo(() => {
    return getColumns({ groupFieldList });
  }, [groupFieldList]);

  return {
    loading,
    tableRef,
    form,
    searchColumns,
    columns,
    statisticsHeadTotal,
    statisticsTotal,
    groupFieldList,
    setLoading,
    beforeSearchData,
    beforeListData,
    onGroupFieldChange,
    onReload,
  };
};
