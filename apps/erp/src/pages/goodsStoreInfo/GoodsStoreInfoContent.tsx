import { authIdsMap } from '@/constants/authIds';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { useTabSearch } from '@/store/system';
import { Flex } from '@slt/base-ui';
import { BizTable, ExportBusinessType, type BizTableRef } from '@slt/biz-ui';
import {
  basicDistributionFindMaterialInfoPageApi,
  basicDistributionFindMaterialSkuPageApi,
} from '@slt/services';
import { isEmpty } from 'lodash-es';
import { useEffect, type RefObject } from 'react';
import { twMerge } from 'tailwind-merge';
import { DistributeGoodsSync } from './components/distributeGoodsSync/DistributeGoodsSync';
import { GoodsInfoSync } from './components/goodsInfoSync/GoodsInfoSync';
import { StoreGoodsSync } from './components/storeGoodsSync/StoreGoodsSync';
import { useGoodsStoreInfoContext } from './context/PageContext';
import { useGoodsStoreInfo } from './hooks/useGoodsStoreInfo';
import { useMaterialEnums } from './hooks/useMaterialEnums';
import { PageType } from './utils/enum';
import { CombinationGoodsSync } from './components/combinationGoodsSync/CombinationGoodsSync';

export default function GoodsStoreInfo(props: {
  wrapperRef: RefObject<HTMLDivElement>;
  tableRef: RefObject<BizTableRef<any>>;
}) {
  const { wrapperRef, tableRef } = props;

  const { type, tableId, queryColumns, tableColumns, toolbar, form } =
    useGoodsStoreInfo();
  const { pageType, searchParamsRef } = useGoodsStoreInfoContext();
  const { tabSearch } = useTabSearch();
  useMaterialEnums();

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });
  useEffect(() => {
    if (!isEmpty(tabSearch) && form) {
      form.resetFields();
      form.setFieldsValue(tabSearch);
      setTimeout(() => {
        form.submit();
      }, 0);
    }
  }, [tabSearch, form]);

  return (
    <Flex className="h-full w-full overflow-x-hidden" ref={wrapperRef}>
      <Flex className={twMerge('h-full w-full', pageType && 'hidden')}>
        <BizTable
          key={type}
          search={{
            searchColumns: queryColumns,
            form,
            enableQuerySettings: true,
            initialValues: {
              //这里后端返回的枚举是有问题的，启用返回的是0，停用返回的是1
              materialStatus: 0,
              enable: 1,
            },
          }}
          requestConfig={{
            api: () => ({
              url:
                type === 'material'
                  ? basicDistributionFindMaterialInfoPageApi
                  : basicDistributionFindMaterialSkuPageApi,
            }),
            onBeforeRequest: (params) => {
              searchParamsRef.current = params;
            },
          }}
          exportConfig={{
            tableId,
            businessType:
              type === 'material'
                ? ExportBusinessType.平台铺货资料按商品导出
                : ExportBusinessType.平台铺货资料按规格导出,
            authId: authIdsMap.goodsStoreInfo.export,
          }}
          toolbar={toolbar}
          table={{
            virtual: true,
            tableRef,
            id: tableId,
            wrapperClassName: 'px-sm',
            columns: tableColumns,
            rowKey: type === 'material' ? 'id' : 'skuId',
            rowSelection: {
              type: 'checkbox',
            },
            batchCopyTooltip: '批量复制当前页数据',
          }}
        />
      </Flex>
      {pageType === PageType.GoodsInfoSync ? <GoodsInfoSync /> : null}
      {pageType === PageType.CombinationGoodsSync ? (
        <CombinationGoodsSync />
      ) : null}
      {pageType === PageType.DistributeGoodsSync ? (
        <DistributeGoodsSync />
      ) : null}
      {pageType === PageType.StoreGoodsSync ? <StoreGoodsSync /> : null}
    </Flex>
  );
}
