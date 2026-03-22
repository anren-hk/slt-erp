import {
  Button,
  Flex,
  Form,
  Modal,
  msgSuccess,
  Partition,
  Radio,
  Typography,
} from '@slt/base-ui';
import { net } from '@slt/net';
import {
  bmsMarketCommonSearchSortInfo,
  bmsMarketCommonSearchSortSetting,
} from '@slt/services';
import type { MouseEventHandler } from 'react';

export const MarketGoodsOrderRuleModal = ({
  reloadTable,
}: {
  reloadTable: () => void;
}) => {
  const [form] = Form.useForm<{
    numLatitudeType?: number;
    timeLatitudeType: number;
  }>();

  const handleOk = async (cb?: () => void) => {
    const { numLatitudeType, timeLatitudeType } = form.getFieldsValue();
    const res = await net.fetch(
      bmsMarketCommonSearchSortSetting({ numLatitudeType, timeLatitudeType }),
    );
    if (res.success) {
      msgSuccess('设置成功');
      reloadTable?.();
      cb?.();
    }
  };

  const handleBeforeTrigger = async () => {
    const res = await net.fetch(bmsMarketCommonSearchSortInfo());
    if (res.success) {
      form.setFieldsValue({
        numLatitudeType: res.data?.numLatitudeType,
        timeLatitudeType: res.data?.timeLatitudeType,
      });
    }

    return true;
  };

  const handleRadioClick: MouseEventHandler<HTMLElement> = (e) => {
    // 和当前form的值对比，如果相同则将numLatitudeType反选
    if (e.target?.value === form.getFieldValue('numLatitudeType') + '') {
      form.setFieldsValue({
        numLatitudeType: undefined,
      });
    }
  };

  return (
    <Modal
      title="商品排序设置"
      type="edit"
      trigger={<Button authId="2165">商品排序设置</Button>}
      onOk={handleOk}
      onBeforeTrigger={handleBeforeTrigger}
    >
      <Form
        initialValues={{ timeLatitudeType: undefined }}
        enableUnsavedWarning={false}
        form={form}
      >
        <Typography.Text type="secondary">
          排序规则应用在「选品市场首页」和「商品搜索结果页面-综合排序」，仅针对没有置顶的商品生效
        </Typography.Text>
        <Partition
          title={
            <>
              <span>数量维度</span>
              <Typography.Text type="secondary">（非必选）</Typography.Text>
            </>
          }
        >
          <Form.Item label="" name="numLatitudeType">
            <Radio.Group
              style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
            >
              <Radio onClick={handleRadioClick} value={1}>
                商品主图数量：由高到低
              </Radio>
              <Radio onClick={handleRadioClick} value={2}>
                商品详情图数量：由高到低
              </Radio>
              <Radio onClick={handleRadioClick} value={3}>
                商品主图+详情图数量：由高到低
              </Radio>
              <Radio onClick={handleRadioClick} value={4}>
                被选品次数：由高到低
              </Radio>
            </Radio.Group>
          </Form.Item>
        </Partition>
        <Partition
          title={
            <>
              <span>时间维度</span>
              <Typography.Text type="secondary">（必选一种）</Typography.Text>
            </>
          }
        >
          <Form.Item label="" name="timeLatitudeType">
            <Radio.Group>
              <Flex vertical gap={16}>
                <Radio value={1}>上架时间倒序</Radio>
                <Radio value={2}>上架时间正序</Radio>
              </Flex>
            </Radio.Group>
          </Form.Item>
        </Partition>
      </Form>
    </Modal>
  );
};
