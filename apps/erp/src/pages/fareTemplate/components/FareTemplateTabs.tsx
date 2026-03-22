import type { TabsProps } from '@slt/base-ui';
import { Flex, Tabs, Tag } from '@slt/base-ui';
import { TemplateTypeEnum } from '../utils';
import { FareTemplateTable } from './FareTemplateTable';
import { useEffect, useState } from 'react';
import { useTabSearch } from '@/store/system';

export const FareTemplateTabs = () => {
  const [selectedType, setSelectedType] = useState(TemplateTypeEnum.Platform);

  const { tabSearch, clear } = useTabSearch();

  useEffect(() => {
    if (tabSearch?.type) {
      setSelectedType(tabSearch.type as TemplateTypeEnum);
      clear();
    }
  }, [tabSearch?.type, clear]);

  const items: TabsProps['items'] = [
    {
      label: (
        <Flex gap={8}>
          按平台资料设置运费模板<Tag color="green">低</Tag>
        </Flex>
      ),
      key: TemplateTypeEnum.Platform,
      children: <FareTemplateTable type={TemplateTypeEnum.Platform} />,
    },
    {
      label: (
        <Flex gap={8}>
          按分销商设置运费模板<Tag color="warning">中</Tag>
        </Flex>
      ),
      key: TemplateTypeEnum.Distributor,
      children: <FareTemplateTable type={TemplateTypeEnum.Distributor} />,
    },
    {
      label: (
        <Flex gap={8}>
          指定分销商及平台资料设置运费模板<Tag color="error">高</Tag>
        </Flex>
      ),
      key: TemplateTypeEnum.DistributorAndPlatform,
      children: (
        <FareTemplateTable type={TemplateTypeEnum.DistributorAndPlatform} />
      ),
    },
  ];

  return (
    <Tabs
      className="h-0 w-full flex-1"
      items={items}
      activeKey={selectedType}
      onChange={(key) => setSelectedType(key as TemplateTypeEnum)}
    />
  );
};
