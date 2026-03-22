import { ApiCascader, type ApiCascaderProps } from '@slt/base-ui';
import { bossGoodsCategoryQueryTree, OfficialGoodsType } from '@slt/services';

type GoodsCategoryCascaderProps = {
  /**
   * 是否仅查询已启用的类目
   */
  onlyEnable?: boolean;
} & Omit<ApiCascaderProps, 'request'>;

/**
 * 统一的商品类目选择级联组件
 * 固定了接口调用，用时需注意
 */
export const GoodsCategoryCascader = (props: GoodsCategoryCascaderProps) => {
  const { onlyEnable, labelInValue, ...restProps } = props;

  return (
    <ApiCascader
      request={bossGoodsCategoryQueryTree({
        goodsTypeId: OfficialGoodsType.图书,
        searchInputTree: true,
        tenantType: 1,
        onlyEnable: props.onlyEnable,
      })}
      allowClear
      placeholder="请选择"
      fieldNames={{ label: 'title', value: 'key' }}
      labelInValue={labelInValue ?? true}
      {...restProps}
    />
  );
};
