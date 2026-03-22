import { Flex, IconFont, Typography } from '@slt/base-ui';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useGoodsStoreInfoContext } from '../context/PageContext';
import { PageType } from '../utils/enum';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicDistributionImport,
  basicDistributionImportTemplateDownload,
  basicQueryShopList,
} from '@slt/services';
import { ImportButton, ImportBusinessType } from '@slt/biz-ui';
import { useRequest } from 'ahooks';
import { net } from '@slt/net';
import { ShopAuthStatus } from '@/components/biz';

export const AddStoreMethod = (props: {
  setAddOpen: (open: boolean) => void;
}) => {
  const { openTab } = useOpenTab();
  const { setPageType } = useGoodsStoreInfoContext();

  const { data: allShopList } = useQuery(
    basicQueryShopList({
      extStatus: ShopAuthStatus.Authorized,
      page: 1,
      pageSize: 999,
    }),
  );

  const { runAsync } = useRequest(
    () => net.fetch(basicDistributionImportTemplateDownload()),
    {
      manual: true,
    },
  );

  const { mutate: mutateImport } = useMutation(basicDistributionImport);

  const addMethods = [
    {
      icon: 'icon-add',
      title: '手工新增资料',
      desc: '可按商品编码快速同步资料',
      onClick: () => {
        openTab(routerMap.goodsStoreInfoAdd.route);
        props.setAddOpen(false);
      },
    },
    {
      icon: 'icon-goods',
      title: '从商品信息同步',
      desc: '可选择要同步的商品',
      onClick: () => {
        setPageType(PageType.GoodsInfoSync);
        props.setAddOpen(false);
      },
    },
    {
      icon: 'icon-zuhe',
      title: '从组合商品同步',
      desc: '可选择要同步的商品',
      onClick: () => {
        setPageType(PageType.CombinationGoodsSync);
        props.setAddOpen(false);
      },
    },
    {
      icon: 'icon-distribution',
      title: '从分销商品同步',
      desc: '同步的商品支持2级分销',
      onClick: () => {
        setPageType(PageType.DistributeGoodsSync);
        props.setAddOpen(false);
      },
    },
    {
      icon: 'icon-store',
      title: '从店铺商品同步',
      desc: (
        <>
          您有
          <Typography.Text className="text-blue-6">
            {allShopList?.list.length ?? 0}
          </Typography.Text>
          家店铺商品可同步
        </>
      ),
      onClick: () => {
        setPageType(PageType.StoreGoodsSync);
        props.setAddOpen(false);
      },
    },
  ];

  return (
    <Flex className="w-full">
      {addMethods.map((item) => (
        <Flex
          flex={1}
          gap={16}
          key={item.title}
          className="cursor-pointer"
          onClick={item.onClick}
        >
          <Flex>
            <IconFont type={item.icon} className="text-[24px]" />
          </Flex>
          <Flex vertical>
            <Typography.Text className="text-base">
              {item.title}
            </Typography.Text>
            <Typography.Text className="text-sm text-description">
              {item.desc}
            </Typography.Text>
          </Flex>
        </Flex>
      ))}
      <ImportButton
        title="导入新增平台资料"
        businessType={ImportBusinessType.平台铺货资料导入新增}
        customImportElement={(cb) => (
          <Flex flex={1} gap={16} className="cursor-pointer" onClick={cb}>
            <Flex>
              <IconFont type="icon-excel" className="text-[24px]" />
            </Flex>
            <Flex vertical>
              <Typography.Text className="text-base">
                EXCEL导入新增
              </Typography.Text>
              <Typography.Text className="text-sm text-description">
                支持表格直接导入
              </Typography.Text>
            </Flex>
          </Flex>
        )}
        importDesc={[
          {
            text: '导入时按商品编码匹配商品信息或分销商品管理，匹配到自动建立关联关系',
            isImportant: true,
          },
          {
            text: '导入时1~5级分销价，如果任一填写则均以模板填写内容导入；如果均未填写则根据新增页面的批量设置1~5分销价的公式自动计算；无公式则为空',
            isImportant: true,
          },
          {
            text: '导入时以模板填写内容为准，不以匹配到的关联商品为准',
          },
          {
            text: '导入成功后同步资料到商品信息时按商品编码+规格编码匹配，有就更新，没有就新增',
          },
        ]}
        getTemplateUrl={async () => {
          const { data } = await runAsync();
          return data || '';
        }}
        onOk={async (fileInfo, cb) => {
          const { success } = await mutateImport({
            fileUrl: fileInfo?.url || '',
            fileSize: fileInfo?.size || 0,
            fileType: 1,
            fileName: fileInfo?.name || '',
          });

          if (success) {
            cb?.();
            openTab(routerMap.importResult.route, {
              search: {
                businessType: ImportBusinessType.平台铺货资料导入新增,
              },
            });
          }
        }}
      />
    </Flex>
  );
};
