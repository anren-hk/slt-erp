/***
 * @description 仓库同步规则新增弹窗
 *
 */
import {
  Modal,
  Typography,
  Form,
  Button,
  ConfigForm,
  Spin,
  Flex,
  Divider,
  Tag,
  Partition,
  Checkbox,
  Input,
  InputNumber,
} from '@slt/base-ui';
import { useCallback } from 'react';
import { useStyles } from './inventorySync.styles';
import { useFormConfig } from './useFormConfig';

import { useInventorySyncLogic } from './useInventorySyncLogic';

const Text = Typography.Text;
interface IProps {
  type: 'edit' | 'add';
  id?: string;
  reload?: () => void;
  authId?: string;
}

export const AddInventorySyncRuleModal = (props: IProps) => {
  const { type, id, reload, authId } = props;
  const { handleStockRulesSaveOrUpdate, formatFormData, form, detailLoading } =
    useInventorySyncLogic({ id, type });
  const { styles } = useStyles();
  const {
    getInventoryBaseInfoConfigs,
    getInventoryValueRangeConfigs,
    getInventoryGoodsConfigs,
  } = useFormConfig();
  const handleInit = useCallback(async () => {
    /***如果是新增则初始化表单数据 */
    form.resetFields();
    if (type === 'add') {
      await form.setFieldsValue({
        stockSyncPercent: 100,
        stockSyncFixed: 0,
        stockSyncPercentPre: 100,
        stockSyncFixedPre: 0,
        enable: true,
      });
    } else {
      formatFormData();
    }
    return true;
  }, [form, type, formatFormData]);
  return (
    <Modal
      title={props.type === 'edit' ? '编辑同步规则' : '新增同步规则'}
      type="edit"
      size="xxl"
      confirmLoading={detailLoading}
      trigger={
        <Typography.Link authId={authId}>
          {type === 'add' ? '新增同步规则' : '编辑'}
        </Typography.Link>
      }
      onBeforeTrigger={() => handleInit()}
      onOk={(cb: () => void) => {
        form.validateFields().then(async (values) => {
          const res = await handleStockRulesSaveOrUpdate(values);
          if (res) {
            cb();
            reload?.();
          }
        });
      }}
    >
      <Spin spinning={detailLoading}>
        <Form
          enableUnsavedWarning={false}
          className={styles.formContainer}
          labelWidth={88}
          form={form}
        >
          <Partition title="规则基本信息">
            <ConfigForm
              list={getInventoryBaseInfoConfigs()}
              isShowAll
              proportion={1}
            />
          </Partition>
          <Partition title="库存同步取值范围">
            <ConfigForm
              list={getInventoryValueRangeConfigs(form)}
              isShowAll
              proportion={1}
            />
          </Partition>
          <Partition title="同步库存计算配置">
            <Form.Item
              label={
                <Flex className="h-full" align="center">
                  同步比例
                </Flex>
              }
              className="m-0 pb-0"
            >
              <Flex gap={4} align="center" className="relative bottom-[4px]">
                <Text>可销库存</Text>
                <Text>*</Text>
                <Text>
                  <Form.Item name="stockSyncPercent">
                    <InputNumber min={0} max={99999} className="w-[50px]" />
                  </Form.Item>
                </Text>
                <Text>%</Text>
                <Text> +</Text>
                <Text>
                  <Form.Item name="stockSyncFixed">
                    <InputNumber
                      min={-99999}
                      max={99999}
                      className="w-[50px]"
                    />
                  </Form.Item>
                </Text>
                {/* <Text>%</Text> */}
              </Flex>
              <Form.Item label=" " className="text-text-tertiary">
                默认同步库存=商品库存数*同步百分比+固定值
              </Form.Item>
            </Form.Item>

            <Form.Item label="其他配置" className="m-0">
              <Flex gap={4} align="center" className="relative bottom-[4px]">
                <Text>商品库存数小于等于</Text>
                <Form.Item name="stockSyncMin">
                  <InputNumber
                    min={0}
                    max={100}
                    className="mr-[4px] w-[50px]"
                  />
                </Form.Item>
                <Text>，同步库存为0</Text>
              </Flex>
            </Form.Item>
            <Form.Item label=" ">
              <Flex gap={4} align="center">
                <Form.Item name="syncPre" valuePropName="checked">
                  <Checkbox className="mr-[4px] mt-[8px]" />
                </Form.Item>
                <Text>同步库存至预售平台</Text>
              </Flex>
            </Form.Item>
            <Form.Item label=" ">
              <Flex
                gap={4}
                align="center"
                className="position-relative bottom-4"
              >
                <Text>预售商品库存=可销库存</Text>
                <Text>*</Text>
                <Form.Item name="stockSyncPercentPre">
                  <InputNumber min={0} className="mr-[4px] w-[50px]" />
                </Form.Item>
                <Text>%</Text>
                <Text>+</Text>
                <Form.Item name="stockSyncFixedPre">
                  <InputNumber className="w-[50px]" />
                </Form.Item>
              </Flex>
            </Form.Item>
          </Partition>
          <Partition title="同步商品范围">
            <ConfigForm
              list={getInventoryGoodsConfigs()}
              isShowAll
              proportion={1}
            />
          </Partition>
        </Form>
      </Spin>
    </Modal>
  );
};
