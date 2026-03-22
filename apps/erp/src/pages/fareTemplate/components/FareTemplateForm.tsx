import {
  Button,
  ConfigForm,
  Flex,
  Form,
  message,
  Spin,
  type FormItemConfigDTO,
  type RadioChangeEvent,
} from '@slt/base-ui';
import {
  TemplateSchemeEnum,
  templateSchemeOptions,
  TemplateTypeEnum,
  templateTypeMap,
} from '../utils';
import { useMutation, useQuery } from '@slt/net-query';
import {
  addFareTemplate,
  fareTemplateCalculate,
  queryFareTemplate,
  updateFareTemplate,
  type AddFareTemplateParams,
  type PriceItem,
  type RegionItem,
  type RegionPriceItem,
} from '@slt/services';
import { CalculateMethodEnum, calculateMethodOptions } from '@/constants/fare';
import { FareFreeShip } from './FareFreeShip';
import { FareLimitRegion } from './FareLimitRegion';
import { PlatformData } from './PlatformData';
import { DistributorData } from './DistributorData';
import { useMemo } from 'react';
import { ShippingRegion } from './ShippingRegion';
import { useActions } from '@/store/system';
import { FareCalculate } from '@/components/biz';

const LABEL_WIDTH = 100;

interface Props {
  type: 'add' | 'edit';
  templateType: TemplateTypeEnum;
  id?: string;
}

