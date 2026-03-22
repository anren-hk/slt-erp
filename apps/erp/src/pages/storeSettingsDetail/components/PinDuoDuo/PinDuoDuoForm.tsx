import { Button, ConfigForm, Flex, Form, msgSuccess, Spin } from '@slt/base-ui';
import { FormGroupWrap, ShopAuthStatus } from '@/components/biz';
import { PlatformTypeEnum } from '@slt/utils';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicQueryShopList,
  basicPlatformRolloutBaseConfGet,
  basicPlatformRolloutBaseConfUpdate,
} from '@slt/services';
import { useEffect, useMemo } from 'react';
import { useActions } from '@/store/system';
import { isSyncUpdateData } from '../../utils';
import {
  getBasicSettingsConfig,
  getPriceAndStockConfig,
  getServiceConfig,
  getShippingTemplateConfig,
  getConfigCommon,
  PURCHASE_ORDER_PRICE,
} from './getFormConfig';
/**
 * 拼多多平台铺货设置表单
 */
export const PinDuoDuoForm = () => {
  const [form] = Form.useForm<any>();
  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();
  const { labelWidth } = getConfigCommon('detail');

  // 获取拼多多平台的店铺列表
  const {
    data: shopList,
    isLoading: shopListLoading,
    reload: reloadShopList,
  } = useQuery(
    basicQueryShopList({
      platformType: PlatformTypeEnum.拼多多,
      extStatus: ShopAuthStatus.Authorized,
      permission: false,
    }),
  );

  // 获取拼多多平台的铺货基础配置
  const { data: detail, isLoading: detailLoading } = useQuery(
    basicPlatformRolloutBaseConfGet(PlatformTypeEnum.拼多多),
  );

  // 解析配置数据作为表单初始值
  const initialValues = useMemo(() => {
    if (detail?.confValue && shopList) {
      try {
        const data = JSON.parse(detail.confValue);

        const {
          fareTemplates,
          shipmentLimitSecond,
          singleBuyPdgPriceConf,
          singleBuyDgPriceConf,
          ...rest
        } = data;

        const newFareTemplates = shopList.list.map((shop) => {
          const exist = fareTemplates?.find(
            (item: any) => item.shopId === shop.id,
          );
          if (exist) {
            return exist;
          } else {
            return {
              shopId: shop.id,
              shopName: shop.shopName,
            };
          }
        });

        return {
          ...rest,
          deliveryOneDay: shipmentLimitSecond ? 0 : 1,
          shipmentLimitSecond: shipmentLimitSecond ? shipmentLimitSecond : 0,
          singleBuyPdgPriceConf: {
            ...singleBuyPdgPriceConf,
            priceType: PURCHASE_ORDER_PRICE,
          },
          singleBuyDgPriceConf: {
            ...singleBuyDgPriceConf,
            priceType: PURCHASE_ORDER_PRICE,
          },
          fareTemplates: newFareTemplates,
        };
      } catch (error) {
        return undefined;
      }
    }
    return undefined;
  }, [detail?.confValue, shopList]);

  // 取消操作，关闭当前标签页
  const onCancel = () => {
    closeActiveTab();
  };

  // 更新配置的接口请求
  const { mutate: update, isMutating } = useMutation(
    basicPlatformRolloutBaseConfUpdate,
  );

  // 保存配置
  const onSave = () => {
    form.validateFields().then(async (values) => {
      const { fareTemplates, ...rest } = values;

      // 弹窗询问是否同步更新铺货资料
      const syncUpdateData = await isSyncUpdateData();

      // 过滤出有效的运费模板
      const newFareTemplates = fareTemplates?.filter(
        (item: any) => item?.fareTemplateId,
      );

      // 构建请求参数
      const params = {
        id: detail?.id || '',
        syncUpdateData,
        platformType: PlatformTypeEnum.拼多多,
        confValue: JSON.stringify({
          deliveryOneDay: rest.shipmentLimitSecond === 0 ? 1 : 0,
          shipmentLimitSecond:
            rest.shipmentLimitSecond === 0
              ? undefined
              : rest.shipmentLimitSecond,
          ...rest,
          fareTemplates: newFareTemplates,
        }),
      };
      // 提交更新请求
      const { success } = await update(params);

      if (success) {
        msgSuccess('设置保存成功');
        closeAndRefreshPrevTab();
      }
    });
  };

  // 获取各部分的表单配置
  const basicSettingsConfig = getBasicSettingsConfig('detail');
  const priceAndStockConfig = getPriceAndStockConfig('detail');
  const serviceConfig = getServiceConfig('detail');
  const shippingTemplateConfig = getShippingTemplateConfig(
    shopList,
    reloadShopList,
    'detail',
  );

  return (
    <Flex vertical className="h-full w-full">
      {!detailLoading && !shopListLoading ? (
        <>
          <Flex vertical flex={1} className="h-0 overflow-y-auto">
            <Form
              id="pinduoduo-form"
              form={form}
              onValuesChange={(changedValues) => {
                if ('deliveryTimeType' in changedValues) {
                  const value = changedValues.deliveryTimeType;
                  form.setFieldsValue({
                    deliveryOneDay: value === 0 ? 1 : 0,
                  });
                }
              }}
              autoFocusField
              labelCol={{ flex: `${labelWidth}px` }}
              initialValues={initialValues}
            >
              <Flex vertical gap={8} className="w-full bg-fill-tertiary pt-xs">
                {/* 基础设置部分 */}
                <FormGroupWrap title="基础设置">
                  <ConfigForm proportion={1} list={basicSettingsConfig} />
                </FormGroupWrap>

                {/* 价格与库存部分 */}
                <FormGroupWrap title="价格与库存">
                  <ConfigForm proportion={1} list={priceAndStockConfig} />
                </FormGroupWrap>

                {/* 服务与履约部分 */}
                <FormGroupWrap title="服务与履约">
                  <ConfigForm proportion={1} list={serviceConfig} />
                </FormGroupWrap>

                {/* 运费模板设置部分 */}
                <FormGroupWrap title="运费模板设置">
                  <ConfigForm proportion={1} list={shippingTemplateConfig} />
                </FormGroupWrap>
              </Flex>
            </Form>
          </Flex>
          <Flex
            flex="none"
            justify="end"
            gap={8}
            className="bg-white px-base pb-sm pt-xs"
          >
            <Button size="large" onClick={onCancel}>
              取消
            </Button>
            <Button
              size="large"
              type="primary"
              loading={isMutating}
              onClick={onSave}
            >
              保存设置
            </Button>
          </Flex>
        </>
      ) : (
        <Spin className="flex h-full w-full items-center justify-center" />
      )}
    </Flex>
  );
};
