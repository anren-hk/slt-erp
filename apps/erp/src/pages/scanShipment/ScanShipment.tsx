import {
  Button,
  Condition,
  Divider,
  DownOutlined,
  Flex,
  Form,
  Input,
  Select,
  Table,
  Typography,
  UpOutlined,
} from '@slt/base-ui';
import { SCAN_SHIPMENT_AUDIO_ID, useScanShipment } from './useScanShipment';
import { useMemo } from 'react';
import { getColumns } from './columns';
import { ImportShipmentModal } from './components/importShipmentModal/ImportShipmentModal';
import { PLACEHOLDER, PromptToneEnum } from '@slt/utils';
import { ImportBusinessType } from '@slt/biz-ui';

/**
 * @name 销售-订单发货-扫描发货
 */
const ScanShipment = () => {
  const {
    form,
    confExpand,
    logisticsNoInputRef,
    loading,
    dataSource,
    audioRef,
    shipmentStatus,
    onAudioPlayEnded,
    handleExpandConfig,
    handleShipment,
  } = useScanShipment();

  const columns = useMemo(() => getColumns(), []);

  const { statusText, statusColor } = useMemo(() => {
    // 未开始扫描发货
    let statusText = PLACEHOLDER;
    let statusColor = 'border-primary-border bg-primary-bg text-primary';

    if (shipmentStatus === true) {
      // 发货成功
      statusText = '成功';
      statusColor = 'border-success-border bg-success-bg text-success';
    } else if (typeof shipmentStatus === 'string') {
      // 发货失败
      statusText = '失败';
      statusColor = 'border-error-border-hover bg-error-bg text-red';
    }

    return { statusText, statusColor };
  }, [shipmentStatus]);

  return (
    <Flex gap={8} className="h-full w-full pt-xs">
      <audio
        ref={audioRef}
        id={SCAN_SHIPMENT_AUDIO_ID}
        onEnded={onAudioPlayEnded}
      />
      <Flex vertical className="h-full w-[300px] bg-white px-base py-sm">
        <Form enableUnsavedWarning={false} layout="vertical" form={form}>
          <Flex vertical>
            <Form.Item label="物流单号" name="logisticsNo" className="mb-sm">
              <Input
                ref={logisticsNoInputRef}
                autoFocus
                size="large"
                placeholder="请扫描物流单号"
                autoComplete="off"
                disabled={loading}
                onPressEnter={handleShipment}
              />
            </Form.Item>

            <Flex justify="flex-end">
              <Button type="primary" loading={loading} onClick={handleShipment}>
                确定发货
              </Button>
            </Flex>
            <Flex
              justify="center"
              align="center"
              className={`mt-sm h-[60px] border border-dashed text-[20px] font-strong ${statusColor}`}
            >
              {statusText}
            </Flex>
            <Condition visible={typeof shipmentStatus === 'string'}>
              <Typography.Text type="danger" className="mt-xs">
                失败原因：{shipmentStatus}
              </Typography.Text>
            </Condition>
          </Flex>
          <Divider className="mb-sm" />
          <Flex vertical flex={1}>
            <Flex justify="space-between" align="center">
              <Typography.Title level={4} className="!mb-0">
                发货设置
              </Typography.Title>
              <span
                className="cursor-pointer text-lg text-text-secondary"
                onClick={handleExpandConfig}
              >
                {confExpand ? <DownOutlined /> : <UpOutlined />}
              </span>
            </Flex>
            <Flex vertical flex={1} justify="space-between" className="pb-sm">
              <Condition visible={confExpand}>
                <Form.Item
                  label="验货通过提示音"
                  name="promptSound"
                  className="mt-sm"
                  initialValue={PromptToneEnum['通过']}
                >
                  <Select
                    placeholder="请选择"
                    options={[
                      { label: '叮叮声', value: PromptToneEnum['叮叮'] },
                      {
                        label: '文本提示（通过）',
                        value: PromptToneEnum['通过'],
                      },
                    ]}
                  />
                </Form.Item>
              </Condition>
            </Flex>
          </Flex>
        </Form>
      </Flex>
      <div className="flex-1 bg-white p-sm">
        <Flex align="center" justify="space-between" className="mb-sm">
          <ImportShipmentModal
            businessType={ImportBusinessType.导入发货}
            isScanShipment
          />
          <Flex align="center" gap={8}>
            <Typography.Text>已发货订单数</Typography.Text>
            <span className="text-[20px] text-primary">
              {dataSource.length}
            </span>
          </Flex>
        </Flex>
        <Table
          id="1742955139"
          rowKey="saleOrderId"
          columns={columns}
          pagination={false}
          dataSource={dataSource}
        />
      </div>
    </Flex>
  );
};

export default ScanShipment;
