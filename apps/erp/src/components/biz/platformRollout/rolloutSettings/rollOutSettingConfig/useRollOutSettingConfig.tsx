import { PlatformTypeEnum } from '@slt/utils';

import {
  getServiceConfig,
  getBasicSettingsConfig,
  getShippingTemplateConfig,
} from '@/pages/storeSettingsDetail/components/PinDuoDuo';
import {
  getBasicSettingsConfig as getJingDongBasicSettingsConfig,
  getFareTemplateConfig as getJDFareTemplateConfig,
} from '@/pages/storeSettingsDetail/components/JingDong';
import {
  getBasicSettingsConfig as getWxBasicSettingsConfig,
  getAfterSaleAndShippingConfig as getWxAfterSaleAndShippingConfig,
} from '@/pages/storeSettingsDetail/components/WeixinXiaoDian';
import {
  getServiceFulfillmentConfig as getXHSfServiceFulfillmentConfig,
  getLogisticsAndFareTemplateConfig as getXHSLogisticsAndFareTemplateConfig,
} from '@/pages/storeSettingsDetail/components/XiaoHongShu';
import { getYouZanModalFormConfig } from '@/pages/storeSettingsDetail/components/Youzan';
import { getKuaiShouModalFormConfig } from '@/pages/storeSettingsDetail/components/KuaiShou';
import { useMemo } from 'react';
import { usePlatformRolloutModalContext } from '../../contexts';
import { Form } from '@slt/base-ui';
import { getTmallModalFormConfig } from '@/pages/storeSettingsDetail/components/tmall';
import type { UpdateRolloutRecordedList } from '../../types';
import type { BasicPlatformRolloutSupportTypesVO } from '@slt/services';

export const useRollOutSettingConfig = (
  platformInfo: BasicPlatformRolloutSupportTypesVO[],
  shops: UpdateRolloutRecordedList[],
) => {
  const { selectedPlatform, selectedShops, isUpdateRollout } =
    usePlatformRolloutModalContext();
  const form = Form.useFormInstance();

  const selectedPlatformMap = useMemo(() => {
    if (isUpdateRollout) {
      return platformInfo;
    } else {
      return selectedPlatform;
    }
  }, [isUpdateRollout, platformInfo, selectedPlatform]);

  const selectedShopsMap = useMemo(() => {
    if (isUpdateRollout) {
      return shops;
    } else {
      return selectedShops;
    }
  }, [isUpdateRollout, selectedShops, shops]);

  const productStatus = Form.useWatch('productStatus', form);

  const formConfig = useMemo(() => {
    switch (String(selectedPlatformMap?.key)) {
      case String(PlatformTypeEnum['拼多多']): {
        return [
          ...getBasicSettingsConfig('modal'),
          ...getServiceConfig('modal'),
          ...getShippingTemplateConfig(
            { list: selectedShopsMap },
            () => null,
            'modal',
          ),
        ];
      }
      case String(PlatformTypeEnum['京东']): {
        return [
          ...getJingDongBasicSettingsConfig('modal', productStatus),
          ...getJDFareTemplateConfig(
            { list: selectedShopsMap },
            () => null,
            'modal',
          ),
        ];
      }
      case String(PlatformTypeEnum['视频号小店']): {
        return [
          ...getWxBasicSettingsConfig('modal'),
          ...getWxAfterSaleAndShippingConfig(
            { list: selectedShopsMap },
            () => null,
            'modal',
          ),
        ];
      }
      case String(PlatformTypeEnum['小红书']): {
        return [
          ...getXHSfServiceFulfillmentConfig('modal'),
          ...getXHSLogisticsAndFareTemplateConfig(
            { list: selectedShopsMap },
            () => null,
            'modal',
          ),
        ];
      }
      case String(PlatformTypeEnum['有赞']): {
        return [
          ...getYouZanModalFormConfig(
            { list: selectedShopsMap },
            () => null,
            'modal',
          ),
        ];
      }
      case String(PlatformTypeEnum['快手']): {
        return [
          ...getKuaiShouModalFormConfig(
            { list: selectedShopsMap },
            () => null,
            'modal',
          ),
        ];
      }
      case String(PlatformTypeEnum['天猫']): {
        return [
          ...getTmallModalFormConfig(
            { list: selectedShopsMap },
            () => null,
            'modal',
          ),
        ];
      }
    }
  }, [productStatus, selectedPlatformMap, selectedShopsMap]);
  return { formConfig };
};
