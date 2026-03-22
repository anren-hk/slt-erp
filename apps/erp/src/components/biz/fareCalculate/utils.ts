import type { RegionItem } from '@slt/services';

export const formatRegionName = (value: RegionItem[]) => {
  const groupByProvince = value?.reduce(
    (acc, curr) => {
      const key = `${curr.province}`;

      if (!acc[key]) {
        acc[key] = {};
      }

      if (curr.city && !acc[key][curr.city]) {
        acc[key][curr.city] = [];
      }

      if (curr.district && curr.city) {
        acc[key][curr.city].push(curr.district);
      }

      return acc;
    },
    {} as Record<string, Record<string, string[]>>,
  );

  if (groupByProvince) {
    // 转换成目标格式
    return Object.entries(groupByProvince)
      .map(([province, cities]) => {
        const cityStr = Object.entries(cities)
          .map(
            ([city, districts]) =>
              `${city}${districts.length ? `：${districts.join('、')}` : ''}`,
          )
          .join('，');

        return `${province}${cityStr ? `(${cityStr})` : ''}`;
      })
      .join('、');
  }

  return '';
};
