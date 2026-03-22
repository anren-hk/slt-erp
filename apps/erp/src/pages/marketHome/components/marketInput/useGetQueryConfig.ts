import type { MarketQueryListData } from '@/components/biz';
import {
  useDataCompletePlatformList,
  useSalePlatformList,
} from '@/hooks/data/usePlatformList';
import { useTagList } from '@/hooks/data/useTagList';

export const useGetQueryConfig = () => {
  const tagList = useTagList();

  const { data: dataCompletePlatformList } = useDataCompletePlatformList();
  const { data: salePlatformList } = useSalePlatformList();

  const formatSalePlatformList = salePlatformList.map((r) => ({
    label: r.name,
    value: r.code,
  }));

  const formatDataCompletePlatformList = dataCompletePlatformList.map((r) => ({
    label: r.name,
    value: r.code,
  }));

  const marketQueryList: Array<MarketQueryListData> = [
    {
      type: 'default',
      label: '好货推荐',
      name: 'tagIdList',
      mode: 'single',
      items: (tagList ?? []).map((tag) => ({
        label: tag.key,
        value: tag.value,
      })),
    },
    {
      type: 'default',
      label: '资料完善',
      mode: 'single',
      name: 'platformDataComplete',
      items: formatDataCompletePlatformList,
    },
    {
      type: 'popover',
      label: '售卖平台',
      items: [
        {
          label: '可售平台',
          name: 'platformSaleType',
          options: formatSalePlatformList,
        },
        {
          label: '禁售平台',
          name: 'platformProhibitType',
          options: formatSalePlatformList,
        },
      ],
    },
    {
      type: 'default',
      label: '分销控价',
      mode: 'single',
      name: 'bePriceControlled',
      items: [
        {
          label: '有控价',
          value: '1',
        },
        {
          label: '无控价',
          value: '0',
        },
      ],
    },
  ];

  return { marketQueryList };
};
