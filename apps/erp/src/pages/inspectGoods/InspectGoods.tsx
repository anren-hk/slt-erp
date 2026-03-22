import {
  Button,
  Checkbox,
  Condition,
  Divider,
  DownOutlined,
  Flex,
  Form,
  Input,
  QuestionCircleOutlined,
  Select,
  Spin,
  SyncOutlined,
  Tooltip,
  Typography,
  UpOutlined,
  useAuthProps,
} from '@slt/base-ui';
import { useStyles } from './InspectGoods.styles';
import { ScanResult } from './components/scanResult/ScanResult';
import { useInspectGoods } from './useInspectGoods';
import { PromptToneEnum } from '@slt/utils';
import { INSPECT_GOODS_AUDIO_ID } from './data';

/**
 * @name 销售-订单发货-验货
 */
const InspectGoods = () => {
  const { styles, cx } = useStyles();
  const {
    form,
    confExpand,
    inspectedOrderNum,
    colorClassName,
    inspectOrderInfo,
    inputDisabled,
    logisticsNoInputRef,
    skuCodeInputRef,
    scanGoodsInfo,
    matchLoading,
    inspectStatusText,
    passLoading,
    audioRef,
    failReason,
    handleExpandConfig,
    handleLogisticsNoInputPressEnter,
    handleResetInfo,
    handleSkuCodeInputPressEnter,
    onAudioPlayEnded,
    handleResetInspectedOrderNum,
    handleUpdateAutoDelivery,
  } = useInspectGoods();

  const { hasAuth: canEdit } = useAuthProps({
    authId: '2171',
  });

  return (
    <Spin spinning={passLoading} wrapperClassName={styles.inspect_goods_wrap}>
      <audio
        ref={audioRef}
        id={INSPECT_GOODS_AUDIO_ID}
        onEnded={onAudioPlayEnded}
      />
      <Flex gap={8} className="h-full w-full pt-xs">
        <Flex vertical className={styles.inspect_goods_left}>
          <Form enableUnsavedWarning={false} layout="vertical" form={form}>
            <Flex vertical>
              <Typography.Title level={4} className="!mb-xxs">
                发货流程管控
              </Typography.Title>

              <Form.Item name="autoDelivery" valuePropName="checked">
                <Checkbox
                  disabled={!canEdit}
                  onChange={(e) => handleUpdateAutoDelivery(e.target.checked)}
                >
                  验货后自动发货
                  <Tooltip title="全局参数，影响所有用户，请谨慎修改，修改后其他用户需刷新页面">
                    <QuestionCircleOutlined className="ml-xxs" />
                  </Tooltip>
                </Checkbox>
              </Form.Item>
              <Form.Item label="请扫描物流单号" name="logisticsNo">
                <Input
                  ref={logisticsNoInputRef}
                  size="large"
                  placeholder="请扫描物流单号"
                  autoComplete="off"
                  disabled={inputDisabled.logisticsNo}
                  onPressEnter={handleLogisticsNoInputPressEnter}
                />
              </Form.Item>
              <Form.Item label="扫描商品条码" name="skuCode">
                <Input
                  ref={skuCodeInputRef}
                  size="large"
                  placeholder="请扫描规格编码"
                  autoComplete="off"
                  disabled={inputDisabled.skuCode}
                  onPressEnter={handleSkuCodeInputPressEnter}
                />
              </Form.Item>
              <Flex justify="flex-end">
                <Button onClick={handleResetInfo}>重置</Button>
              </Flex>
              <Flex
                justify="center"
                align="center"
                className={cx(styles.scan_status, colorClassName)}
              >
                {inspectStatusText}
              </Flex>
              <Condition visible={!!failReason}>
                <Typography.Text type="danger" className="mt-xs">
                  失败原因：{failReason}
                </Typography.Text>
              </Condition>
            </Flex>
            <Divider className="mb-sm" />
            <Flex vertical flex={1}>
              <Flex justify="space-between" align="center">
                <Typography.Title level={4} className="!mb-0">
                  验货设置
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
                    name="promptTone"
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
                  <Flex
                    justify="space-between"
                    align="center"
                    className="h-[52px] bg-fill-quaternary px-xs"
                  >
                    <span className="text-text-secondary">已验货包裹数</span>
                    <span className="text-text">
                      <span className="text-[20px]">{inspectedOrderNum}</span>
                      （单）
                    </span>
                    <Typography.Link onClick={handleResetInspectedOrderNum}>
                      重置
                      <SyncOutlined className="ml-xxs" />
                    </Typography.Link>
                  </Flex>
                </Condition>
              </Flex>
            </Flex>
          </Form>
        </Flex>
        <ScanResult
          matchLoading={matchLoading}
          inspectOrderInfo={inspectOrderInfo}
          scanGoodsInfo={scanGoodsInfo}
        />
      </Flex>
    </Spin>
  );
};

export default InspectGoods;
