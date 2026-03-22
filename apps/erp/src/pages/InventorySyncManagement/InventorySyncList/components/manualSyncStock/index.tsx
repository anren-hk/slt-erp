/*
 * @description: 手工同步库存
 * @lastModify: 2024/12/17 11:09
 */
import React, { useState } from 'react';
import { net } from '@slt/net';
import {
  Flex,
  Form,
  Typography,
  Button,
  Modal,
  msgSuccess,
  Radio,
  Space,
  ApiSelect,
  Row,
  Col,
} from '@slt/base-ui';
import { basicQueryShopList, stockManualSync } from '@slt/services';
import type { CommonRecord } from '@slt/base-utils';
import type { TableSelectedData } from '@slt/biz-ui';

type Props = {
  getCheckedRows?: (
    isSingle?: boolean,
  ) => TableSelectedData<CommonRecord> | undefined;

  onReload?: () => void;
};

const ManualSyncStock: React.FC<Props> = (props: Props) => {
  const { getCheckedRows, onReload } = props;
  const [form] = Form.useForm();
  const [selectRowKeyIds, setSelectRowKeyIds] = useState<string[]>([]);
  const [manualSync, setManSync] = useState<number>(0);

  const handleInit = async () => {
    setSelectRowKeyIds([]);
    form.resetFields();
    const selectRows = getCheckedRows?.()?.selectedRows?.map(
      (el) => el?.platformSkuId,
    );
    if (selectRows && selectRows?.length > 0) {
      setSelectRowKeyIds(selectRows);
      setManSync(0);
      form.setFieldsValue({
        manualSync: 0,
      });
      return true;
    } else {
      setManSync(1);
      form.setFieldsValue({
        manualSync: 1,
      });
      return true;
    }
  };
  return (
    <Modal
      title="手工同步库存"
      type="edit"
      size="m"
      trigger={<Button authId="991">手工同步库存</Button>}
      onBeforeTrigger={handleInit}
      onOk={(cb: () => void) => {
        form.validateFields().then(async (res: any) => {
          const params: Record<string, string | string[]> = {};
          if (res.manualSync === 1 && res.shopId) {
            params.shopId = res.shopId;
          }
          if (res.manualSync === 0 && selectRowKeyIds.length > 0) {
            params.platformSkuIds = selectRowKeyIds;
          }

          const response = await net.fetch(stockManualSync(params));

          if (response.success) {
            msgSuccess('手工同步库存成功');
            cb();
            onReload?.();
          }
        });
      }}
    >
      <Flex>
        <Form form={form} enableUnsavedWarning={false}>
          <Form.Item
            rules={[{ required: true, message: '请选择卖家备注' }]}
            htmlFor="undefined"
            name="manualSync"
            style={{ marginBottom: 4 }}
          >
            <Radio.Group onChange={(e) => setManSync(e.target.value)}>
              <Space direction="vertical">
                <Radio value={0} disabled={selectRowKeyIds.length === 0}>
                  选中商品同步
                  <Typography.Text className="text-error-text-active">
                    （{selectRowKeyIds?.length}）
                  </Typography.Text>
                </Radio>
                <Flex align="center">
                  <Radio value={1} onClick={(e) => e.stopPropagation()}>
                    <Flex align="center" onClick={(e) => e.stopPropagation()}>
                      <Typography.Text>整店商品同步</Typography.Text>
                      {/**店铺 */}
                    </Flex>
                  </Radio>
                  {manualSync === 1 ? (
                    <Form.Item
                      name="shopId"
                      className="mb-[0] ml-[4px] w-[150px] pb-0"
                    >
                      <ApiSelect
                        onClick={(e) => e.stopPropagation()}
                        maxTagCount={1}
                        request={basicQueryShopList}
                        params={{ enabled: 1 }}
                        fieldNames={{
                          label: 'shopName',
                          value: 'id',
                          searchKey: 'shopName',
                        }}
                        placeholder="请选择"
                      />
                    </Form.Item>
                  ) : null}
                </Flex>

                <Form.Item label=" " className="text-text-tertiary">
                  说明：选中店铺下开启自动同步库存且商品信息中开启库存同步的商品才会执行同步
                </Form.Item>
              </Space>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Flex>
    </Modal>
  );
};

export default ManualSyncStock;
