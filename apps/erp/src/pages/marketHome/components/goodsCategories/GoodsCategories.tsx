import { Flex, Popover, Space, Spin, Typography } from '@slt/base-ui';
import type { CategoryItem } from '@slt/services';
import { useCategoryTreeData } from '../../hooks/useCategoryTreeData';
import { useStyles } from './GoodsCategories.styles';
import { AllCategories } from './components/AllCategories';

export const GoodsCategories = () => {
  const { styles, cx } = useStyles();
  const { data, isLoading } = useCategoryTreeData();

  const handleCategoryClick = (categoryArr: CategoryItem[]) => {
    window.open(
      `/marketSearch?categoryIdList=${categoryArr.map((c) => c.key)}`,
      '_blank',
    );
  };

  return (
    <Popover placement="rightTop" content={<AllCategories data={data} />}>
      <Spin wrapperClassName="h-full w-full" spinning={isLoading}>
        <Flex vertical gap={8} style={{ fontSize: 14 }}>
          {/* 仅展示前9个 */}
          {data?.slice(0, 9)?.map((category) => (
            <Typography.Text key={category.key} className="w-[248px]" ellipsis>
              <Space className={styles.categoryRow} split={<span> | </span>}>
                <Flex
                  gap={4}
                  align="center"
                  className={cx(styles.categoryItem, styles.categoryTitle)}
                  onClick={() => handleCategoryClick([category])}
                >
                  {category.title}
                </Flex>
                {category?.children?.slice(0, 2).map((child) => (
                  <Flex
                    onClick={() => handleCategoryClick([category, child])}
                    key={child.key}
                    className={styles.categoryItem}
                  >
                    {child.title}
                  </Flex>
                ))}
              </Space>
            </Typography.Text>
          ))}
        </Flex>
      </Spin>
    </Popover>
  );
};
