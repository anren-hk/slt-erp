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
import { isSyncUpdateData } from '../utils';
import { PriceSetting } from './PriceSetting';
import { PriceInput } from './PriceInput';
import { dyFreightTemplateUrl } from '@/components/biz/platformRollout/rolloutSettings/constants';
import { TemplateList } from '@/components/biz/platformRollout/rolloutSettings/TemplateList';

const LABEL_WIDTH = 120;

export const DouYinForm = () => {
  const [form] = Form.useForm<any>();

  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();

  const {
    data: shopList,
    isLoading: shopListLoading,
    reload: reloadShopList,
  } = useQuery(
    basicQueryShopList({
      platformType: PlatformTypeEnum.抖音,
      extStatus: ShopAuthStatus.Authorized,
      permission: false,
    }),
  );

  const { data: detail, isLoading: detailLoading } = useQuery(
    basicPlatformRolloutBaseConfGet(PlatformTypeEnum.抖音),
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
        platformType: PlatformTypeEnum.抖音,
        syncUpdateData,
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
                          children: '商品标题过长自动截取（30个汉字/60个字符）',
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
                          children: '规格名称过长自动截取（64个字）',
                        },
                      },
                      {
                        type: 'radio',
                        formItemProps: {
                          label: '上架方式',
                          name: 'startSaleType',
                          initialValue: 0,
                        },
                        fieldProps: {
                          options: [
                            { label: '立即上架', value: 0 },
                            { label: '放入仓库', value: 1 },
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
                            '（此值应用于商品铺货时，对商品各SKU的库存初始化值，最大值为10000000）',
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
                            name="stockCustomCount"
                            min={0}
                            max={10000000}
                            initialValue={10000000}
                          />
                        ),
                      },
                      {
                        type: 'radio',
                        formItemProps: {
                          label: '订单库存计数',
                          name: 'reduceType',
                          initialValue: 1,
                        },
                        fieldProps: {
                          options: [
                            { label: '下单减库存', value: 1 },
                            { label: '付款减库存', value: 2 },
                          ],
                        },
                      },
                      {
                        type: 'radio',
                        formItemProps: {
                          label: '发货模式',
                          name: 'preSellType',
                          initialValue: 0,
                          rules: [
                            { required: true, message: '请选择发货模式' },
                          ],
                          extra:
                            '注：现货商品切勿虚设为预售商品，请合理配置发货模式，以免影响成交转化。若切换发货模式，系统将不会回增原发货模式下被取消订单库存。',
                        },
                        fieldProps: {
                          options: [{ label: '现货发货模式', value: 0 }],
                        },
                      },
                      {
                        type: 'radio',
                        formItemProps: {
                          label: '现货发货时间',
                          name: 'deliveryDelayDay',
                          rules: [
                            { required: true, message: '请选择现货发货时间' },
                          ],
                          initialValue: 2,
                        },
                        fieldProps: {
                          options: [
                            { label: '当日发', value: 9999 },
                            { label: '次日发', value: 1 },
                            { label: '48小时', value: 2 },
                          ],
                        },
                      },
                    ]}
                  />
                </FormGroupWrap>
                <FormGroupWrap title="运费模板设置">
                  <Form.Item label="运费模板">
                    <Form.List name="fareTemplates">
                      {(fields) => {
                        return (
                          <TemplateList
                            type="setting"
                            fields={fields}
                            list={shopList?.list}
                            addFreightTemplateUrl={dyFreightTemplateUrl}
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
