import { Flex } from '@slt/base-ui';
import { useDetailColumns } from './hooks/useDetailColumns';
import { BizTable, ExportBusinessType } from '@slt/biz-ui';
import {
  stockInventoryDetailPageQuery,
  type StockInventoryDetailPageQueryParams,
  type StockInventoryReportPageQueryDTO,
} from '@slt/services';
import { useNavigateTabSearchParams } from '@/hooks/bizHooks';
import { cloneDeep } from 'lodash-es';
import type { DetailTabSearchParams } from './types';
import { useMemo } from 'react';

type FormSearchParams = DetailTabSearchParams &
  Omit<StockInventoryDetailPageQueryParams, 'skuIdList'>;

function InAndOutWarehouseDetail() {
  const { tableRef, form, tabSearch } = useNavigateTabSearchParams<
    StockInventoryReportPageQueryDTO,
    FormSearchParams
  >();

  const initialValues = useMemo(() => {
    if (tabSearch) {
      form.setFieldsValue(tabSearch);
    }
    return {
      ...tabSearch,
    };
  }, [tabSearch, form]);

  const { searchColumns, tableColumns } = useDetailColumns();

  return (
    <Flex className="h-0 flex-1" vertical>
      <BizTable
        search={{
          form,
          searchColumns,
          initialValues,
        }}
        requestConfig={{
          api: {
            url: stockInventoryDetailPageQuery().url,
          },
          beforeData: {
            beforeLabelInValueKeys: [
              'skuId',
              'warehouseIdList',
              'warehouseCategoryId',
            ],
            beforeSearchData: (params) => {
              const { businessTypeList } = params;
              const newParams = cloneDeep(params);
              if (businessTypeList) {
                newParams.businessTypeList = businessTypeList.flatMap(
                  (item: string) => item.split(','),
                );
              }
              return newParams;
            },
          },
        }}
        exportConfig={{
          businessType: ExportBusinessType.出入库明细导出,
          authId: '-1',
        }}
        table={{
          tableRef,
          id: 'inAndOutWarehouseDetail',
          rowKey: 'uniqueId',
          columns: tableColumns,
          rowSelection: false,
          wrapperClassName: 'px-sm',
          virtual: true,
        }}
      />
    </Flex>
  );
}

export default InAndOutWarehouseDetail;
