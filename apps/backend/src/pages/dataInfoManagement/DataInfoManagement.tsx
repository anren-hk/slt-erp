import { Flex, Tabs } from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { Binding } from './binding/Binding';
import { Paper } from './paper/Paper';
import { Publisher } from './publisher/Publisher';

const DataInfoManagement = () => {
  const { styles } = useStyles();
  return (
    <Flex vertical className="h-full w-full">
      <Tabs
        className={styles.tabs}
        items={[
          {
            label: '出版社',
            key: 'publisher',
            children: <Publisher />,
          },
          {
            label: '用纸类型',
            key: 'paperType',
            children: <Paper />,
          },
          {
            label: '装帧',
            key: 'binding',
            children: <Binding />,
          },
        ]}
      />
    </Flex>
  );
};

const useStyles = createStyles(({ token, prefixCls, css }) => ({
  tabs: css`
    height: 100%;

    &.${prefixCls}-tabs {
      .${prefixCls}-tabs-nav {
        padding: 0 ${token.paddingSM}px;
        margin: 0;
        background: ${token.colorWhite};
      }

      .${prefixCls}-tabs-content {
        height: 100%;
        .${prefixCls}-tabs-tabpane {
          height: 100%;
        }
      }
    }
  `,
}));

export default DataInfoManagement;
