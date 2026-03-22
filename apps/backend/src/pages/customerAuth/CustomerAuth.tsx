import { Flex, Tabs } from '@slt/base-ui';
import { useState } from 'react';
import CustomerAuthTable from './components/CustomerAuthTable';
import { AuthInfoTypeEnum } from './type';
import { createStyles } from 'antd-style';

const TabsItem = [
  {
    key: 'toBeProcessed',
    label: '待处理',
    children: <CustomerAuthTable type={AuthInfoTypeEnum.待处理} />,
  },
  {
    key: 'approved',
    label: '审核通过',
    children: <CustomerAuthTable type={AuthInfoTypeEnum.审核通过} />,
  },
];

function CustomerAuth() {
  const [activeTab, setActiveTab] = useState('toBeProcessed');
  const { styles, cx } = useStyles();

  return (
    <Flex className="h-full w-full" vertical>
      <Tabs
        className={cx(styles.customer_auth_tabs, 'tabs-full-height')}
        activeKey={activeTab}
        items={TabsItem}
        destroyInactiveTabPane
        onChange={(key) => setActiveTab(key)}
      />
    </Flex>
  );
}

export default CustomerAuth;

const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    customer_auth_tabs: css`
      height: 100%;

      .${prefixCls}-tabs-nav {
        margin-bottom: 0;
        padding: 0 ${token.paddingSM}px;
        background-color: ${token.colorWhite};
      }
    `,
  };
});
