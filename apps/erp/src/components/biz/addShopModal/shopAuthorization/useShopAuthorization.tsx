import { useMemo } from 'react';
import { ShopAuthType, AuthDescription, DockingType } from '../constants';
import type { ShopAuthorizationProps } from '../types';

export const useShopAuthorization = (props: ShopAuthorizationProps) => {
  const {
    selectedPlatformType,
    shopTypeList,
    basicShopType,
    onPlatformTypeChange,
    ...rest
  } = props;

  const { mappingPlatformTypeValue, authType } = selectedPlatformType || {};

  /**服务订购授权 */
  const isOrderServicesAuth = useMemo(() => {
    return ShopAuthType.OrderServicesAuth === authType;
  }, [authType]);

  /**说明 */
  const authDesc = useMemo(() => {
    return AuthDescription[authType as ShopAuthType];
  }, [authType]);

  /**展示对应且已启用的平台*/
  const enableShopTypeList = useMemo(() => {
    return shopTypeList?.filter(
      (item) =>
        item.enable === 1 &&
        [basicShopType, DockingType.ShopSheet].includes(item.dockingType),
    );
  }, [basicShopType, shopTypeList]);

  return {
    selectedPlatformType,
    enableShopTypeList,
    value: mappingPlatformTypeValue,
    authDesc,
    isOrderServicesAuth,
    onPlatformTypeChange,
    ...rest,
  };
};
