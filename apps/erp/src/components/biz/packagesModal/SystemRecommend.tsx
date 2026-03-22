import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { Empty, Flex, Typography } from '@slt/base-ui';
// eslint-disable-next-line import/no-cycle
import { MaterialListCom } from '../materialPack/materialListCom';
import { useQuery } from '@slt/net-query';
import { resourceAssociateSystemMatchingList } from '@slt/services';
import { useEffect } from 'react';

interface Props {
  code?: string;
  onChangeTabToAll: () => void;
  onSelectCheckboxChange: (selectedData: any[]) => void;
}

export const SystemRecommend = (props: Props) => {
  const { code, onChangeTabToAll, onSelectCheckboxChange } = props;
  const { openTab } = useOpenTab();

  const { data: systemRecommendList, isLoading } = useQuery(
    resourceAssociateSystemMatchingList({
      searchKey: code || '',
      sortType: 1,
    }),
  );

  const handleAddPackage = () => {
    openTab(routerMap.materialPackAdmin.route);
  };

  useEffect(() => {
    if (!isLoading && !systemRecommendList?.length) {
      onChangeTabToAll();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, systemRecommendList?.length]);

  return systemRecommendList?.length ? (
    <MaterialListCom
      dirResCode="-1"
      isFirstShowFolderList
      rootBreadcrumbTitle={code || ''}
      selectionMode="folders"
      checkboxMode="single"
      showButtons={[]}
      visibleTooltipButtons={[]}
      onSelectCheckboxChange={onSelectCheckboxChange}
    />
  ) : (
    <Flex justify="center" className="w-full">
      <Empty
        description={
          <Flex vertical gap={8}>
            <Typography.Text type="secondary">
              暂未关联到素材包，建议用商品编码命名素材包，系统匹配更精准哦~
            </Typography.Text>
            <Typography.Link authId="6000" onClick={handleAddPackage}>
              去新建/修改素材包名称
            </Typography.Link>
          </Flex>
        }
      />
    </Flex>
  );
};
