import React, { useMemo } from 'react';
import { Button, ConfigForm, Flex, Form, msgSuccess, Spin } from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';
import { PlatformTypeEnum } from '@slt/utils';
import { FormGroupWrap, ShopAuthStatus } from '@/components/biz';
import { useActions } from '@/store/system';
import {
  basicPlatformRolloutBaseConfGet,
  basicPlatformRolloutBaseConfUpdate,
  basicQueryShopList,
} from '@slt/services';
import { isSyncUpdateData } from '../../utils';
import {
  formatYouZanAfterSaleServiceInitValue,
  formatYouZanAfterSaleServiceSubmit,
  formatYouZanAutoListingTimeSubmit,
  formatYouZanDeliverySettingInitValue,
  formatYouZanDeliverySettingSubmit,
  getYouZanFormConfig,
} from './getFormConfig';

interface YouZanFormProps {}

/**
 * 有赞平台铺货设置表单组件
 * @returns JSX.Element
 */
export const YouZanForm: React.FC<YouZanFormProps> = () => {
  const [form] = Form.useForm();
  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();

  // 获取有赞平台的店铺列表
  const {
    data: shopList,
    isLoading: shopListLoading,
    reload: reloadShopList,
  } = useQuery(
    basicQueryShopList({
      platformType: PlatformTypeEnum.有赞,
      extStatus: ShopAuthStatus.Authorized,
      permission: false,
    }),
  );

  // 获取有赞平台的铺货基础配置
  const { data: detail, isLoading: detailLoading } = useQuery(
    basicPlatformRolloutBaseConfGet(PlatformTypeEnum.有赞),
  );

  // 解析配置数据作为表单初始值
  const initialValues = useMemo(() => {
    if (detail?.confValue && shopList) {
      try {
        const data = JSON.parse(detail.confValue);

        const {
          fareTemplates,
          deliverySetting,
          isSupportBarter,
          supportUnconditionalReturn,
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
          fareTemplates: newFareTemplates,
          ...formatYouZanDeliverySettingInitValue(deliverySetting),
          ...formatYouZanAfterSaleServiceInitValue(
            isSupportBarter,
            supportUnconditionalReturn,
          ),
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
  const { mutate: update, isMutating: saveLoading } = useMutation(
    basicPlatformRolloutBaseConfUpdate,
  );

  // 保存配置
  const onSave = async () => {
    try {
      const values = await form.validateFields();
      const {
        fareTemplates,
        deliverySetting,
        afterSaleService,
        isDisplay,
        ...rest
      } = values as any;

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
        platformType: PlatformTypeEnum.有赞,
        confValue: JSON.stringify({
          ...rest,
          fareTemplates: newFareTemplates,
          ...formatYouZanDeliverySettingSubmit(deliverySetting),
          ...formatYouZanAfterSaleServiceSubmit(afterSaleService),
          ...formatYouZanAutoListingTimeSubmit('setting', isDisplay),
        }),
      };

      // 提交更新请求
      const { success } = await update(params);

      if (success) {
        msgSuccess('设置保存成功');
        closeAndRefreshPrevTab();
      }
    } catch (error) {
      //
    }
  };

  // 获取表单配置
  const formConfig = useMemo(() => {
    return getYouZanFormConfig(shopList, reloadShopList);
  }, [shopList, reloadShopList]);

  if (detailLoading) {
    return (
      <Flex justify="center" align="center" style={{ height: '200px' }}>
        <Spin size="large" />
      </Flex>
    );
  }

  return (
    <Flex vertical className="h-full w-full">
      {!detailLoading && !shopListLoading ? (
        <>
          <Flex vertical flex={1} className="h-0 overflow-y-auto">
            <Form
              id="youzan-form"
              form={form}
              autoFocusField
              labelCol={{ flex: `${formConfig.common.labelWidth}px` }}
              initialValues={initialValues}
              enableUnsavedWarning={false}
            >
              <Flex vertical gap={8} className="w-full bg-fill-tertiary pt-xs">
                {/* 价格与库存部分 */}
                <FormGroupWrap title="价格与库存">
                  <ConfigForm
                    proportion={formConfig.common.proportion}
                    list={formConfig.priceAndStock}
                  />
                </FormGroupWrap>

                {/* 物流信息部分 */}
                <FormGroupWrap title="物流信息">
                  <ConfigForm
                    proportion={formConfig.common.proportion}
                    list={formConfig.logistics}
                  />
                </FormGroupWrap>

                {/* 高级设置部分 */}
                <FormGroupWrap title="高级设置">
                  <ConfigForm
                    proportion={formConfig.common.proportion}
                    list={formConfig.advancedSettings}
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
              loading={saveLoading}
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
