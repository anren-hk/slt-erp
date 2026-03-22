import type { FormInstance, FormItemConfigDTO } from '@slt/base-ui';
import { LifespanRangePicker } from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';

import {
  CodesInputSelectModal,
  GoodsSkuDistributionType,
  ShopType,
  GoodsTagsInputSelectModal,
} from '@/components/biz';

import {
  basicDistributorMerchantSelectInput,
  basicGoodsCategorySpuQueryTree,
  BasicTagType,
} from '@slt/services';
import { useStyles } from './inventorySync.styles';
import { GoodsCombineType } from '@slt/utils';
export const useFormConfig = () => {
  const styles = useStyles();

  const getInventoryBaseInfoConfigs = (): FormItemConfigDTO[] => {
    return [
      {
        key: 'ruleName',
        type: 'input',
        fieldProps: {
          maxLength: 200,
          allowClear: true,
        },
        formItemProps: {
          label: '规则名称',
          name: 'ruleName',
          className: styles.description,
          rules: [{ required: true, message: '请输入规则名称' }],
        },
      },
      {
        formItemProps: {
          label: '生效时间',
          name: 'effectTime',
          rules: [{ required: true, message: '请选择生效时间' }],
        },
        fieldProps: {
          showTime: true,
          fieldNames: {
            start: 'effectTimeStart',
            end: 'effectTimeEnd',
          },
        },
        renderFormItem: () => {
          return <LifespanRangePicker needMinDate />;
        },
      },
      {
        type: 'inputNumber',
        formItemProps: {
          label: '优先级',
          name: 'priority',
          rules: [{ required: true, message: '请输入优先级' }],
        },
        fieldProps: {
          max: 99,
          min: 1,
        },
      },
      {
        key: 'shopIds',
        type: 'shopSelect',
        fieldProps: {
          showAllCheck: true,
          allCheckText: '全部店铺',
          labelInValue: true,
          mode: 'multiple',
          placeholder: '请选择店铺',
          params: {
            typeList: [ShopType.OnlineShop],
            enable: true,
            status: 1,
            permission: false,
          },
        },
        formItemProps: {
          label: '店铺',
          name: 'shopIds',
        },
      },
      {
        type: 'clientSelect',
        formItemProps: {
          label: '分销商',
          name: 'distributorIds',
        },
        fieldProps: {
          labelInValue: true,
          mode: 'multiple',
          allCheckText: '全部分销商',
          showAllCheck: true,
          request: basicDistributorMerchantSelectInput,
          params: {
            enable: true,
            cooperationStatus: 4, //4:已经合作的分销商
            permission: false,
          },
        },
      },
      {
        type: 'switch',
        formItemProps: {
          label: '启用状态',
          name: 'enable',
        },
      },
    ];
  };

  const getInventoryValueRangeConfigs = (
    form: FormInstance,
  ): FormItemConfigDTO[] => {
    return [
      {
        key: 'warehouseIds',
        type: 'warehouseSelect',
        fieldProps: {
          allowClear: true,
          labelInValue: true,
          mode: 'multiple',
          allCheckText: '全部仓库',
          showAllCheck: true,
          params: {
            enable: true,
            permission: false,
          },
          fieldNames: {
            label: 'label',
            value: 'value',
          },
        },
        formItemProps: {
          label: '仓库',
          name: 'warehouseIds',
          rules: [{ required: true, message: '请选择仓库' }],
        },
      },
    ];
  };

  const getInventoryGoodsConfigs = (): FormItemConfigDTO[] => {
    return [
      {
        key: 'categoryIds',
        type: 'apiSelect',
        fieldProps: {
          allowClear: true,
          labelInValue: true,
          mode: 'multiple',
          fieldNames: {
            label: 'title',
            value: 'key',
          },
          request: (params: CommonRecord) =>
            basicGoodsCategorySpuQueryTree({
              ...params,
              goodsType: GoodsCombineType['普通'],
              searchInputTree: true,
            }),
        },
        formItemProps: {
          label: '商品分类',
          name: 'categoryIds',
        },
      },
      {
        key: 'spuNos',
        formItemProps: {
          label: '商品编码',
          name: 'spuNos',
        },
        renderFormItem: () => (
          <CodesInputSelectModal
            codeField="goodsNo"
            codeKey="goodsNo"
            distributionTypes={[
              GoodsSkuDistributionType.商品,
              GoodsSkuDistributionType.分销,
              GoodsSkuDistributionType.组合,
              GoodsSkuDistributionType.分销组合,
            ]}
            inputProps={{
              placeholder:
                '请选择或输入商品编码，多个商品编码以英文逗号（,）隔开',
            }}
          />
        ),
      },
      {
        key: 'skuNos',
        formItemProps: {
          label: '规格编码',
          name: 'skuNos',
        },
        renderFormItem: () => (
          <CodesInputSelectModal
            codeField="goodsSkuNo"
            codeKey="goodsSkuNo"
            distributionTypes={[
              GoodsSkuDistributionType.商品,
              GoodsSkuDistributionType.分销,
              GoodsSkuDistributionType.组合,
              GoodsSkuDistributionType.分销组合,
            ]}
            inputProps={{
              placeholder:
                '请选择或输入规格编码，多个规格编码以英文逗号(,)隔开',
            }}
          />
        ),
      },
      {
        key: 'productTags',
        formItemProps: {
          label: '商品标签',
          name: 'productTags',
        },
        renderFormItem: () => (
          <GoodsTagsInputSelectModal inputProps={{ placeholder: '请选择' }} />
        ),
      },
    ];
  };
  return {
    getInventoryBaseInfoConfigs,
    getInventoryValueRangeConfigs,
    getInventoryGoodsConfigs,
  };
};
