import {
  MarketSearchForm,
  type MarketQuerySelectedValue,
} from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { Button, Flex, Space } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import { bmsDistributionMallSkuListUrl } from '@slt/services';
import { isNil, pick } from 'lodash-es';
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import { twMerge } from 'tailwind-merge';
import { useMaterialEnums } from '../goodsStoreInfo/hooks/useMaterialEnums';
import {
  getMarketQueryList,
  getQueryFormList,
  getSkuTableColumns,
} from './columns';

/**
 * @description 分销商城管理 - 规格维度
 * @author anye
 * @date 2024-12-04
 */
export const SkuDimonsionContent = () => {
  const [queryFormParams, setQueryFormParams] = useState<CommonRecord>({});
  const [marketQueryParams, setMarketQueryParams] = useState<CommonRecord>({});

  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { openTab } = useOpenTab();
  const { supplierStatus } = useMaterialEnums();

  const leftToolbar = useMemo((): ReactElement => {
    return (
      <Space>
        <Button
          authId="82"
          type="primary"
          size="small"
          onClick={() => {
            openTab(routerMap.goodsStoreInfo.route);
          }}
        >
          上架商品
        </Button>
      </Space>
    );
  }, [openTab]);

  const marketQueryList = useMemo(() => {
    return getMarketQueryList({ dimension: 'sku', supplierStatus });
  }, [supplierStatus]);

  const queryFormList = useMemo(() => {
    return getQueryFormList('sku');
  }, []);

  const tableColumns = useMemo(() => {
    return getSkuTableColumns({ openTab });
  }, [openTab]);

  const onMarketQueryChange = useCallback(
    (values: MarketQuerySelectedValue) => {
      const { supplierStatus, priceControlStatus, ...restValues } = values;

      setMarketQueryParams({
        ...restValues,
        supplierStatus: supplierStatus?.at(0),
        priceControlStatus: priceControlStatus?.at(0),
      });
    },
    [],
  );

  const onQuery = useCallback(
    (values: CommonRecord) => {
      const vagueKeys = Object.keys(values).filter((key) =>
        key.includes('VagueType'),
      );
      const queryFormNames: Array<string> = queryFormList
        .map((r) => r.formItemProps?.name as string)
        .filter((name) => !isNil(name))
        .concat(vagueKeys);
      const { ...restValues } = pick(values, queryFormNames);

      setQueryFormParams({
        ...restValues,
        timeStamp: String(Date.now()),
      });
      tableRef.current?.setSelectedRows([]);
    },
    [queryFormList],
  );

  const onReset = useCallback(() => {
    setQueryFormParams({});
    tableRef.current?.setSelectedRows([]);
  }, []);

  return (
    <Flex vertical gap={8}>
      <MarketSearchForm
        marketQueryProps={{
          list: marketQueryList,
          presets: ['商品类目'],
          onChange: onMarketQueryChange,
        }}
        queryFormProps={{ list: queryFormList }}
        onQuery={onQuery}
        onReset={onReset}
      />

      <BizTable
        table={{
          wrapperClassName: twMerge('px-sm'),
          id: '1733315209',
          columns: tableColumns,
          scroll: { y: '430px' },
          tableRef,
          rowKey: 'id',
        }}
        offAdaptiveHeight
        toolbar={{ left: leftToolbar }}
        requestConfig={{
          api: { url: bmsDistributionMallSkuListUrl },
          extraParams: { ...queryFormParams, ...marketQueryParams },
        }}
        search={false}
      />
    </Flex>
  );
};