export const FareTemplateForm = ({ type, templateType, id }: Props) => {
  const { data: detail, isLoading } = useQuery(queryFareTemplate({ id: id! }), {
    queryOptions: {
      enabled: type === 'edit' && !!id,
    },
  });

  // 是否是默认模板，默认模板的话只能编辑发货地区
  const isDefaultTemplate = detail?.preset;

  const initialValues = useMemo(() => {
    if (type === 'edit' && detail) {
      const {
        templateName,
        calculateMethod,
        templateScheme,
        provinceId,
        province,
        cityId,
        city,
        regionPriceList,
        limitRegionList,
        freeShipList,
      } = detail;

      const region = [
        { value: provinceId, label: province },
        { value: cityId, label: city },
      ].filter((item) => item.value);

      const defaultFare = regionPriceList?.find((item) => item.preset);
      const otherFare = regionPriceList?.filter((item) => !item.preset);

      const { firstWeight, firstFare, renewWeight, renewFare } =
        defaultFare?.priceList?.[0] ?? {};

      return {
        templateName,
        calculateMethod,
        templateScheme,
        region: region.length ? region : undefined,
        limitRegionList: limitRegionList?.length
          ? [{ regionList: limitRegionList }]
          : undefined,
        defaultFare: defaultFare
          ? {
              firstWeight: Number(firstWeight),
              firstFare: Number(firstFare),
              renewWeight: Number(renewWeight),
              renewFare: Number(renewFare),
            }
          : undefined,
        fareCalculate: otherFare?.map((item) => ({
          regionList: item.regionList,
          priceList: item.priceList?.map((item) => ({
            presetWeight: item.presetWeight,
            weightStart: !item.presetWeight
              ? Number(item.weightStart)
              : undefined,
            weightEnd: !item.presetWeight ? Number(item.weightEnd) : undefined,
            firstWeight: Number(item.firstWeight),
            firstFare: Number(item.firstFare),
            renewWeight: Number(item.renewWeight),
            renewFare: Number(item.renewFare),
          })),
        })),
        fareFreeShip: freeShipList?.map((item) => ({
          freeShipCondition: item.freeShipCondition,
          regionList: item.regionList,
        })),
      };
    }
  }, [type, detail]);

  const [form] = Form.useForm();

  const { mutate: save, isMutating: isSaving } = useMutation(addFareTemplate);
  const { mutate: update, isMutating: isUpdating } =
    useMutation(updateFareTemplate);

  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();

  const handleSave = () => {
    form.validateFields().then(async (values: any) => {
      const {
        defaultFare,
        fareCalculate,
        fareFreeShip,
        region,
        limitRegionList,
        ...rest
      } = values;

      // 发货地区
      const [
        { value: provinceId, label: province },
        { value: cityId, label: city },
      ] = region;

      // 运费计算
      const regionPriceList: RegionPriceItem[] = [];

      if (defaultFare) {
        regionPriceList.push({
          preset: true,
          priceList: [
            {
              presetWeight: true,
              firstWeight: defaultFare.firstWeight,
              firstFare: defaultFare.firstFare,
              renewWeight: defaultFare.renewWeight,
              renewFare: defaultFare.renewFare,
            },
          ],
        });
      }

      if (fareCalculate?.length) {
        fareCalculate.forEach(
          (item: { regionList: RegionItem[]; priceList: PriceItem[] }) => {
            const { regionList, priceList } = item;

            regionPriceList.push({
              preset: false,
              regionList,
              priceList,
            });
          },
        );
      }

      const freeShipList: Array<{
        freeShipType: number;
        freeShipCondition: number;
        regionList: RegionItem[];
      }> = [];

      if (fareFreeShip?.length) {
        fareFreeShip.forEach(
          (item: { freeShipCondition: number; regionList: RegionItem[] }) => {
            const { freeShipCondition, regionList } = item;

            freeShipList.push({
              // 固定值
              freeShipType: 1,
              freeShipCondition,
              regionList,
            });
          },
        );
      }

      const params: AddFareTemplateParams = {
        ...rest,
        templateType: templateTypeMap[templateType],
        provinceId,
        province,
        cityId,
        city,
        limitRegionList: limitRegionList?.[0]?.regionList,
        regionPriceList: regionPriceList.length ? regionPriceList : undefined,
        freeShipList: freeShipList.length ? freeShipList : undefined,
      };

      if (type === 'add') {
        const { success, data } = await save(params);

        if (success && data) {
          message.success('新增成功');
          closeAndRefreshPrevTab();
        }
      } else {
        const { success, data } = await update({
          ...params,
          id: id!,
        });

        if (success && data) {
          message.success('修改成功');
          closeAndRefreshPrevTab();
        }
      }
    });
  };

  const onCancel = () => {
    closeActiveTab();
  };

  const baseConfigList: FormItemConfigDTO[] = useMemo(
    () => [
      {
        type: 'input',
        formItemProps: {
          label: '模板名称',
          name: 'templateName',
          rules: [
            {
              required: true,
              message: '请输入模板名称',
            },
          ],
        },
        fieldProps: {
          showCount: true,
          maxLength: 100,
          disabled: isDefaultTemplate,
        },
        colProps: {
          span: 6,
        },
      },
      {
        formItemProps: {
          label: '发货地区',
          name: 'region',
          rules: [
            {
              required: true,
              message: '请选择发货地区',
            },
          ],
        },
        colProps: {
          span: 6,
        },
        renderFormItem: () => <ShippingRegion />,
      },
      {
        type: 'radio',
        formItemProps: {
          label: '运费方案',
          name: 'templateScheme',
          rules: [
            {
              required: true,
              message: '请选择运费方案',
            },
          ],
          initialValue: TemplateSchemeEnum.StepPrice,
        },
        colProps: {
          span: 6,
        },
        fieldProps: {
          disabled: isDefaultTemplate,
          options: templateSchemeOptions,
          onChange: (event: RadioChangeEvent) => {
            if (event.target.value === TemplateSchemeEnum.FreeShip) {
              // 切换时清空已选择的数据
              form.setFieldValue('defaultFare', {});
              form.setFieldValue('fareCalculate', []);
              form.setFieldValue('fareFreeShip', []);
            }
          },
        },
      },
      {
        type: 'radio',
        formItemProps: {
          label: '计价方式',
          name: 'calculateMethod',
          rules: [
            {
              required: true,
            },
          ],
          initialValue: CalculateMethodEnum.FirstWeightPlusContinueWeight,
        },
        fieldProps: {
          options: calculateMethodOptions,
          disabled: isDefaultTemplate,
        },
        itemUpdateConfig: {
          showCondition: [
            {
              fieldKey: 'templateScheme',
              fieldValue: [TemplateSchemeEnum.StepPrice],
            },
          ],
        },
      },
      {
        formItemProps: {
          label: '运费计算',
          className: 'bg-fill-quaternary pb-sm pr-sm',
        },
        itemUpdateConfig: {
          showCondition: [
            {
              fieldKey: 'templateScheme',
              fieldValue: [TemplateSchemeEnum.StepPrice],
            },
          ],
        },
        renderFormItem: () => (
          <FareCalculate
            disabled={isDefaultTemplate}
            mockCalculateFn={fareTemplateCalculate}
          />
        ),
      },
      {
        formItemProps: {
          label: '满足条件包邮',
        },
        itemUpdateConfig: {
          showCondition: [
            {
              fieldKey: 'templateScheme',
              fieldValue: [TemplateSchemeEnum.StepPrice],
            },
          ],
        },
        renderFormItem: () => <FareFreeShip disabled={isDefaultTemplate} />,
      },
      {
        formItemProps: {
          label: '限售地区',
        },
        renderFormItem: () => <FareLimitRegion disabled={isDefaultTemplate} />,
      },
    ],
    [form, isDefaultTemplate],
  );

  const configList: FormItemConfigDTO[] = useMemo(() => {
    switch (templateType) {
      case TemplateTypeEnum.Distributor:
        return [
          ...baseConfigList,
          {
            formItemProps: {
              label: '指定分销商',
              name: 'distributorIdList',
              required: type === 'add',
              rules:
                type === 'edit'
                  ? undefined
                  : [
                      {
                        required: true,
                        type: 'array',
                        message: '请选择分销商',
                      },
                    ],
            },
            renderFormItem: () => (
              <DistributorData
                type={type}
                templateType={templateType}
                id={id}
              />
            ),
          },
        ];

      case TemplateTypeEnum.DistributorAndPlatform:
        return [
          ...baseConfigList,
          {
            formItemProps: {
              label: '关联平台资料',
              name: 'platformDataIdList',
              required: type === 'add',
              rules:
                type === 'edit'
                  ? undefined
                  : [
                      {
                        required: true,
                        type: 'array',
                        message: '请关联平台资料',
                      },
                    ],
            },
            renderFormItem: () => (
              <PlatformData
                type={type}
                templateType={templateType}
                id={id}
                disabled={isDefaultTemplate}
              />
            ),
          },
          {
            formItemProps: {
              label: '指定分销商',
              name: 'distributorIdList',
              required: type === 'add',
              rules:
                type === 'edit'
                  ? undefined
                  : [
                      {
                        required: true,
                        type: 'array',
                        message: '请选择分销商',
                      },
                    ],
            },
            renderFormItem: () => (
              <DistributorData
                type={type}
                templateType={templateType}
                id={id}
              />
            ),
          },
        ];
      default:
        return [
          ...baseConfigList,
          {
            formItemProps: {
              label: '关联平台资料',
              name: 'platformDataIdList',
            },
            renderFormItem: () => (
              <PlatformData
                type={type}
                templateType={templateType}
                id={id}
                disabled={isDefaultTemplate}
              />
            ),
          },
        ];
    }
  }, [baseConfigList, id, isDefaultTemplate, templateType, type]);

  return (
    <Flex vertical className="h-full w-full bg-white">
      {!isLoading ? (
        <>
          <Form
            form={form}
            id="1732794231984"
            className="h-0 w-full flex-1 overflow-y-auto !p-sm"
            autoFocusField
            labelCol={{ flex: `${LABEL_WIDTH}px` }}
            initialValues={initialValues}
          >
            <ConfigForm proportion={1} isShowAll list={configList} />
          </Form>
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
              loading={isSaving || isUpdating}
              disabled={type === 'edit' ? !initialValues : false}
              onClick={handleSave}
            >
              保存
            </Button>
          </Flex>
        </>
      ) : (
        <Spin className="flex h-full w-full items-center justify-center" />
      )}
    </Flex>
  );
};
