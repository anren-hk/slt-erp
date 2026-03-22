import { Flex, FullSpin, Tabs, Typography } from '@slt/base-ui';
import { useEffect, useMemo, useState } from 'react';
import CustomerAuthDetailInfo from './components/CustomerAuthDetailInfo';
import { useTabSearch } from '@/store/system';
import { VerificationTypeEnum } from '@slt/utils';

function CustomerAuthDetail() {
  const { tabSearch } = useTabSearch();
  const [activeTab, setActiveTab] = useState('');

  useEffect(() => {
    if (tabSearch) {
      setActiveTab(tabSearch.authenticationType + '');
    }
  }, [tabSearch]);

  const TabsItem = useMemo(() => {
    if (!tabSearch) {
      return [];
    }
    return [
      {
        key: VerificationTypeEnum.企业实名 + '',
        label: '企业实名',
        children: (
          <CustomerAuthDetailInfo
            type={VerificationTypeEnum.企业实名}
            tenantId={tabSearch.tenantId}
          />
        ),
      },
      {
        key: VerificationTypeEnum.平台供货 + '',
        label: '平台供货',
        children: (
          <CustomerAuthDetailInfo
            type={VerificationTypeEnum.平台供货}
            tenantId={tabSearch.tenantId}
          />
        ),
      },
    ];
  }, [tabSearch]);

  return (
    <Flex className="h-full w-full bg-white px-sm" vertical>
      <FullSpin spinning={Boolean(!tabSearch)} />
      {tabSearch ? (
        <Flex vertical>
          <Flex vertical className="m-lg">
            <Typography.Title level={3}>
              {tabSearch.tenantName}
            </Typography.Title>
            <Flex>
              <Typography.Text type="secondary">
                商务经理：{tabSearch.businessManagerUserName}
              </Typography.Text>
              <Typography.Text type="secondary" className="ml-xl">
                联系人：{tabSearch.contacts}
              </Typography.Text>
            </Flex>
          </Flex>
          <Tabs
            className="h-full"
            activeKey={activeTab}
            items={TabsItem}
            destroyInactiveTabPane
            onChange={(key) => setActiveTab(key)}
          />
        </Flex>
      ) : null}
    </Flex>
  );
}

export default CustomerAuthDetail;
