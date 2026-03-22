import { Tabs, type TabsProps } from '@slt/base-ui';
import { BasicTagType } from '@slt/services';
import { clsx } from 'clsx';
import { useMemo, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { CustomerTagMgmtContent } from './CustomerTagMgmtContent';
import { useStyles } from './styles';

/**
 * @description 客户标签管理
 * @author anye
 * @date 2024-12-04
 */
const CustomerTagMgmtScreen = () => {
  const [activeTab, setActiveTab] = useState<string>(BasicTagType['平台标签']);

  const { styles } = useStyles();

  const tabItems = useMemo((): TabsProps['items'] => {
    return [
      {
        label: '平台标签',
        key: BasicTagType['平台标签'],
        children: <CustomerTagMgmtContent tagType={BasicTagType['平台标签']} />,
      },
      {
        label: '客户标签',
        key: BasicTagType['租户标签'],
        children: <CustomerTagMgmtContent tagType={BasicTagType['租户标签']} />,
      },
    ];
  }, []);

  return (
    <div className={styles.customer_tag_mgmt_tabs}>
      <Tabs items={tabItems} activeKey={activeTab} onChange={setActiveTab} />
    </div>
  );
};

export default CustomerTagMgmtScreen;
