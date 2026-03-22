import { parseJSON } from '@slt/base-utils';
import type { ConfigItem } from './types';
import type { WaybillNetSiteDTO } from '@slt/services';

/**传参格式化 */
export const handleFormatSendParams = (configList: ConfigItem[]) => {
  if (configList?.length) {
    const result = configList?.map((item) => {
      const { authorizationShop, netSite, warehouseList, shopList } = item;

      const {
        netSiteCode,
        netSiteName,
        addressMd5,
        platSender,
        netSiteInfo = '',
      } = parseJSON<any>(netSite?.value, 'object') || {};

      return {
        authorizationShopName: authorizationShop?.label,
        authorizationShopId: authorizationShop?.value,
        netSiteNo: netSiteCode,
        netSiteName,
        addressMd5,
        platSender,
        netSiteInfo,
        warehouseList: warehouseList?.map((item) => {
          return {
            warehouseName: item.label,
            warehouseId: item.value,
          };
        }),
        shopList: shopList?.map((item) => {
          return {
            shopName: item.label,
            shopId: item.value,
          };
        }),
      };
    });
    return result;
  }
};

/**编辑表单回显格式化 */
export const handleFormatEchoParams = (configList: WaybillNetSiteDTO[]) => {
  if (configList?.length) {
    const result = configList?.map((item) => {
      const {
        authorizationShopId,
        authorizationShopName,
        netSiteName,
        netSiteNo,
        addressMd5,
        platSender,
        netSiteInfo = '',
        warehouseList = [],
        shopList = [],
      } = item;

      const netSiteValue = JSON.stringify({
        netSiteCode: netSiteNo,
        netSiteName,
        addressMd5,
        platSender,
        netSiteInfo,
      });

      return {
        authorizationShop: {
          label: authorizationShopName,
          value: authorizationShopId,
        },
        // netSite: { title: netSiteName, value: netSiteValue, key: netSiteNo },
        netSite: { key: netSiteNo, value: netSiteValue },
        warehouseList:
          warehouseList?.length > 0
            ? warehouseList?.map((item) => {
                return {
                  label: item?.warehouseName,
                  value: item?.warehouseId,
                };
              })
            : undefined,
        shopList:
          shopList?.length > 0
            ? shopList?.map((item) => {
                return {
                  label: item?.shopName,
                  value: item?.shopId,
                };
              })
            : undefined,
      };
    });
    return result;
  }
};
