import { useEffect, useState } from 'react';
import { useTabSearchParams } from '@/store/system';

import { Alert, Flex, Typography, Tabs } from '@slt/base-ui';

import { useQuery } from '@slt/net-query';
import { hubDockingERPPage } from '@slt/services';

import { MainContent } from './components/MainContent';

const CaptureProductConfiguration = () => {
  const searchParams = useTabSearchParams();

  const tabKey = searchParams.get('tabKey');

  const [erpActiveKey, setErpActiveKey] = useState('');

  const { data: erpData } = useQuery(hubDockingERPPage());

  useEffect(() => {
    if (tabKey) {
      setErpActiveKey(tabKey);
    }
  }, [tabKey]);

  return (
    <Flex vertical className="h-full w-full p-[8px]">
      <Flex vertical className="overflow-y-autow-full">
        <Alert
          message={
            <Typography.Text>
              说明：配置内容保存后，执行手工抓取或自动抓取时，都将按照此配置内容执行；如果商品已经抓取过，则会更新对应的商品数据。
            </Typography.Text>
          }
          className="mb-[8px]"
          type="warning"
        />
        <Flex vertical className="w-full bg-white px-[12px]">
          <Tabs
            className="tabs-full-height"
            items={
              erpData?.list?.map((item: { id: string; erpName: string }) => ({
                key: item.id,
                label: item.erpName,
                children: (
                  <>
                    <MainContent id={item.id} erpName={item.erpName} />
                  </>
                ),
              })) || []
            }
            size="large"
            activeKey={erpActiveKey}
            onChange={(key) => setErpActiveKey(key)}
          />
        </Flex>
      </Flex>
    </Flex>
  );
};

export default CaptureProductConfiguration;
