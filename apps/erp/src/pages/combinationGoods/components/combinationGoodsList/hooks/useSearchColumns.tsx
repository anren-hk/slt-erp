import { useMemo } from 'react';
import type { QueryFormListItem, QueryFormListItemType } from '@slt/biz-ui';
import { GoodsCategoryCascader } from '@slt/biz-ui';
import { basicSupplierMerchantSelectInput } from '@slt/services';
import { basicTagListTenantTag, BasicTagType } from '@slt/services';
import {
  CombinationPrintType,
  OrderDisplayMethod,
} from '@/pages/combinationGoodsDetail/constants/data';
import { enumTransformArray } from '@slt/base-utils';
import type { FormItemConfigDTO } from '@slt/base-ui';
import { DistributionTypeEnum } from '@slt/utils';
import { DistributionPriceControl } from '@/pages/goodsInfo/constants';
export const useSearchColumns = (params: {
  tableId: string;
  fieldCustomSearchColumns: QueryFormListItem[];
  distributionType: DistributionTypeEnum;
}) => {
  const { tableId, fieldCustomSearchColumns, distributionType } = params;

  const searchColumns = useMemo((): FormItemConfigDTO[] => {
    return [
      {
        formItemProps: {
          label: '组合编码',
          name: 'combinationNoList',
        },
        key: 'combinationNoList',
        type: 'batchInput' as QueryFormListItemType,
        fieldProps: {
          placeholder: '请输入组合编码',
        },
      },
      {
        formItemProps: {
          label: '组合名称',
          name: 'combinationName',
        },
        key: 'combinationName',
        type: 'input' as QueryFormListItemType,
        fieldProps: {
          placeholder: '请输入组合编码',
        },
      },
      {
        formItemProps: {
          label: '规格名称',
          name: 'goodsSkuName',
        },
        key: 'goodsSkuName',
        type: 'input' as QueryFormListItemType,
        fieldProps: {
          placeholder: '请输入规格名称',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '同时包含子规格',
          name: 'goodsSkuNoList',
          labelCol: {
            span: 8,
          },
        },
        key: 'goodsSkuNoList',
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入同时包含子规格',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '包含任一子规格',
          name: 'anyChildSkuNoList',
          labelCol: {
            span: 8,
          },
        },
        key: 'anyChildSkuNoList',
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入包含任一子规格',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '商品名称',
          name: 'goodsName',
        },
        key: 'goodsName',
        type: 'input' as QueryFormListItemType,
        fieldProps: {
          placeholder: '请输入商品名称',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '同时包含子商品',
          name: 'goodsNoList',
          labelCol: {
            span: 8,
          },
        },
        key: 'goodsNoList',
        type: 'batchInput' as QueryFormListItemType,
        fieldProps: {
          placeholder: '请输入同时包含子商品',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '包含任一子商品',
          name: 'anyChildSpuNoList',
          labelCol: {
            span: 8,
          },
        },
        key: 'anyChildSpuNoList',
        type: 'batchInput' as QueryFormListItemType,
        fieldProps: {
          placeholder: '请输入包含任一子商品',
          allowClear: true,
        },
      },
      {
        formItemProps: {
          label: '包含停用商品',
          name: 'containDisable',
        },
        key: 'containDisable',
        type: 'select' as QueryFormListItemType,
        fieldProps: {
          allowClear: true,
          options: [
            { label: '包含', value: true },
            { label: '不包含', value: false },
          ],
        },
      },
      {
        formItemProps: {
          label: '组合标签',
          name: 'productTagIds',
        },
        key: 'productTagIds',
        type: 'goodsTagSelect',
      },
      {
        formItemProps: {
          label: '组合打印方式',
          name: 'printType',
        },
        key: 'printType',
        type: 'select' as QueryFormListItemType,
        fieldProps: {
          allowClear: true,
          options: enumTransformArray(CombinationPrintType),
        },
      },
      ...(distributionType === DistributionTypeEnum.Owned
        ? [
            {
              formItemProps: {
                label: '订单展示方式',
                name: 'orderDisplayType',
              },
              key: 'orderDisplayType',
              type: 'select' as QueryFormListItemType,
              fieldProps: {
                allowClear: true,
                options: enumTransformArray(OrderDisplayMethod),
              },
            },
          ]
        : []),
      {
        key: 'bookCategoryId',
        formItemProps: {
          label: '选品市场分类',
          name: 'bookCategoryId',
        },
        renderFormItem: () => <GoodsCategoryCascader showSearch />,
      },
      {
        formItemProps: {
          label: '供应商',
          name: 'supplierIds',
        },
        key: 'supplierIds',
        type: 'supplierSelect',
        fieldProps: {
          request: basicSupplierMerchantSelectInput,
          placeholder: '请选择供应商',
          allowClear: true,
          mode: 'multiple',
        },
      },
      ...(distributionType === DistributionTypeEnum.Owned
        ? [
            {
              type: 'select',
              key: 'priceControlStatus',
              formItemProps: {
                label: '分销控价',
                name: 'priceControlStatus',
              },
              fieldProps: {
                options: [
                  {
                    label: '有控价',
                    value: DistributionPriceControl['有控价'],
                  },
                  {
                    label: '无控价',
                    value: DistributionPriceControl['无控价'],
                  },
                ],
              },
            },
          ]
        : []),
      {
        key: 'enable',
        formItemProps: {
          label: '状态',
          name: 'enable',
        },
        type: 'select' as QueryFormListItemType,
        fieldProps: {
          allowClear: true,
          options: [
            { label: '启用', value: 1 },
            { label: '停用', value: 0 },
          ],
        },
      },
      ...fieldCustomSearchColumns,
    ];
  }, [fieldCustomSearchColumns, distributionType]);

  return {
    searchColumns,
  };
};
