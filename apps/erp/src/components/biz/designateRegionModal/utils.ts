import type { RegionTreeOption } from '@slt/biz-ui';
import type { RegionItem } from '@slt/services';

/**
 * 数据处理成业务需要的格式
 */
export const formatRegionData = (data: RegionTreeOption[][]): RegionItem[] => {
  return data.map((item) => {
    const [province, city, district] = item;

    const regionItem: RegionItem = {
      province: province?.label,
      provinceId: province?.value,
    };

    if (city) {
      regionItem.city = city.label;
      regionItem.cityId = city.value;

      if (district) {
        regionItem.district = district.label;
        regionItem.districtId = district.value;
      }
    }

    return regionItem;
  });
};

/**
 * 处理存在禁用情况下，返回的全选不正确问题
 */
export const formatSelectedRegion = (
  data: RegionTreeOption[][],
): RegionTreeOption[][] => {
  const result: RegionTreeOption[][] = [];

  data.forEach((selectedItem) => {
    const [province, city, district] = selectedItem;

    if (district) {
      // 如果选择了区，则不存在下级，无需处理下级问题
      result.push([province, city, district]);
      return;
    }

    if (city) {
      // 如果选择了市，则判断下级中是否存在禁用
      const isExistDisabled = city.children?.some((item) => item.disabled);

      if (isExistDisabled) {
        city.children?.forEach((item) => {
          if (!item.disabled) {
            result.push([province, city, item]);
          }
        });
        return;
      }

      result.push([province, city]);
      return;
    }

    if (province) {
      const isExistDisabled = province.children?.some((item) => {
        if (item.disabled) {
          return true;
        }

        return item.children?.some((item) => item.disabled);
      });

      if (isExistDisabled) {
        province.children?.forEach((city) => {
          if (!city.disabled) {
            // 市没有禁用，则需要判断市下的去是否禁用
            const isExistCityDisabled = city.children?.some(
              (item) => item.disabled,
            );

            if (isExistCityDisabled) {
              // 市下的区存在禁用，则需要将非禁用的区返回
              city.children?.forEach((district) => {
                if (!district.disabled) {
                  result.push([province, city, district]);
                }
              });
              return;
            } else {
              result.push([province, city]);
            }
          }
        });

        return;
      }

      result.push([province]);
      return;
    }
  });

  return result;
};

/**
 * 通过禁用的list 格式化树数据
 */
export const formatTreeDataByDisabledValue = (
  data: RegionTreeOption[],
  disabledValue: string[],
) => {
  const disableChildren = (items: RegionTreeOption[]): RegionTreeOption[] => {
    return items.map((item) => {
      const newItem = { ...item };

      if (disabledValue.includes(item.value)) {
        newItem.disabled = true;
      } else if (item.children) {
        newItem.children = disableChildren(item.children);

        const isAllDisabled = newItem.children?.every((item) => item.disabled);

        if (isAllDisabled) {
          newItem.disabled = true;
          newItem.children = [...item.children];
        }
      }

      return newItem;
    });
  };

  return disableChildren(data);
};
