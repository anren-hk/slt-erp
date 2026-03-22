import { Flex } from '@slt/base-ui';
import { RecommendCategory } from './RecommendCategory';
import {
  PlatformGoodsCategories,
  type PlatformGoodsCategoriesProps,
} from './PlatformGoodsCategories';

interface Props extends PlatformGoodsCategoriesProps {
  recommendLoading?: boolean;
  recommendData?: Array<{ value: string; label: string }>[];
  onApplySuccess?: (
    categoryList: Array<{ value: string; label: string }>,
  ) => void;
}

/**
 * 商品类目选择器，带推荐类目
 */
export const CategoriesWithRecommend = (props: Props) => {
  const { recommendLoading, recommendData, onApplySuccess, ...restProps } =
    props;

  return (
    <Flex vertical gap={8}>
      <PlatformGoodsCategories {...restProps} />
      {!props.value && recommendData?.length ? (
        <RecommendCategory
          loading={recommendLoading}
          data={recommendData}
          onApplySuccess={onApplySuccess}
        />
      ) : null}
    </Flex>
  );
};
