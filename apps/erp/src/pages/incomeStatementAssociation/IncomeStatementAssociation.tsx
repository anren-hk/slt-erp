import { Tabs } from '@slt/base-ui';
import { useEffect, useState } from 'react';

import { createStyles } from 'antd-style';

import { useTabSearch } from '@/store/system';
import { PlatformBillType } from '../platformOriginalBill/constants';
import { BillContent } from './components/BillContent';
import { categoryPlatformType } from './constants';

const leftTabItems = [
  {
    key: `${PlatformBillType.淘系账单}`,
    label: '淘系',
    children: (
      <BillContent
        platformType={PlatformBillType.淘系账单}
        categoryPlatformType={categoryPlatformType.淘系账单}
      />
    ),
  },
  {
    key: `${PlatformBillType.京东账单}`,
    label: '京东',
    children: (
      <BillContent
        platformType={PlatformBillType.京东账单}
        categoryPlatformType={categoryPlatformType.京东账单}
      />
    ),
  },
  {
    key: `${PlatformBillType.拼多多账单}`,
    label: '拼多多',
    children: (
      <BillContent
        platformType={PlatformBillType.拼多多账单}
        categoryPlatformType={categoryPlatformType.拼多多账单}
      />
    ),
  },
  {
    key: `${PlatformBillType.抖音账单}`,
    label: '抖音',
    children: (
      <BillContent
        platformType={PlatformBillType.抖音账单}
        categoryPlatformType={categoryPlatformType.抖音账单}
      />
    ),
  },
  {
    key: `${PlatformBillType.快手账单}`,
    label: '快手',
    children: (
      <BillContent
        platformType={PlatformBillType.快手账单}
        categoryPlatformType={categoryPlatformType.快手账单}
      />
    ),
  },
  {
    key: `${PlatformBillType.微信小店账单}`,
    label: '微信小店',
    children: (
      <BillContent
        platformType={PlatformBillType.微信小店账单}
        categoryPlatformType={categoryPlatformType.微信视频号账单}
      />
    ),
  },
  {
    key: `${PlatformBillType.其他平台账单}_youZan`,
    label: '有赞',
    children: (
      <BillContent
        platformType={PlatformBillType.其他平台账单}
        categoryPlatformType={categoryPlatformType.有赞}
      />
    ),
  },
  {
    key: `${PlatformBillType.其他平台账单}_xhs`,
    label: '小红书',
    children: (
      <BillContent
        platformType={PlatformBillType.其他平台账单}
        categoryPlatformType={categoryPlatformType.小红书}
      />
    ),
  },
  {
    key: `${PlatformBillType.其他平台账单}_ktt`,
    label: '快团团',
    children: (
      <BillContent
        platformType={PlatformBillType.其他平台账单}
        categoryPlatformType={categoryPlatformType.快团团}
      />
    ),
  },
  {
    key: `${PlatformBillType.其他平台账单}kfz`,
    label: '孔夫子',
    children: (
      <BillContent
        platformType={PlatformBillType.其他平台账单}
        categoryPlatformType={categoryPlatformType.孔夫子}
      />
    ),
  },
  {
    key: `${PlatformBillType.其他平台账单}_wd`,
    label: '微店',
    children: (
      <BillContent
        platformType={PlatformBillType.其他平台账单}
        categoryPlatformType={categoryPlatformType.微店}
      />
    ),
  },
  {
    key: `${PlatformBillType.其他平台账单}_baiduYx`,
    label: '百度优选',
    children: (
      <BillContent
        platformType={PlatformBillType.其他平台账单}
        categoryPlatformType={categoryPlatformType.百度优选}
      />
    ),
  },
];

const IncomeStatementAssociation = () => {
  const [leftActiveKey, setLeftActiveKey] = useState<string>();

  const { styles } = useStyles();

  const { tabSearch } = useTabSearch<{
    platformType?: any;
  }>();

  useEffect(() => {
    if (tabSearch?.platformType) {
      setLeftActiveKey(tabSearch.platformType as unknown as string);
    }
  }, [tabSearch]);

  return (
    <div className="flex h-full bg-white">
      <div className="w-full">
        <Tabs
          className={`tabs-full-height ${styles.tabs} pt-[12px]`}
          activeKey={leftActiveKey}
          onChange={setLeftActiveKey}
          items={leftTabItems}
          tabPosition="left"
        />
      </div>
    </div>
  );
};

const useStyles = createStyles(({ css }) => ({
  tabs: css`
    & > .ant-tabs-content-holder > .ant-tabs-content > .ant-tabs-tabpane {
      padding-left: 8px;
    }
  `,
}));

export default IncomeStatementAssociation;
