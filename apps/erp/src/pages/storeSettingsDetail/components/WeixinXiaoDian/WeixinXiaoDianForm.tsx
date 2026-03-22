import { Button, ConfigForm, Flex, Form, msgSuccess, Spin } from '@slt/base-ui';
import { FormGroupWrap, ShopAuthStatus } from '@/components/biz';
import { PlatformTypeEnum } from '@slt/utils';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicQueryShopList,
  basicPlatformRolloutBaseConfGet,
  basicPlatformRolloutBaseConfUpdate,
} from '@slt/services';
import { useMemo } from 'react';
import { useActions } from '@/store/system';
import { isSyncUpdateData } from '../../utils';
import {
  getBasicSettingsConfig,
  getPriceAndStockConfig,
  getAfterSaleAndShippingConfig,
  getConfigCommon,
} from './getFormConfig';

/**
 * 微信小店平台铺货设置表单组件
 * @returns JSX.Element
 */
export const WeixinXiaoDianForm = () => {
  const [form] = Form.useForm<any>();
  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();
  const { labelWidth } = getConfigCommon('detail');

  // 获取微信小店平台的店铺列表
  const {
    data: shopList,
    isLoading: shopListLoading,
    reload: reloadShopList,
  } = useQuery(
    basicQueryShopList({
      platformType: PlatformTypeEnum['视频号小店'],
      extStatus: ShopAuthStatus.Authorized,
      permission: false,
    }),
  );

  // 获取微信小店平台的铺货基础配置
  const { data: detail, isLoading: detailLoading } = useQuery(
    basicPlatformRolloutBaseConfGet(PlatformTypeEnum['视频号小店']),
  );

  // 解析配置数据作为表单初始值
  const initialValues = useMemo(() => {
    if (detail?.confValue && shopList) {
      try {
        const data = JSON.parse(detail.confValue);

        const { fareTemplates, aftersaleAddresses, ...rest } = data;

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

        const newAftersaleAddresses = shopList.list.map((shop) => {
          const exist = aftersaleAddresses?.find(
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
          fareTemplates: newFareTemplates,
          aftersaleAddresses: newAftersaleAddresses,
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
      const { fareTemplates, aftersaleAddresses, ...rest } = values;

      // 弹窗询问是否同步更新铺货资料
      const syncUpdateData = await isSyncUpdateData();

      // 过滤出有效的模板
      const newFareTemplates = fareTemplates?.filter(
        (item: any) => item?.fareTemplateId,
      );

      /**过滤有效的物流模板 */
      const newAftersaleAddresses = aftersaleAddresses?.filter(
        (item: any) => item?.merchantAddressId,
      );

      // 构建请求参数
      const params = {
        id: detail?.id || '',
        syncUpdateData,
        platformType: PlatformTypeEnum['视频号小店'],
        confValue: JSON.stringify({
          ...rest,
          fareTemplates: newFareTemplates,
          aftersaleAddresses: newAftersaleAddresses,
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
  const afterSaleAndShippingConfig = getAfterSaleAndShippingConfig(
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
              id="weixin-xiaodian-form"
              form={form}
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

                {/* 售后及运费模板设置部分 */}
                <FormGroupWrap title="售后及运费模板设置">
                  <ConfigForm
                    proportion={1}
                    list={afterSaleAndShippingConfig}
                  />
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
