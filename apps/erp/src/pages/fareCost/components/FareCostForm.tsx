import { useMemo } from 'react';
import { isEmpty } from 'lodash-es';
import { FareCalculate } from '@/components/biz';
import { CalculateMethodEnum, calculateMethodOptions } from '@/constants/fare';
import { useActions } from '@/store/system';
import {
  Button,
  ConfigForm,
  Flex,
  Form,
  message,
  msgWarn,
  Spin,
} from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  addFareCostTemplate,
  basicWarehouseSelectInput,
  editFareCostTemplate,
  fareCostTemplateCalculate,
  queryFareCostTemplate,
  tmsUserLogisticsSelectList,
  type AddFareCostTemplateParams,
  type PriceItem,
  type RegionItem,
  type RegionPriceItem,
} from '@slt/services';

const LABEL_WIDTH = 100;

interface Props {
  type: 'add' | 'edit';
  id?: string;
}

export const FareCostForm = ({ type, id }: Props) => {
  const { data: detail, isLoading } = useQuery(
    queryFareCostTemplate({ id: id! }),
    {
      queryOptions: {
        enabled: type === 'edit' && !!id,
      },
    },
  );

  const initialValues = useMemo(() => {
    if (type === 'edit' && detail) {
      const {
        templateName,
        calculateMethod,
        logisticsList,
        warehouseList,
        regionPriceList,
      } = detail;

      const warehouses = warehouseList.map((item) => ({
        label: item.warehouseName,
        value: item.warehouseId,
      }));

      const logistics = logisticsList.map((item) => ({
        label: item.userLogisticsName,
        value: item.userLogisticsId,
      }));

      const defaultFare = regionPriceList.find((item) => item.preset);
      const fareCalculate = regionPriceList.filter((item) => !item.preset);

      const { firstWeight, firstFare, renewWeight, renewFare } =
        defaultFare?.priceList?.[0] ?? {};

      const data = {
        templateName,
        calculateMethod,
        logisticsList: logistics,
        warehouseList: warehouses,
        defaultFare: {
          firstWeight: Number(firstWeight),
          firstFare: Number(firstFare),
          renewWeight: Number(renewWeight),
          renewFare: Number(renewFare),
        },
        fareCalculate: fareCalculate.map((item) => ({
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
      };

      return data;
    }
  }, [type, detail]);

  const [form] = Form.useForm();

  const { mutate: save, isMutating: isSaving } =
    useMutation(addFareCostTemplate);
  const { mutate: update, isMutating: isUpdating } =
    useMutation(editFareCostTemplate);

  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();

  const handleSave = () => {
    void form.validateFields().then(async (values: any) => {
      const {
        fareCalculate,
        defaultFare,
        logisticsList,
        warehouseList,
        ...rest
      } = values;

      const result = fareCalculate?.find((item) => isEmpty(item.regionList));
      if (fareCalculate?.length && result) {
        msgWarn('请选择指定地区');
        return;
      }

      const regionPriceList: RegionPriceItem[] = [
        {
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
        },
      ];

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

      const params: AddFareCostTemplateParams = {
        ...rest,
        warehouseList: warehouseList.map((item: any) => ({
          warehouseId: item.value,
          warehouseName: item.label,
        })),
        logisticsList: logisticsList.map((item: any) => ({
          userLogisticsId: item.value,
          userLogisticsName: item.label,
        })),
        regionPriceList,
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
            <ConfigForm
              proportion={1}
              isShowAll
              list={[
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
                  },
                  colProps: {
                    span: 6,
                  },
                },
                {
                  type: 'warehouseSelect',
                  formItemProps: {
                    label: '发货仓库',
                    name: 'warehouseList',
                    rules: [
                      {
                        required: true,
                        message: '请选择发货仓库',
                      },
                    ],
                  },
                  fieldProps: {
                    mode: 'multiple',
                    labelInValue: true,
                    request: basicWarehouseSelectInput,
                    params: { enable: true },
                  },
                  colProps: {
                    span: 6,
                  },
                },
                {
                  type: 'logisticsCompanySelect',
                  formItemProps: {
                    label: '物流公司',
                    name: 'logisticsList',
                    rules: [
                      {
                        required: true,
                        message: '请选择物流公司',
                      },
                    ],
                  },
                  fieldProps: {
                    mode: 'multiple',
                    labelInValue: true,
                    request: tmsUserLogisticsSelectList,
                  },
                  colProps: {
                    span: 6,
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
                    initialValue:
                      CalculateMethodEnum.FirstWeightPlusContinueWeight,
                  },
                  fieldProps: {
                    options: calculateMethodOptions,
                  },
                },
                {
                  formItemProps: {
                    label: '运费计算',
                    className: 'bg-fill-quaternary pb-sm pr-sm',
                  },
                  renderFormItem: () => (
                    <FareCalculate
                      mockCalculateFn={fareCostTemplateCalculate}
                    />
                  ),
                },
              ]}
            />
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
