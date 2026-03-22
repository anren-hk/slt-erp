import { useCallback, useMemo, useState } from 'react';
import type { DefaultOptionType } from '@slt/base-ui';
import { Form, msgSuccess } from '@slt/base-ui';
import { parseJSON } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import type {
  AutoDeliverConfig,
  DeliverAddress,
  ShopDetailItem,
} from '@slt/services';
import {
  basicAddOrEditShop,
  basicQueryShopDetail,
  basicQueryAuthorizeUrl,
} from '@slt/services';
import {
  BasicShopType,
  OfflineShop,
  ShopAuthStatus,
  ShopAuthType,
  ShopType,
  Step,
} from './constants';
import type {
  AddShopModalProps,
  FormValues,
  SelectedPlatformTypeDetail,
} from './types';
import { PlatformTypeEnum } from '@slt/utils';
export const useAddShopModal = (props: AddShopModalProps) => {
  const { id, basicShopType, shopTypeList, onReload, ...rest } = props;
  const [step, setStep] = useState(Step.ShopAuthorization);
  const [visible, setVisible] = useState(false);
  const [selectedPlatformType, setSelectedPlatformType] =
    useState<Partial<SelectedPlatformTypeDetail>>();
  const [shopDetail, setShopDetail] = useState<ShopDetailItem>();
  const { mutate: queryAuthorizeUrl } = useMutation(basicQueryAuthorizeUrl);
  const { mutate: addOrEditShop } = useMutation(basicAddOrEditShop);
  const { mutate: queryShopDetail } = useMutation(basicQueryShopDetail);

  const [form] = Form.useForm<FormValues>();
  /**自动预发货 */
  const autoDeliver = Form.useWatch('autoDeliver', form);
  /**自动预发货节点 */
  const deliverPoint = Form.useWatch('deliverPoint', form);
  /***自动下载供货商订单 */
  const supplyOrderDownloadStatus = Form.useWatch(
    'supplyOrderDownloadStatus',
    form,
  );
  /***先货后款 */
  const deliveryBeforePayStatus = Form.useWatch(
    'deliveryBeforePayStatus',
    form,
  );

  const onPlatformTypeChange = (value: number | string) => {
    const selectedItem = shopTypeList?.find(
      (item) => Number(item.mappingPlatformTypeValue) === Number(value),
    );
    setSelectedPlatformType(selectedItem);
  };

  const showModal = () => {
    setVisible(true);
    if (id) {
      setStep(Step.ShopFormInfo);
      void getShopDetail(id);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setStep(Step.ShopAuthorization);
    setVisible(false);
    setSelectedPlatformType(undefined);
    setShopDetail(undefined);
  };

  const getShopDetail = async (id: string) => {
    const res = await queryShopDetail(id);
    if (res.success) {
      const {
        enable = 1,
        autoDeliver,
        itemDownloadStatus,
        orderDownloadStatus,
        afterSaleOrderDownloadStatus,
        autoDeliverConfig,
        deliverAddress,
        warehouseId,
        warehouseName,
        expressId,
        expressName,
        platformType,
        ...rest
      } = res.data as ShopDetailItem;
      const { deliverPoint, afterPaidTime, beforeDeadlineTime } =
        parseJSON<AutoDeliverConfig>(autoDeliverConfig, 'object') || {};
      const {
        deliverName,
        deliverMobile,
        deliverDetailAddress,
        deliverProvince,
        deliverProvinceCode,
        deliverCity,
        deliverCityCode,
        deliverDistrict,
        deliverDistrictCode,
        deliverStreet,
        deliverStreetCode,
      } = parseJSON<DeliverAddress>(deliverAddress, 'object') || {};

      const address = [
        {
          label: deliverProvince,
          value: deliverProvinceCode,
        },
        {
          label: deliverCity,
          value: deliverCityCode,
        },
        {
          label: deliverDistrict,
          value: deliverDistrictCode,
        },
        {
          label: deliverStreet,
          value: deliverStreetCode,
        },
      ]?.filter((item) => item.label && item.value);

      const values = {
        ...rest,
        enable: Boolean(enable),
        autoDeliver: Boolean(autoDeliver),
        itemDownloadStatus: Boolean(itemDownloadStatus),
        orderDownloadStatus: Boolean(orderDownloadStatus),
        afterSaleOrderDownloadStatus: Boolean(afterSaleOrderDownloadStatus),
        deliverName,
        deliverMobile,
        deliverDetailAddress,
        deliverPoint,
        afterPaidTime,
        beforeDeadlineTime,
        address,
        expressInfo: {
          label: expressName,
          value: expressId,
        },
        warehouseInfo: {
          label: warehouseName,
          value: warehouseId,
        },
      };
      form.setFieldsValue(values);
      setShopDetail(res.data);
      setSelectedPlatformType({ mappingPlatformTypeValue: platformType });
    }
  };

  const getAuthorizeUrl = async (id: string) => {
    if (id) {
      const { data } = await queryAuthorizeUrl(id);
      if (data) {
        window.open(data, '_blank');
      }
    }
  };

  const onSave = () => {
    void form.validateFields().then(async (values) => {
      const {
        // extShopName,
        // extShopId,
        deliverName,
        deliverMobile,
        address,
        deliverDetailAddress,
        deliverPoint,
        afterPaidTime,
        beforeDeadlineTime,
        enable = true,
        autoDeliver = false,
        stockSyncStatus = false,
        itemDownloadStatus = false,
        orderDownloadStatus = false,
        afterSaleOrderDownloadStatus = false,
        supplyItemDownloadStatus = false,
        supplyAfterSaleOrderDownloadStatus = false,
        deliveryBeforePayStatus = false,
        supplyOrderDownloadStatus = false,
        vendorProxyOrderDownloadStatus = false,
        warehouseInfo,
        expressInfo,
        ...rest
      } = values;

      const { mappingPlatformTypeCode, mappingPlatformTypeValue, authType } =
        selectedPlatformType || {};

      /**平台类型 */
      let platformType = selectedPlatformType?.mappingPlatformTypeValue;
      /**平台logo */
      let platformLogoUrl = selectedPlatformType?.platformLogoUrl;
      /**店铺类型 */
      let shopType = undefined;

      if (id) {
        platformType = shopDetail?.platformType;
        platformLogoUrl = shopDetail?.platformLogoUrl;
        shopType = shopDetail?.shopType;
      } else if (basicShopType === BasicShopType.SimpleShop) {
        /**线上店铺 */
        shopType = ShopType.OnlineShop;
        /**线下店铺-根据选择的店铺类型判断*/
        if (
          mappingPlatformTypeCode === OfflineShop?.code &&
          mappingPlatformTypeValue === OfflineShop?.value
        ) {
          shopType = ShopType.OfflineShop;
        }
      } else if (basicShopType === BasicShopType.ExpressShop) {
        /**面单店铺 */
        shopType = ShopType.ExpressShop;
      }

      /**授权状态
       * 新增时并且平台的授权类型为无需授权需传参2
       */
      const extStatus =
        !id && ShopAuthType.NotRequireAuth === authType
          ? ShopAuthStatus.NoNeedAuthorized
          : undefined;
      let extraParams = {};
      if (platformType === PlatformTypeEnum.快团团) {
        extraParams = {
          supplyOrderDownloadStatus: Number(supplyOrderDownloadStatus),
          supplyItemDownloadStatus: Number(supplyItemDownloadStatus),
          supplyAfterSaleOrderDownloadStatus: Number(
            supplyAfterSaleOrderDownloadStatus,
          ),
          deliveryBeforePayStatus: Number(deliveryBeforePayStatus),
        };
      }

      if (platformType === PlatformTypeEnum.抖音) {
        extraParams = {
          vendorProxyOrderDownloadStatus: Number(
            vendorProxyOrderDownloadStatus,
          ),
        };
      }

      const params = {
        id: id ? id : undefined,
        enable: Number(enable),
        autoDeliver: Number(autoDeliver),
        stockSyncStatus: Number(stockSyncStatus),
        itemDownloadStatus: Number(itemDownloadStatus),
        orderDownloadStatus: Number(orderDownloadStatus),
        afterSaleOrderDownloadStatus: Number(afterSaleOrderDownloadStatus),
        ...extraParams,
        autoDeliverConfig: {
          deliverPoint,
          afterPaidTime,
          beforeDeadlineTime,
        },
        deliverAddress: {
          deliverName,
          deliverMobile,
          deliverDetailAddress,
          ...formatAddress(address),
        },
        platformType,
        shopType,
        platformLogoUrl,
        extStatus,
        warehouseId: warehouseInfo?.value,
        expressId: expressInfo?.value,
        ...rest,
      };

      const res = await addOrEditShop(params);
      if (res.success && res.data) {
        if (shopType !== ShopType.OfflineShop && !id) {
          await getAuthorizeUrl(res.data as string);
        }

        msgSuccess(`${id ? '编辑' : '新增'}成功`);
        handleCancel();
        onReload();
      }
    });
  };

  const formatAddress = useCallback((list: DefaultOptionType[]) => {
    const [province, city, district, street] = list || [];

    return {
      deliverProvince: province?.label,
      deliverProvinceCode: province?.value,
      deliverCity: city?.label,
      deliverCityCode: city?.value,
      deliverDistrict: district?.label,
      deliverDistrictCode: district?.value,
      deliverStreet: street?.label,
      deliverStreetCode: street?.value,
    };
  }, []);

  const handleOk = () => {
    if (step === Step.ShopAuthorization) {
      setStep(Step.ShopFormInfo);
    } else {
      onSave();
    }
  };

  /**上一步 */
  const handleReturn = () => {
    setStep(Step.ShopAuthorization);
    form.resetFields();
  };

  /**订购服务 */
  const handleOrderServices = () => {
    if (selectedPlatformType?.serviceOrderingUrl) {
      window.open(selectedPlatformType?.serviceOrderingUrl, '_blank');
    }
  };

  const shopTitleInfo = useMemo(() => {
    return {
      shopLogo: shopDetail?.platformLogoUrl,
      shopName: shopDetail?.shopName,
      authStatus: shopDetail?.extStatus,
      authStatusDesc: shopDetail?.extStatusDesc,
      authExpireTime: shopDetail?.authExpireTime,
    };
  }, [
    shopDetail?.authExpireTime,
    shopDetail?.extStatus,
    shopDetail?.extStatusDesc,
    shopDetail?.platformLogoUrl,
    shopDetail?.shopName,
  ]);

  /**服务订购授权 */
  const isOrderServicesAuth = useMemo(() => {
    return ShopAuthType.OrderServicesAuth === selectedPlatformType?.authType;
  }, [selectedPlatformType?.authType]);

  const title = useMemo(() => {
    return basicShopType === BasicShopType.ExpressShop ? '面单店铺' : '店铺';
  }, [basicShopType]);

  return {
    basicShopType,
    shopTypeList,
    selectedPlatformType,
    isOrderServicesAuth,
    shopTitleInfo,
    step,
    id,
    title,
    visible,
    form,
    autoDeliver,
    deliverPoint,
    supplyOrderDownloadStatus,
    deliveryBeforePayStatus,
    onPlatformTypeChange,
    showModal,
    handleOk,
    handleCancel,
    handleReturn,
    handleOrderServices,
    ...rest,
  };
};
