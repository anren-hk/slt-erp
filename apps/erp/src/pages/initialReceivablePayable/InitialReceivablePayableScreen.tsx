import { Tabs, type TabsProps } from '@slt/base-ui';
import { OpeningPayReceiveCharacterType } from '@slt/services';
import { useMemo, useState } from 'react';
import { TabView } from './TabView';
import styles from './styles.module.less';
import { useUserInfo } from '@/store/system';
import { UserType } from '@slt/utils';

/**
 * @description 期初应收应付
 * @author anye
 * @date 2025-01-06
 */
const InitialReceivablePayableScreen = () => {
  const [charactarType, setCharactarType] =
    useState<OpeningPayReceiveCharacterType>(
      OpeningPayReceiveCharacterType['供应商期初应付'],
    );

  const userInfo = useUserInfo();

  const tabItems = useMemo((): TabsProps['items'] => {
    return [
      {
        label: '供应商期初应付',
        key: OpeningPayReceiveCharacterType['供应商期初应付'],
        children: <TabView charactarType={charactarType} />,
      },
      {
        label: '物流公司期初应付',
        key: OpeningPayReceiveCharacterType['物流公司期初应付'],
        children: <TabView charactarType={charactarType} />,
      },
      ...(userInfo?.tenantType === UserType.供应商
        ? [
            {
              label: '客户期初应收',
              key: OpeningPayReceiveCharacterType['客户期初应收'],
              children: <TabView charactarType={charactarType} />,
            },
          ]
        : []),
    ];
  }, [charactarType, userInfo?.tenantType]);

  return (
    <div className="h-full w-full">
      <Tabs
        className={styles.tabs}
        items={tabItems}
        activeKey={charactarType}
        onChange={(key) => {
          setCharactarType(key as OpeningPayReceiveCharacterType);
        }}
      />
    </div>
  );
};

export default InitialReceivablePayableScreen;
