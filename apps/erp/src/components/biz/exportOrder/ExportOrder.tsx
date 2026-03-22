import {
  ExportSvg,
  Flex,
  Form,
  Modal,
  Radio,
  SysTooltip,
  Typography,
  useAuthProps,
} from '@slt/base-ui';
import { BatchDropdown } from '@slt/biz-ui';
import { useExportOrder } from './useExportOrder';
import { ExportCheck } from './ExportCheck';
import type { ExportOrderProps } from './types';
import type { CommonRecord } from '@slt/base-utils';

/**导出订单 */
const ExportOrderComponent = <
  T extends CommonRecord,
  P extends CommonRecord,
  D extends CommonRecord,
>(
  props: ExportOrderProps<T, P, D>,
) => {
  const { showReceiptInfo, theme, showExportConfig = true } = props;
  const {
    hasRecipientAuth,
    visible,
    form,
    selectedNum,
    isLoading,
    exportCheckRef,
    userInfo,
    needExportDetail,
    showModal,
    handleCancel,
    handleOk,
    handleCheckCallback,
  } = useExportOrder(props);

  return (
    <>
      <BatchDropdown
        customTitle={
          <Typography.Link className="flex">
            <ExportSvg size={16} />
          </Typography.Link>
        }
        customItems={{
          after: [
            {
              key: '1',
              label: (
                <Typography.Link onClick={() => showModal()}>
                  导出{theme}
                </Typography.Link>
              ),
              authId: '2122',
            },
            {
              key: '2',
              label: (
                <Typography.Link onClick={() => showModal(true)}>
                  导出{theme}及明细
                </Typography.Link>
              ),
              authId: '2122',
            },
          ],
        }}
      />
      <Modal
        type="edit"
        size="s"
        title="导出"
        open={visible}
        confirmLoading={isLoading}
        destroyOnClose
        okText="确定导出"
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <Form enableUnsavedWarning={false} name="exportOrder" form={form}>
          <Form.Item
            label={`${theme}范围`}
            name="orderRangeType"
            rules={[{ required: true, message: `请选择${theme}范围` }]}
            style={{ marginBottom: 12 }}
          >
            <Radio.Group>
              <Radio value={1} disabled={selectedNum === 0}>
                选中的{theme}（<span className="text-error">{selectedNum}</span>
                ）
              </Radio>
              <Radio value={2}>符合当前查询条件的{theme}</Radio>
            </Radio.Group>
          </Form.Item>
          {showReceiptInfo || (needExportDetail && showExportConfig) ? (
            <Flex className="mb-xs font-[500]">导出配置</Flex>
          ) : null}
          {showReceiptInfo ? (
            <Form.Item
              className="mb-xs"
              label="收货信息"
              name="includeReceiptInfo"
              rules={[{ required: true, message: '请选择收货信息' }]}
              initialValue={1}
            >
              <Radio.Group>
                <Radio value={1}>不包含收货信息导出</Radio>
                <Radio value={2} disabled={!hasRecipientAuth}>
                  包含收货信息导出
                  {!hasRecipientAuth ? (
                    <SysTooltip title="无导出收件人信息权限" />
                  ) : null}
                </Radio>
              </Radio.Group>
            </Form.Item>
          ) : null}
          {needExportDetail && showExportConfig ? (
            <Form.Item
              label="组合商品"
              name="bomExportType"
              rules={[{ required: true }]}
              initialValue={1}
            >
              <Radio.Group>
                <Radio value={1}>按组合导出</Radio>
                <Radio value={2}>按组合明细导出</Radio>
              </Radio.Group>
            </Form.Item>
          ) : null}
        </Form>
      </Modal>
      {showReceiptInfo ? (
        <ExportCheck
          ref={exportCheckRef}
          mobile={userInfo?.adminMobile as string}
          callback={handleCheckCallback}
        />
      ) : null}
    </>
  );
};

export const ExportOrder = <
  T extends CommonRecord,
  P extends CommonRecord,
  D extends CommonRecord,
>(
  props: { authId: string } & ExportOrderProps<T, P, D>,
) => {
  const { authId, ...rest } = props;
  const { hasAuth } = useAuthProps({
    authId,
  });

  if (!hasAuth) {
    return null;
  }

  return <ExportOrderComponent {...rest} />;
};
