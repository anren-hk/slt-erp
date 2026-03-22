import { Condition, Flex, Tag, Typography } from '@slt/base-ui';
import { useUserInfo } from '@/store/system';

interface RecentlyUsedCategoryProps {
  platformType: string | number;

  onCategorySelect: (
    category: {
      categoryName: string;
      categoryId: string;
    }[],
  ) => void;
  categories: Record<string, { categoryName: string; categoryId: string }[][]>;
  setCategories?: (
    categories: Record<
      string,
      { categoryName: string; categoryId: string }[][]
    >,
  ) => void;
}

const RecentlyUsedCategory: React.FC<RecentlyUsedCategoryProps> = ({
  platformType,
  categories,
  setCategories,
  onCategorySelect,
}) => {
  const userInfo = useUserInfo();

  const handleCategoryClick = (
    category: {
      categoryName: string;
      categoryId: string;
    }[],
  ) => {
    onCategorySelect(category);
  };

  const renderCategoryGroup = (
    categoryGroup: { categoryName: string; categoryId: string }[],
  ) => {
    const newCategoryGroup = categoryGroup.slice(1);
    return newCategoryGroup.map((category, index) => (
      <span key={index}>
        {category.categoryName}
        {index < newCategoryGroup.length - 1 ? '>' : null}
      </span>
    ));
  };

  const handleClear = () => {
    setCategories?.({});
    localStorage.removeItem(`recentlyUsedCategories_${userInfo?.tenantId}`);
  };

  return (
    <div className="relative mb-[8px]">
      <Condition visible={categories?.[platformType]?.length > 0}>
        <Flex justify="space-between" className="mb-[4px]">
          <Typography.Text>最近使用</Typography.Text>
          <Typography.Link onClick={handleClear}>清空</Typography.Link>
        </Flex>
      </Condition>

      <Flex wrap>
        {categories?.[platformType]?.map((categoryGroup, index) => (
          <Tag
            key={index}
            onClick={() => handleCategoryClick(categoryGroup)}
            className="mt-[4px] cursor-pointer"
          >
            {renderCategoryGroup(categoryGroup)}
          </Tag>
        ))}
      </Flex>
    </div>
  );
};

export default RecentlyUsedCategory;
