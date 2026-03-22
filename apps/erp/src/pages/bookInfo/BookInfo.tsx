import { Flex, Tabs } from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { MyBookInfo } from './MyBookInfo';
import { OfficialBookInfo } from './OfficialBookInfo';

const BookInfo = () => {
  const { styles, cx } = useStyles();

  return (
    <Flex className="h-full w-full overflow-hidden">
      <Tabs
        className={cx(styles.tabs)}
        items={[
          {
            key: 'myBookInfo',
            label: '我的标品',
            children: <MyBookInfo />,
          },
          {
            key: 'allBookInfo',
            label: '官方标品',
            children: <OfficialBookInfo />,
          },
        ]}
      />
    </Flex>
  );
};

const useStyles = createStyles(({ css, token, prefixCls }) => ({
  tabs: css`
    width: 100%;
    .${prefixCls}-tabs-nav {
      margin-bottom: 0;
      padding: 0 12px;
      background-color: ${token.colorWhite};
    }

    .${prefixCls}-tabs-content {
      height: 100%;
      overflow: hidden;
    }
    .${prefixCls}-tabs-tabpane {
      height: 100%;
      overflow: hidden;
    }
  `,
}));

export default BookInfo;
