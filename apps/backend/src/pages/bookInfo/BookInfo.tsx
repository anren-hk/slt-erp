import { Flex, Tabs } from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { useState } from 'react';
import { BookInfoAuditTable } from './BookInfoAuditTable';

const BookInfo = () => {
  const { styles, cx } = useStyles();

  const [activeKey, setActiveKey] = useState<string>('pendingAudit');

  return (
    <Flex className="h-full w-full">
      <Tabs
        className={cx(styles.tabs)}
        accessKey={activeKey}
        onChange={setActiveKey}
        items={[
          {
            key: 'pendingAudit',
            label: '待审核',
            children: (
              <BookInfoAuditTable activeKey={activeKey} type="pendingAudit" />
            ),
          },
          {
            key: 'auditPassed',
            label: '审核通过',
            children: (
              <BookInfoAuditTable activeKey={activeKey} type="auditPassed" />
            ),
          },
          {
            key: 'auditFailed',
            label: '审核不通过',
            children: (
              <BookInfoAuditTable activeKey={activeKey} type="auditFailed" />
            ),
          },
          {
            key: 'all',
            label: '全部',
            children: <BookInfoAuditTable activeKey={activeKey} type="all" />,
          },
        ]}
      />
    </Flex>
  );
};

const useStyles = createStyles(({ css, token, prefixCls }) => ({
  tabs: css`
    width: 100%;
    height: 100%;

    &.ant-tabs {
      .ant-tabs-nav-list {
        padding-left: ${token.paddingMD}px;
      }
      .ant-tabs-nav {
        margin-bottom: 0;
        background-color: ${token.colorBgContainer};
      }
      .ant-tabs-content {
        height: 100%;

        .${prefixCls}-tabs-tabpane {
          height: 100%;
        }
      }
    }
  `,
}));

export default BookInfo;
