import { Flex, Space, Typography } from '@slt/base-ui';
import type { CategoryQueryTreeDTO } from '@slt/services';
import { useStyles } from '../GoodsCategories.styles';

type Props = {
  data: CategoryQueryTreeDTO;
};

export const SingleCategoriesGroup = (props: Props) => {
  const { data } = props;

  const { styles } = useStyles();

  const handleCategoryClick = (categoryArr: CategoryQueryTreeDTO[]) => {
    window.open(
      `/marketSearch?categoryIdList=${categoryArr.map((c) => c.key)}`,
      '_blank',
    );
  };

  return (
    <Flex gap={8} vertical>
      <Flex gap={8} align="center">
        <div className={styles.divider} />
        <Typography.Text
          className={styles.categoryItem}
          style={{ fontWeight: 'bold', width: 300 }}
          onClick={() => handleCategoryClick([data])}
          ellipsis={{
            tooltip: {
              title: data.title,
            },
          }}
        >
          {data.title}
        </Typography.Text>
      </Flex>
      <Space split={<span> | </span>} wrap>
        {data?.children?.map((item, index) => (
          <Typography.Text
            className={styles.categoryItem}
            key={index}
            onClick={() => handleCategoryClick([data, item])}
            ellipsis={{
              tooltip: {
                title: item.title,
              },
            }}
          >
            {item.title}
          </Typography.Text>
        ))}
      </Space>
    </Flex>
  );
};
