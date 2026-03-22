import { Space, Tag } from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { DateTypeEnum } from './data';

const useStyle = createStyles(({ token }) => {
  return {
    noSelectTag: {
      color: `#000000 !important`,
      border: '1px solid #D9D9D9 !important',
    },
    tagRadius: {
      borderRadius: token.borderRadiusSM,
    },
    selectTag: {
      color: '#007AFF !important',
      border: '1px solid #91CAFF !important',
    },
  };
});

export const TabDateTag = (props: {
  dateRange: DateTypeEnum;
  setDateRange: (val: number) => void;
}) => {
  const { dateRange, setDateRange } = props;

  const handleTagClick = (range: number) => {
    setDateRange(range);
  };

  const { styles } = useStyle();
  return (
    <Space>
      <Tag
        className={`cursor-pointer ${styles.tagRadius} ${dateRange === DateTypeEnum.昨日 ? styles.selectTag : styles.noSelectTag}`}
        color={dateRange === DateTypeEnum.昨日 ? '#E6F4FF' : '#FAFAFA'}
        onClick={() => handleTagClick(DateTypeEnum.昨日)}
      >
        昨日
      </Tag>
      <Tag
        className={`cursor-pointer ${styles.tagRadius} ${dateRange === DateTypeEnum.近7日 ? styles.selectTag : styles.noSelectTag}`}
        color={dateRange === DateTypeEnum.近7日 ? '#E6F4FF' : '#FAFAFA'}
        onClick={() => handleTagClick(DateTypeEnum.近7日)}
      >
        近7日
      </Tag>
      <Tag
        className={`cursor-pointer ${styles.tagRadius} ${dateRange === DateTypeEnum.近一月 ? styles.selectTag : styles.noSelectTag}`}
        color={dateRange === DateTypeEnum.近一月 ? '#E6F4FF' : '#FAFAFA'}
        onClick={() => handleTagClick(DateTypeEnum.近一月)}
      >
        近一月
      </Tag>
    </Space>
  );
};
