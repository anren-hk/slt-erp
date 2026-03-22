import React, { useCallback, useMemo } from 'react';
import {
  Button,
  ConfigForm,
  Flex,
  Form,
  Spin,
  message,
  msgError,
  msgSuccess,
} from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';
import { PlatformTypeEnum } from '@slt/utils';
import { FormGroupWrap, ShopAuthStatus } from '@/components/biz';
import { useActions } from '@/store/system';
import { getXiaoHongShuFormConfig, getConfigCommon } from './getFormConfig';
import {
  basicPlatformRolloutBaseConfGet,
  basicPlatformRolloutBaseConfUpdate,
  basicQueryShopList,
} from '@slt/services';
import { isSyncUpdateData } from '../../utils';
import { isNil } from 'lodash-es';

interface XiaoHongShuFormProps {}

/**
 * 小红书平台铺货设置表单组件
 */
export const XiaoHongShuForm: React.FC<XiaoHongShuFormProps> = () => {
  const [form] = Form.useForm();
  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();
  const { labelWidth } = getConfigCommon('detail');
  // 获取小红书平台的店铺列表
  const {
    data: shopList,
    isLoading: shopListLoading,
    reload: reloadShopList,
  } = useQuery(
    basicQueryShopList({
      platformType: PlatformTypeEnum.小红书,
      extStatus: ShopAuthStatus.Authorized,
      permission: false,
    }),
  );
  // 获取小红书平台的铺货基础配置
  const { data: platformConfig, isLoading: platformConfigLoading } = useQuery(
    basicPlatformRolloutBaseConfGet(PlatformTypeEnum.小红书),
  );

  // 解析配置数据作为表单初始值
  const initialValues = useMemo(() => {
    if (platformConfig?.confValue && shopList) {
      try {
        const configObj = JSON.parse(platformConfig.confValue);

        const { fareTemplates, logisticPlans, ...rest } = configObj;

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

        const newLogisticPlans = shopList.list.map((shop) => {
          const exist = logisticPlans?.find(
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

        let deliveryTime: number | undefined = undefined;

        if (!isNil(configObj.deliveryTime)) {
          deliveryTime = configObj.deliveryTime?.time
            ? Number(configObj.deliveryTime.time)
            : 0;
        }

        return {
          ...rest,
          deliveryTime,
          fareTemplates: newFareTemplates,
          logisticPlans: newLogisticPlans,
        };
      } catch (error) {
        msgError('保存失败');
      }
    }
  }, [platformConfig?.confValue, shopList]);

  // 取消操作，关闭当前标签页
  const onCancel = () => {
    closeActiveTab();
  };

  // 更新配置的接口请求
  const { mutate: update, isMutating: saveLoading } = useMutation(
    basicPlatformRolloutBaseConfUpdate,
  );

  // 保存配置
  const onSave = useCallback(async () => {
    form.validateFields().then(async (values: any) => {
      // 弹窗询问是否同步更新铺货资料
      const syncUpdateData = await isSyncUpdateData();

      // 过滤运费模板等数据
      const { fareTemplates, logisticPlans, deliveryTime, ...rest } = values;
      // 过滤出有效的运费模板
      const newFareTemplates = fareTemplates?.filter(
        (item: any) => item?.fareTemplateId,
      );

      /**过滤有效的物流模板 */
      const newLogisticsTemplates = logisticPlans?.filter(
        (item: any) => item?.planInfoId,
      );
      await update({
        id: platformConfig?.id || '',
        platformType: PlatformTypeEnum.小红书,
        confValue: JSON.stringify({
          ...rest,
          deliveryTime: {
            time: values.deliveryTime ? `${values.deliveryTime}` : undefined,
            type: values.deliveryTime ? 'RELATIVE_TIME_NEW' : 'TODAY',
          },
          fareTemplates: newFareTemplates,
          logisticPlans: newLogisticsTemplates,
        }),
        syncUpdateData,
      });
      msgSuccess('设置保存成功');
      closeAndRefreshPrevTab();
    });
  }, [form, update, platformConfig?.id, closeAndRefreshPrevTab]);

  // 获取表单配置
  const formConfig = useMemo(() => {
    return getXiaoHongShuFormConfig(shopList, reloadShopList);
  }, [shopList, reloadShopList]);

  const loading = platformConfigLoading || shopListLoading;

  if (loading) {
    return (
      <Flex justify="center" align="center" style={{ height: '200px' }}>
        <Spin size="large" />
      </Flex>
    );
  }

  return (
    <Flex vertical className="h-full w-full">
      {!shopListLoading && !platformConfigLoading ? (
        <>
          <Flex vertical flex={1} className="h-0 overflow-y-auto">
            <Form
              id="xiaohongshu-form"
              form={form}
              autoFocusField
              labelCol={{ flex: `${labelWidth}px` }}
              initialValues={initialValues}
              enableUnsavedWarning={false}
            >
              <Flex vertical gap={8} className="w-full bg-fill-tertiary pt-xs">
                {/* 基础设置部分 */}
                <FormGroupWrap title="基础设置">
                  <ConfigForm
                    proportion={formConfig.common.proportion}
                    list={formConfig.basicSettings}
                  />
                </FormGroupWrap>

                {/* 价格与库存部分 */}
                <FormGroupWrap title="价格与库存">
                  <ConfigForm
                    proportion={formConfig.common.proportion}
                    list={formConfig.priceAndStock}
                  />
                </FormGroupWrap>

                {/* 服务履约部分 */}
                <FormGroupWrap title="服务履约">
                  <ConfigForm
                    proportion={formConfig.common.proportion}
                    list={formConfig.serviceFulfillment}
                  />
                </FormGroupWrap>

                {/* 物流和运费模板设置部分 */}
                <FormGroupWrap title="物流和运费模板">
                  <ConfigForm
                    proportion={formConfig.common.proportion}
                    list={formConfig.logisticsAndFareTemplate}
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
