import { useMemo } from 'react';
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
import { getTmallFormConfig } from './getFormConfig';
import type { CommonRecord } from '@slt/base-utils';

/**
 * 天猫平台铺货设置表单组件
 * @returns JSX.Element
 */
export const TmallForm = () => {
  const [form] = Form.useForm();
  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();

  // 获取有赞平台的店铺列表
  const {
    data: shopList,
    isLoading: shopListLoading,
    reload: reloadShopList,
  } = useQuery(
    basicQueryShopList({
      platformType: PlatformTypeEnum.天猫,
      extStatus: ShopAuthStatus.Authorized,
      permission: false,
    }),
  );

  // 获取有赞平台的铺货基础配置
  const { data: detail, isLoading: detailLoading } = useQuery(
    basicPlatformRolloutBaseConfGet(PlatformTypeEnum.天猫),
  );

  // 解析配置数据作为表单初始值
  const initialValues = useMemo(() => {
    if (detail?.confValue && shopList) {
      try {
        const data = JSON.parse(detail.confValue);

        const { fareTemplates, locationConf = {}, ...rest } = data;

        const { prov, city } = locationConf;

        const newLocationConf: any[] = [];

        if (prov?.addressId && city?.addressId) {
          newLocationConf.push({
            value: prov.addressId,
            label: prov.addressName,
          });

          newLocationConf.push({
            value: city.addressId,
            label: city.addressName,
          });
        }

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
          locationConf: newLocationConf,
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
  const { mutate: update, isMutating: saveLoading } = useMutation(
    basicPlatformRolloutBaseConfUpdate,
  );

  // 保存配置
  const onSave = async () => {
    try {
      const values = await form.validateFields();
      const { fareTemplates, locationConf, ...rest } = values as any;

      // 弹窗询问是否同步更新铺货资料
      const syncUpdateData = await isSyncUpdateData();

      // 过滤出有效的运费模板
      const newFareTemplates = fareTemplates?.filter(
        (item: any) => item?.fareTemplateId,
      );

      const newLocationConf: CommonRecord = {};

      if (locationConf?.length === 2) {
        newLocationConf.prov = {
          addressId: locationConf[0].value,
          addressName: locationConf[0].label,
        };
        newLocationConf.city = {
          addressId: locationConf[1].value,
          addressName: locationConf[1].label,
        };
      }

      // 构建请求参数
      const params = {
        id: detail?.id || '',
        syncUpdateData,
        platformType: PlatformTypeEnum.天猫,
        confValue: JSON.stringify({
          ...rest,
          locationConf: newLocationConf,
          fareTemplates: newFareTemplates,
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
    return getTmallFormConfig(shopList, reloadShopList);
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
              id="1749718637538"
              form={form}
              autoFocusField
              labelCol={{ flex: `${formConfig.common.labelWidth}px` }}
              initialValues={initialValues}
              enableUnsavedWarning={false}
            >
              <Flex vertical gap={8} className="w-full bg-fill-tertiary pt-xs">
                <FormGroupWrap title="基础设置">
                  <ConfigForm
                    proportion={formConfig.common.proportion}
                    list={formConfig.basicSettings}
                  />
                </FormGroupWrap>
                <FormGroupWrap title="价格与库存">
                  <ConfigForm
                    proportion={formConfig.common.proportion}
                    list={formConfig.priceAndStock}
                  />
                </FormGroupWrap>
                <FormGroupWrap title="物流设置">
                  <ConfigForm
                    proportion={formConfig.common.proportion}
                    list={formConfig.logistic}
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
