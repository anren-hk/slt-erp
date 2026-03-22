import { RepaymentBillTabsType } from './data';
import { Tabs } from '@slt/base-ui';
import { useEffect, useMemo, useState } from 'react';
import { RepaymentBillTable } from './RepaymentBillTable';
import { createStyles } from 'antd-style';
import { useTabSearch } from '@/store/system';

const useStyles = createStyles(({ css, token }) => {
  return {
    wrap: css`
      width: 100%;
      height: 100%;

      .ant-tabs {
        height: 100%;

        .ant-tabs-nav {
          margin: 0;
        }

        .ant-tabs-content,
        .ant-tabs-tabpane-active {
          height: 100%;
        }
      }
    `,
  };
});

/** 易投流-还款账单 */
export const RepaymentBillList = () => {
  const { styles } = useStyles();
  const { tabSearch = {} } = useTabSearch<{ tabKey?: string }>();
  const { tabKey: searchTabKey } = tabSearch;

  const [activeKey, setActiveKey] = useState(
    `${RepaymentBillTabsType.全部待还}`,
  );

  const items = useMemo(
    () => [
      {
        label: '全部待还账单',
        key: `${RepaymentBillTabsType.全部待还}`,
        children: (
          <RepaymentBillTable
            tableId="1763200349894"
            type={RepaymentBillTabsType.全部待还}
          />
        ),
      },
      {
        label: '近7日待还账单',
        key: `${RepaymentBillTabsType.近7日待还}`,
        children: (
          <RepaymentBillTable
            tableId="1763200356322"
            type={RepaymentBillTabsType.近7日待还}
          />
        ),
      },
      {
        label: '逾期账单',
        key: `${RepaymentBillTabsType.逾期}`,
        children: (
          <RepaymentBillTable
            tableId="1763200363218"
            type={RepaymentBillTabsType.逾期}
          />
        ),
      },
      {
        label: '全部账单',
        key: `${RepaymentBillTabsType.全部}`,
        children: (
          <RepaymentBillTable
            tableId="1763200369594"
            type={RepaymentBillTabsType.全部}
          />
        ),
      },
    ],
    [],
  );

  useEffect(() => {
    if (searchTabKey) {
      setActiveKey(searchTabKey);
    }
  }, [searchTabKey]);

  return (
    <div className={styles.wrap}>
      <Tabs
        items={items}
        activeKey={activeKey}
        onChange={(key) => setActiveKey(key)}
      />
    </div>
  );
};
