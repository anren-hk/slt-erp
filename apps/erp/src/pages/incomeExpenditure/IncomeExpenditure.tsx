import { Flex, Tabs, type TabsProps } from '@slt/base-ui';
import { useMemo } from 'react';
import { DetailsTable } from './DetailsTable';
import { createStyles } from 'antd-style';
import { FundJourType, TabsType } from './columns';

const useStyles = createStyles(({ css, token }) => {
  return {
    tabs_wrap: css`
      width: 100%;
      height: 100%;

      .ant-tabs {
        height: 100%;

        .ant-tabs-nav {
          margin: 0;
          padding: 0 12px;
          background-color: ${token.colorWhite};
        }

        .ant-tabs-content-holder {
          flex: 1;

          .ant-tabs-content,
          .ant-tabs-tabpane-active {
            height: 100%;
          }
        }
      }
    `,
  };
});

/** 收支明细 */
const IncomeExpenditure = () => {
  const { styles } = useStyles();

  const tabsItems: TabsProps['items'] = useMemo(
    () => [
      {
        key: TabsType.All,
        label: '全部',
        children: <DetailsTable />,
      },
      {
        key: TabsType.Income,
        label: '收入',
        children: <DetailsTable jourType={FundJourType.入账} />,
      },
      {
        key: TabsType.Expenditure,
        label: '支出',
        children: <DetailsTable jourType={FundJourType.出帐} />,
      },
    ],
    [],
  );

  return (
    <Flex vertical className={styles.tabs_wrap}>
      <Tabs items={tabsItems} />
    </Flex>
  );
};

export default IncomeExpenditure;
