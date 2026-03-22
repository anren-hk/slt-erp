import { useQuery } from '@slt/net-query';
import { useEffect, useState } from 'react';
import { AreaLevelType } from './enum';
import type { AreaData, AreaOptionDTO } from './types';

/** normalCodeLength：默认|正常地域code长度 */
const normalCodeLength = 6;
/** 默认展示的地域层级 3-省市区 */
const defaultLevel = 3;

/**
 * 获取指定数据层级, 处理地域数据code
 * @param areaArr 全部地域数据
 * @param level 数据层级(1-省, 2-省市, 3-省市区)
 * @param needZeroFill 地域code值是否需要补零, 默认true
 */
const handleFormatAreasData = (args: {
  areaArr: AreaData[];
  level: number;
  needZeroFill?: boolean;
  /** 区级地址添加 其他区县 */
  addOtherAddresses?: boolean;
}) => {
  const {
    areaArr,
    level,
    needZeroFill = true,
    addOtherAddresses = false,
  } = args;

  function formatChildren(arr: AreaData[], layers: number) {
    const options: AreaOptionDTO[] = [];
    arr.forEach((item) => {
      const { key = '', title = '', children = [] } = item;
      const areaOption: AreaOptionDTO = {
        label: title,
        value: title,
        code: needZeroFill ? key.padEnd(normalCodeLength, '0') : key,
      };

      if (children.length && layers < level) {
        areaOption.children = formatChildren(children, layers + 1);
      }

      options.push(areaOption);
    });

    if (addOtherAddresses && layers === AreaLevelType.ProvinceCityAndDistrict) {
      options.push({
        label: '其他区县',
        value: '其他区县',
        code: '-1',
      });
    }
    return options;
  }

  const areaOptions = formatChildren(areaArr, 1);
  return areaOptions;
};

export const useAreasInfo = (args?: {
  level?: AreaLevelType;
  needZeroFill?: boolean;
  /** 区级地址添加 其他区县 */
  addOtherAddresses?: boolean;
}) => {
  const { addOtherAddresses, level, needZeroFill = true } = args || {};
  const { data: areas, isLoading } = useQuery<AreaData[]>(
    {
      url: '/tms/address/treeData',
    },
    {
      noExpiration: true,
    },
  );
  const [areaInfo, setAreaInfo] = useState<AreaOptionDTO[]>([]);

  useEffect(() => {
    if (areas) {
      // 接口返回的地域数据最外层为[全国] 需取出省市区数据
      const { children: provinceInfo = [] } = areas?.[0] || {};
      const areaOptions = handleFormatAreasData({
        areaArr: provinceInfo,
        level: level || defaultLevel,
        needZeroFill,
        addOtherAddresses,
      });
      setAreaInfo(areaOptions);
    }
  }, [level, areas, needZeroFill, addOtherAddresses]);

  return areaInfo;
};
