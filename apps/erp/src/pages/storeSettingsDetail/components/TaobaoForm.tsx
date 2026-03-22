import { FormGroupWrap, ShopAuthStatus } from '@/components/biz';
import {
  Button,
  ConfigForm,
  Flex,
  Form,
  msgSuccess,
  Spin,
  SysTooltip,
  Typography,
} from '@slt/base-ui';
import { StockNumber } from './StockNumber';
import { PlatformTypeEnum } from '@slt/utils';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicQueryShopList,
  basicPlatformRolloutBaseConfGet,
  basicPlatformRolloutBaseConfUpdate,
} from '@slt/services';
import { useMemo } from 'react';
import { useActions } from '@/store/system';
import { DeliveryTimeInput } from './DeliveryTimeInput';
import { isSyncUpdateData } from '../utils';
import { PriceInput } from './PriceInput';
import { PriceSetting } from './PriceSetting';
import { tbFreightTemplateUrl } from '@/components/biz/platformRollout/rolloutSettings/constants';
import { TemplateList } from '@/components/biz/platformRollout/rolloutSettings/TemplateList';

const LABEL_WIDTH = 120;

export const TaobaoForm = () => {
  const [form] = Form.useForm<any>();

  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();

  const {
    data: shopList,
    isLoading: shopListLoading,
    reload: reloadShopList,
  } = useQuery(
    basicQueryShopList({
      platformType: PlatformTypeEnum.淘宝,
      extStatus: ShopAuthStatus.Authorized,
      permission: false,
    }),
  );

  const { data: detail, isLoading: detailLoading } = useQuery(
    basicPlatformRolloutBaseConfGet(PlatformTypeEnum.淘宝),
  );

  const initialValues = useMemo(() => {
    if (detail?.confValue && shopList) {
      try {
        const data = JSON.parse(detail.confValue);

        const { fareTemplates, ...rest } = data;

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
        };
      } catch (error) {
        return undefined;
      }
    }

    return undefined;
  }, [detail?.confValue, shopList]);

  const onCancel = () => {
    closeActiveTab();
  };

  const { mutate: update, isMutating } = useMutation(
    basicPlatformRolloutBaseConfUpdate,
  );

  const onSave = () => {
    form.validateFields().then(async (values) => {
      const { fareTemplates, ...rest } = values;

      const syncUpdateData = await isSyncUpdateData();

      const newFareTemplates = fareTemplates?.filter(
        (item: any) => item?.fareTemplateId,
      );

      const params = {
        id: detail!.id,
        syncUpdateData,
        platformType: PlatformTypeEnum.淘宝,
        confValue: JSON.stringify({
          ...rest,
          fareTemplates: newFareTemplates,
        }),
      };

      const { success } = await update(params);

      if (success) {
        msgSuccess('设置保存成功');
        closeAndRefreshPrevTab();
      }
    });
  };

  return (
    <Flex vertical className="h-full w-full">
      {!detailLoading && !shopListLoading ? (
        <>
          <Flex vertical flex={1} className="h-0 overflow-y-auto">
            <Form
              id="1736412587258"
              form={form}
              autoFocusField
              labelCol={{ flex: `${LABEL_WIDTH}px` }}
              initialValues={initialValues}
            >
              <Flex vertical gap={8} className="w-full bg-fill-tertiary pt-xs">
                <FormGroupWrap title="基础设置">
                  <ConfigForm
                    proportion={1}
                    list={[
                      {
                        type: 'checkbox',
                        formItemProps: {
                          label: '标题设置',
                          name: 'titleCutOff',
                          valuePropName: 'checked',
                        },
                        fieldProps: {
                          children:
                            '商品标题过长自动截取（60个汉字/120个字符）',
                        },
                      },
                      {
                        type: 'checkbox',
                        formItemProps: {
                          label: '规格名称',
                          name: 'skuNameCutOff',
                          valuePropName: 'checked',
                        },
                        fieldProps: {
                          children:
                            '规格名称过长自动截取（50个汉字/100个字符）',
                        },
                      },
                      {
                        type: 'radio',
                        formItemProps: {
                          label: '宝贝类型',
                          name: 'stuffStatus',
                          initialValue: 5,
                        },
                        fieldProps: {
                          options: [
                            { label: '全新', value: 5 },
                            { label: '二手', value: 6 },
                          ],
                        },
                      },
                      {
                        type: 'radio',
                        formItemProps: {
                          label: '上架时间',
                          name: 'startTime',
                          initialValue: 2,
                        },
                        fieldProps: {
                          options: [
                            { label: '立即上架', value: 0 },
                            { label: '放入仓库', value: 2 },
                          ],
                        },
                      },
                      {
                        type: 'radio',
                        formItemProps: {
                          label: '采购地',
                          name: 'globalStock',
                          initialValue: 0,
                        },
                        fieldProps: {
                          options: [
                            { label: '中国内地（大陆）', value: 0 },
                            {
                              label: '中国港澳台地区及其他国家和地区',
                              value: 1,
                              disabled: true,
                            },
                          ],
                        },
                      },
                    ]}
                  />
                </FormGroupWrap>
                <FormGroupWrap title="价格与库存">
                  <ConfigForm
                    proportion={1}
                    list={[
                      {
                        formItemProps: {
                          label: '平台铺货资料售价',
                          tooltip:
                            '该设置为维护平台铺货资料时，规格的售价根据设置的公式计算价格自动带入，同时也支持在铺货资料中手动修改并保存在铺货资料中',
                          name: 'pdgPriceConf',
                          initialValue: {
                            priceType: 1,
                            priceProportion: 100,
                            priceExtraType: 1,
                            priceExtraValue: 0,
                          },
                        },
                        renderFormItem: () => (
                          <PriceInput
                            options={[
                              {
                                label: '标准售价',
                                value: 1,
                              },
                              {
                                label: '定价',
                                value: 6,
                              },
                              {
                                label: '基础分销价',
                                value: 2,
                              },
                              {
                                label: '成本价',
                                value: 3,
                              },
                              {
                                label: '最低售价',
                                value: 4,
                              },
                            ]}
                          />
                        ),
                      },
                      {
                        formItemProps: {
                          label: '分销商品铺货售价',
                          tooltip:
                            '该设置是在选品市场/分销商品管理中将商品铺货到电商平台的售价',
                          name: 'dgPriceConf',
                          initialValue: {
                            priceType: 1,
                            priceProportion: 100,
                            priceExtraType: 1,
                            priceExtraValue: 0,
                          },
                        },
                        renderFormItem: () => (
                          <PriceInput
                            options={[
                              {
                                label: '标准售价',
                                value: 1,
                              },
                              {
                                label: '定价',
                                value: 6,
                              },
                              {
                                label: '最低售价',
                                value: 4,
                              },
                              {
                                label: '分销价',
                                value: 5,
                              },
                            ]}
                          />
                        ),
                      },
                      {
                        formItemProps: {
                          label: ' ',
                        },
                        renderFormItem: () => <PriceSetting />,
                      },
                      {
                        type: 'radio',
                        formItemProps: {
                          label: '铺货资料库存取值',
                          name: 'stockValue',
                          initialValue: 2,
                        },
                        fieldProps: {
                          options: [
                            {
                              label: (
                                <Flex gap={4} align="center">
                                  <Typography.Text>
                                    平台资料库存
                                  </Typography.Text>
                                  <SysTooltip title="如果维护平台铺货资料时，则取的平台资料SKU库存，作为铺货时的库存；如果在分销商品中铺货时则取供应商库存进行铺货" />
                                </Flex>
                              ),
                              value: 1,
                            },
                            { label: '自定义库存', value: 2 },
                          ],
                        },
                      },
                      {
                        formItemProps: {
                          label: ' ',
                          extra:
                            '（此值应用于商品铺货时，对商品各SKU的库存初始化值，最大值为1000000）',
                        },
                        itemUpdateConfig: {
                          showCondition: [
                            {
                              fieldKey: 'stockValue',
                              fieldValue: [2],
                            },
                          ],
                        },
                        renderFormItem: () => (
                          <StockNumber
                            initialValue={1000000}
                            min={0}
                            max={1000000}
                            name="stockCustomCount"
                            required
                          />
                        ),
                      },
                      {
                        type: 'radio',
                        formItemProps: {
                          label: '拍下减库存',
                          name: 'subStock',
                          initialValue: 0,
                        },
                        fieldProps: {
                          options: [
                            { label: '是', value: 1 },
                            { label: '否（付款减库存）', value: 0 },
                          ],
                        },
                      },
                      {
                        type: 'radio',
                        formItemProps: {
                          label: '发货时间',
                          name: 'deliveryTimeType',
                          initialValue: 0,
                          rules: [
                            { required: true, message: '请选择发货时间' },
                          ],
                        },
                        fieldProps: {
                          options: [
                            { label: '24小时内发货', value: 3 },
                            { label: '48小时内发货', value: 0 },
                            { label: '大于48小时发货', value: 2 },
                          ],
                        },
                      },
                      {
                        formItemProps: {
                          label: ' ',
                          style: { marginBottom: 0 },
                        },
                        itemUpdateConfig: {
                          showCondition: [
                            {
                              fieldKey: 'deliveryTimeType',
                              fieldValue: [2],
                            },
                          ],
                        },
                        renderFormItem: () => (
                          <DeliveryTimeInput name="tbDeliveryTime" />
                        ),
                      },
                    ]}
                  />
                </FormGroupWrap>
                <FormGroupWrap title="运费模板设置">
                  <Form.Item label="运费模板" wrapperCol={{ span: 8 }}>
                    <Form.List name="fareTemplates">
                      {(fields) => {
                        return (
                          <TemplateList
                            type="setting"
                            fields={fields}
                            list={shopList?.list}
                            addFreightTemplateUrl={tbFreightTemplateUrl}
                            reload={reloadShopList}
                          />
                        );
                      }}
                    </Form.List>
                  </Form.Item>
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
              disabled={!detail}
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
