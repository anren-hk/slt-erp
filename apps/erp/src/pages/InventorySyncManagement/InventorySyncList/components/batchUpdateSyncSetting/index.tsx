/*
 * @description: 批量修改库存设置
 * @lastModify: 2024/12/17 11:09
 */
import React, { useState } from 'react';
import { net } from '@slt/net';
import {
  Flex,
  Form,
  Typography,
  Modal,
  msgSuccess,
  Radio,
  Button,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { TableSelectedData } from '@slt/biz-ui';
import { stockSyncBatchUpdate } from '@slt/services';
import { batchUpdateContentOptions } from './constant';

type Props = {
  getCheckedRows?: (
    isSingle?: boolean,
  ) => TableSelectedData<CommonRecord> | undefined;

  onReload?: () => void;
  total?: number;
  queryParams?: Record<string, any>;
};

const BatchUpdateSyncSetting: React.FC<Props> = (props: Props) => {
  const { getCheckedRows, onReload, total, queryParams } = props;
  const [form] = Form.useForm();
  const [selectRowKeyIds, setSelectRowKeyIds] = useState<string[]>([]);

  const handleInit = async () => {
    setSelectRowKeyIds([]);
    form.resetFields();
    const selectRows = getCheckedRows?.()?.selectedRows?.map(
      (el) => el?.platformSkuId,
    );
    if (selectRows && selectRows?.length > 0) {
      form.setFieldsValue({
        handleRange: 0,
        autoSync: -1,
        autoCreate: -1,
      });
      setSelectRowKeyIds(selectRows);
      return true;
    } else {
      form.setFieldsValue({
        handleRange: 1,
        autoSync: -1,
        autoCreate: -1,
      });
      return true;
    }
  };
  return (
    <Modal
      title="批量修改同步设置"
      type="edit"
      size="m"
      trigger={<Button authId="992">批量修改</Button>}
      onBeforeTrigger={handleInit}
      onOk={(cb: () => void) => {
        form.validateFields().then(async (res: any) => {
          const params: Record<string, any> = {};
          if (res.autoSync !== -1) {
            params.autoSync = Boolean(Number(res.autoSync));
          }
          if (res.autoCreate !== -1) {
            params.autoCreate = Boolean(Number(res.autoCreate));
          }
          if (res.handleRange === 1) {
            params.itemQuery = queryParams;
          } else {
            params.platformSkuIds = selectRowKeyIds;
          }

          const response = await net.fetch(stockSyncBatchUpdate(params as any));

          if (response.success) {
            msgSuccess('批量修改同步设置成功');
            cb();
            onReload?.();
          }
        });
      }}
    >
      <Flex>
        <Form form={form} enableUnsavedWarning={false} layout="horizontal">
          <Form.Item
            initialValue={1}
            layout="vertical"
            label="1、请选择要执行操作的数据范围"
            style={{ marginBottom: 4 }}
          />
          <Form.Item className="ml-[10px]" name="handleRange">
            <Radio.Group>
              <Radio value={0} disabled={selectRowKeyIds?.length === 0}>
                选中商品同步
                <Typography.Text className="text-error-text-active">
                  （{selectRowKeyIds?.length}）
                </Typography.Text>
              </Radio>
              <Radio value={1}>
                <Flex align="center">
                  <Typography.Text>
                    符合当前查询条件的所有商品{' '}
                    <Typography.Text className="text-error-text-active">
                      （{total || 0}）
                    </Typography.Text>
                  </Typography.Text>
                </Flex>
              </Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            name="updateContent"
            layout="vertical"
            rules={[{ required: true, message: '请选择卖家备注' }]}
            initialValue={1}
            label="2、请设置需要批量修改的内容"
            labelAlign="left"
            htmlFor={undefined}
            style={{ marginBottom: 4 }}
          />
          <Form.Item
            label="自动同步库存"
            name="autoSync"
            className="mb-[4px] ml-[10px]"
          >
            <Radio.Group options={batchUpdateContentOptions} />
          </Form.Item>
          <Form.Item label="自动上架" name="autoCreate" className="ml-[10px]">
            <Radio.Group
              onChange={(e) => e.stopPropagation()}
              options={batchUpdateContentOptions}
            />
          </Form.Item>
        </Form>
      </Flex>
    </Modal>
  );
};

export default BatchUpdateSyncSetting;
