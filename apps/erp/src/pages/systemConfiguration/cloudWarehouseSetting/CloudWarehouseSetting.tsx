import { useMemo } from 'react';
import {
  useDesignToken,
  Flex,
  Switch,
  Typography,
  Button,
  Form,
  type FormProps,
  Partition,
  FullSpin,
  msgSuccess,
  Condition,
} from '@slt/base-ui';
import {
  basicWarehouseSelectInput,
  hubQimenConfigQuery,
  hubQimenConfigSave,
} from '@slt/services';
import { useMutation, useQuery } from '@slt/net-query';
import { WarehouseSelect } from '@/components/biz';
import { parseJSON } from '@slt/base-utils';
import { useSystemConfigurationContext } from '../PageContext';

export const CloudWarehouseSetting = () => {
  const { mutate: saveConfig, isMutating } = useMutation(hubQimenConfigSave);
  const { showSaveBtn } = useSystemConfigurationContext();
  const [form] = Form.useForm();
  const token = useDesignToken();

  const isEnable = Form.useWatch('isEnable', form);

  const {
    data: cloudWarehouseSettingData = {},
    isLoading,
    reload,
  } = useQuery(hubQimenConfigQuery('warehouse_owner_multi'));

  const onFinish: FormProps['onFinish'] = async (values) => {
    const { isEnable, warehouseInfo = [] } = values;

    const params = {
      isEnable: Number(isEnable),
      confKey: 'warehouse_owner_multi',
      confValue: JSON.stringify(
        warehouseInfo?.map((item: { label: string; value: string }) => {
          return {
            warehouseName: item.label,
            warehouseId: item.value,
          };
        }) || [],
      ),
    };

    const res = await saveConfig(params);
    if (res.success) {
      msgSuccess('保存成功');
      reload();
    }
  };

  const initialValues = useMemo(() => {
    const list = parseJSON<{ warehouseId: string; warehouseName: string }[]>(
      cloudWarehouseSettingData?.confValue,
      'array',
    );
    return {
      isEnable: Boolean(cloudWarehouseSettingData?.isEnable || 0),
      warehouseInfo: list?.map((item) => {
        return {
          label: item?.warehouseName,
          value: item?.warehouseId,
        };
      }),
    };
  }, [
    cloudWarehouseSettingData?.confValue,
    cloudWarehouseSettingData?.isEnable,
  ]);

  return (
    <Flex className="h-full min-h-[300px] w-full" vertical>
      {initialValues && !isLoading ? (
        <Form
          form={form}
          enableUnsavedWarning={false}
          onFinish={onFinish}
          initialValues={initialValues}
        >
          <Partition title="云仓设置">
            <Flex className="mb-base bg-fill-secondary px-xs py-xxs text-base text-text-secondary">
              云仓业务配置
            </Flex>
            <Flex>
              <Form.Item name="isEnable" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Flex className="ml-xs pt-xxs">
                <Typography.Text>允许一仓多货主</Typography.Text>
                <Typography.Text
                  className="ml-xs"
                  style={{ color: token.colorTextDescription }}
                >
                  开启后，一个仓库允许添加多个货主。
                </Typography.Text>
              </Flex>
            </Flex>
            {isEnable ? (
              <Flex className="ml-xxl">
                <Form.Item
                  label="开通仓库"
                  name="warehouseInfo"
                  rules={[
                    {
                      required: isEnable,
                      message: '开启允许一仓多货主参数，请至少选择一个仓库',
                    },
                  ]}
                >
                  <WarehouseSelect
                    style={{ width: 300 }}
                    placeholder="请选择开通仓库"
                    mode="multiple"
                    maxTagCount={1}
                    request={basicWarehouseSelectInput}
                    params={{ enable: true }}
                    labelInValue
                  />
                </Form.Item>
              </Flex>
            ) : null}
          </Partition>
          <Condition visible={showSaveBtn}>
            <Form.Item>
              <Button
                className="ml-sm"
                type="primary"
                htmlType="submit"
                loading={isMutating}
              >
                保存
              </Button>
            </Form.Item>
          </Condition>
        </Form>
      ) : (
        <FullSpin spinning />
      )}
    </Flex>
  );
};
