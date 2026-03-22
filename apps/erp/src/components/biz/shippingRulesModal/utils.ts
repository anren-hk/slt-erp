import { calculateMethodOptions } from '@/constants/fare';
import type {
  FareTemplateDetailDTO,
  FreeShipItem,
  RegionItem,
  RegionPriceItem,
} from '@slt/services';

const isFirstDigitZero = (str: string) => {
  return /^0/.test(str);
};

/** 运费方案 */
export enum TemplateScheme {
  /** 阶梯计价 */
  StepPrice = 1,
  /** 卖家包邮 */
  FreeShip = 2,
}

/**
 * 转换区域数据
 */
export const formatLimitRegion = (regionList: RegionItem[]) => {
  const result: { [key: string]: { [key: string]: string[] | true } } = {};

  regionList.forEach((item: RegionItem) => {
    if (!result[item.province]) {
      result[item.province] = {};
    }

    if (item.city) {
      let cityEntry = result[item.province][item.city];
      if (!cityEntry) {
        cityEntry = item.district ? [item.district] : true;
      } else if (item.district) {
        cityEntry = Array.isArray(cityEntry) ? cityEntry : [];
        cityEntry.push(item.district);
      }

      result[item.province][item.city] = cityEntry;
    }
  });

  return Object.entries(result)
    .map(([province, cities]) => {
      const cityStrings = Object.entries(cities).map(([city, districts]) => {
        if (Array.isArray(districts)) {
          return `${city}:${districts.join('，')}`;
        } else {
          return city;
        }
      });
      if (cityStrings.join('，')) {
        return `${province}(${cityStrings.join('，')})`;
      } else {
        return `${province}`;
      }
    })
    .join('，');
};

/** 转换区域运费规则数据 */
export const formatRegionPriceData = (regionPriceList: RegionPriceItem[]) => {
  const regionArr = regionPriceList?.reduce(
    (pre, cur) => {
      const regionList = cur.regionList || [];
      const province = formatLimitRegion(regionList ?? []);

      let priceList = '';
      if (cur.priceList?.length) {
        const { firstWeight, firstFare, renewWeight, renewFare } =
          cur.priceList[0];

        if (
          isFirstDigitZero(String(firstFare)) &&
          isFirstDigitZero(String(renewFare))
        ) {
          priceList = '包邮';
        } else {
          priceList = `首重 ${firstWeight}kg, ${firstFare}元; 续重 ${renewWeight}kg, ${renewFare}元`;
        }
      }

      pre.push({
        regionList: province === 'undefined' ? '非指定区域' : province,
        priceList,
      });

      return pre;
    },
    [] as { index?: number; regionList: string; priceList: string }[],
  );

  // 把非指定区域移到最后面
  const indicesToMove = [] as any[];
  regionArr.forEach((element: { regionList: string }, index: any) => {
    if (element.regionList === '非指定区域') {
      indicesToMove.push(index);
    }
  });

  regionArr.push(
    ...indicesToMove.map((index) => regionArr.splice(index, 1)[0]),
  );

  return regionArr.map((item, index) => {
    return { ...item, index: index + 1 };
  });
};

/** 转换包邮区域数据 */
export const formatFreeShipRegionData = (freeShipList: FreeShipItem[]) => {
  return freeShipList.map((item, index) => {
    const regionListString = formatLimitRegion(item.regionList);
    return {
      index: index + 1,
      regionListString: regionListString ?? '非指定区域',
      freeShipCondition:
        item.freeShipType === 1 // 包邮类型1为 满额包邮
          ? `满${item.freeShipCondition}元包邮`
          : item.freeShipCondition,
    };
  });
};

/** 回显运费规则详情数据 由接口数据转换而来 */
export type FareDetail = {
  regionPriceData?: {
    index: number;
    regionList: string;
    priceList: string;
  }[];
  limitRegionData?: string;
  freeShipRegionData?: {
    index: number;
    regionListString: string;
    freeShipCondition: string;
  }[];
  province?: string;
  city?: string;
  /** 计价方式 */
  calculateMethod?: string;
};

/** 转换运费规则详情数据 */
export const formatFareDetail = (fareTemplateData?: FareTemplateDetailDTO) => {
  if (fareTemplateData) {
    const newDetail: FareDetail = {
      province: fareTemplateData?.province ?? '',
      city: fareTemplateData?.city ?? '',
      calculateMethod:
        fareTemplateData.templateScheme === TemplateScheme.StepPrice
          ? (calculateMethodOptions[(fareTemplateData.calculateMethod ?? 0) - 1]
              ?.label ?? '')
          : '',
      regionPriceData: formatRegionPriceData(
        fareTemplateData?.regionPriceList ?? [],
      ),
      freeShipRegionData: formatFreeShipRegionData(
        fareTemplateData?.freeShipList ?? [],
      ),
      limitRegionData: formatLimitRegion(
        fareTemplateData?.limitRegionList ?? [],
      ),
    };
    return newDetail;
  }
  return undefined;
};
