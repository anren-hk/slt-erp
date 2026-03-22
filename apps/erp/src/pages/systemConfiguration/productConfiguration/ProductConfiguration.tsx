import {
  Flex,
  Switch,
  Typography,
  Button,
  Form,
  Partition,
  msgSuccess,
  Checkbox,
  msgWarn,
  Condition,
} from '@slt/base-ui';
import {
  basicGoodsChangeConfigSelect,
  basicGoodsChangeConfigSyncQueryConfigByType,
  basicGoodsChangeConfigSyncSaveUpdate,
  type GoodsChangeConfigSyncSaveOrUpdateParams,
  type GoodsChangeConfigUpdateParams,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import {
  GoodsInfoSyncConfigField,
  GoodsInfoSyncConfigType,
  isSubset,
} from '@slt/utils';
import { type ProductConfigFormValues } from './type';
import { useCallback, useEffect } from 'react';
import { enumTransformArray, type CommonRecord } from '@slt/base-utils';
import { useSystemConfigurationContext } from '../PageContext';

const allSyncFields = Object.values(GoodsInfoSyncConfigField);

function ProductConfiguration() {
  const [form] = Form.useForm<ProductConfigFormValues>();
  const autoSync = Form.useWatch('autoSync', form);
  const { showSaveBtn } = useSystemConfigurationContext();
  const {
    mutate: echoGoodsConfig,
    data: goodsConfigRes,
    isMutating: echoGoodsConfigLoading,
  } = useMutation(basicGoodsChangeConfigSelect);
  const {
    mutate: echoSyncConfig,
    data: syncConfigRes,
    isMutating: echoSyncConfigLoading,
  } = useMutation(basicGoodsChangeConfigSyncQueryConfigByType);

  const {
    mutate: goodsChangeConfigSyncSaveUpdate,
    isMutating: saveGoodsChangeConfigSyncSaveUpdateLoading,
  } = useMutation(basicGoodsChangeConfigSyncSaveUpdate);

  const handleEchoConfig = useCallback(async () => {
    const resList = await Promise.all([
      echoGoodsConfig(),
      echoSyncConfig(GoodsInfoSyncConfigType['商品']),
    ]);

    const [goodsConfRes, syncConfRes] = resList;
    if (goodsConfRes.success && syncConfRes.success) {
      // 同步资料字段默认全选
      const autoSyncFields = allSyncFields.filter(
        (r) => !syncConfRes?.data || !!syncConfRes.data?.[r],
      );

      form.setFieldsValue({
        ...goodsConfRes?.data,
        autoSyncFields,
        autoSync: !!syncConfRes?.data?.enable,
      });
    }
  }, [form, echoGoodsConfig, echoSyncConfig]);

  useEffect(() => {
    handleEchoConfig();
  }, [handleEchoConfig]);

  const handleIsSame = useCallback(
    (values: ProductConfigFormValues) => {
      const { autoSync, autoSyncFields = [], ...rest } = values;
      const newValues: CommonRecord = {
        ...rest,
        enable: Number(autoSync),
      };
      allSyncFields.forEach((field) => {
        newValues[field] = autoSyncFields.includes(field);
      });
      const oldValues = { ...goodsConfigRes?.data, ...syncConfigRes?.data };

      return isSubset(oldValues, newValues);
    },
    [goodsConfigRes, syncConfigRes],
  );

  const onFinish = useCallback(
    async (values: ProductConfigFormValues) => {
      const isSame = handleIsSame(values);
      if (isSame) {
        msgWarn('请勿重复保存');
        return;
      }

      const { autoSync, autoSyncFields = [], ...rest } = values;
      const configParams: GoodsChangeConfigUpdateParams = {
        ...rest,
        id: goodsConfigRes?.data?.id,
      };
      const syncConfigParams: GoodsChangeConfigSyncSaveOrUpdateParams = {
        id: syncConfigRes?.data?.id,
        enable: autoSync ? 1 : 0,
        type: GoodsInfoSyncConfigType['商品'],
      };
      if (autoSync) {
        allSyncFields.forEach((field) => {
          syncConfigParams[field] = autoSyncFields.includes(field);
        });
      }

      const resList = await goodsChangeConfigSyncSaveUpdate({
        goodsChangeConfigVO: configParams,
        goodsSyncConfigRequest: syncConfigParams,
      });
      if (resList?.success) {
        msgSuccess('保存成功');
        handleEchoConfig();
      } else {
        form.resetFields();
      }
    },
    [
      handleIsSame,
      goodsConfigRes?.data?.id,
      syncConfigRes?.data?.id,
      goodsChangeConfigSyncSaveUpdate,
      handleEchoConfig,
      form,
    ],
  );

  return (
    <Flex className="h-full min-h-[300px] w-full" vertical>
      <>
        <Form
          form={form}
          enableUnsavedWarning={false}
          loading={echoGoodsConfigLoading || echoSyncConfigLoading}
          onFinish={(value) => {
            onFinish(value);
          }}
        >
          <Partition title="商品配置">
            <Flex align="center" gap={8}>
              <Form.Item name="autoUpdate" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Typography.Text className="mb-lg">
                书链通官方标品更新后自动更新我的商品
              </Typography.Text>
              <Typography.Text type="secondary" className="mb-lg">
                开启后，若商品引用的书链通官方标品发生变更，同步更新我的商品的图书关键属性、其他属性所有字段
              </Typography.Text>
            </Flex>
            <Flex align="center" gap={8}>
              <Form.Item name="autoReference" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Typography.Text className="mb-lg">
                准图书类商品有可引用的书链通官方标品时自动引用
              </Typography.Text>
              <Typography.Text type="secondary" className="mb-lg">
                开启后、若按ISBN或商品编码检测到准图书类商品有可引用的官方标品，自动引用并更新商品的关键属性、其他属性所有字段；商品类型变更为图书类
              </Typography.Text>
            </Flex>

            <Flex vertical gap={12}>
              <Flex align="center" gap={8}>
                <Form.Item
                  name="autoSync"
                  valuePropName="checked"
                  style={{ marginBottom: 0 }}
                >
                  <Switch />
                </Form.Item>
                <Typography.Text>
                  商品信息修改后自动更新关联的平台铺货资料
                </Typography.Text>
                <Typography.Text type="secondary">
                  开启后，商品/自有组合修改后会根据配置的更新项自动更新关联的平台铺货资料，价格相关字段是默认同步的，不需要操作
                </Typography.Text>
              </Flex>
              <Form.Item name="autoSyncFields">
                <Checkbox.Group
                  disabled={!autoSync}
                  className="pl-xxl"
                  options={enumTransformArray(GoodsInfoSyncConfigField)}
                />
              </Form.Item>
            </Flex>
          </Partition>
          <Condition visible={showSaveBtn}>
            <Form.Item>
              <Button
                className="ml-sm"
                type="primary"
                htmlType="submit"
                loading={saveGoodsChangeConfigSyncSaveUpdateLoading}
              >
                保存
              </Button>
            </Form.Item>
          </Condition>
        </Form>
      </>
    </Flex>
  );
}

export default ProductConfiguration;
