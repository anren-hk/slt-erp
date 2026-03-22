import {
  ExportSvg,
  Flex,
  Form,
  Modal,
  Radio,
  SysTooltip,
  Typography,
} from '@slt/base-ui';
import { BatchDropdown } from '@slt/biz-ui';
import { useExportOrder } from './useExportOrder';
import { ExportCheck } from './ExportCheck';

/**导出订单 */
export const ExportOrder = () => {
  const {
    hasAuth,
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
  } = useExportOrder();
  return (
    <>
      <BatchDropdown
        customTitle={
          <Typography.Link className="text-primary">
            <ExportSvg size={16} />
          </Typography.Link>
        }
        customItems={{
          after: [
            {
              key: '1',
              label: (
                <Typography.Link onClick={() => showModal()}>
                  导出订单
                </Typography.Link>
              ),
              authId: '2122',
            },
            {
              key: '2',
              label: (
                <Typography.Link onClick={() => showModal(true)}>
                  导出订单及明细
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
            label="订单范围"
            name="orderRangeType"
            rules={[{ required: true, message: '请选择订单范围' }]}
            style={{ marginBottom: 12 }}
          >
            <Radio.Group>
              <Radio value={1} disabled={selectedNum === 0}>
                选中的订单（
                <span className="text-error">{selectedNum}</span>）
              </Radio>
              <Radio value={2}>符合当前查询条件的订单</Radio>
            </Radio.Group>
          </Form.Item>
          <Flex className="mb-xs font-[500]">导出配置</Flex>
          <Form.Item
            className="mb-xs"
            label="收货信息"
            name="includeReceiptInfo"
            rules={[{ required: true, message: '请选择收货信息' }]}
            initialValue={1}
          >
            <Radio.Group>
              <Radio value={1}>不包含收货信息导出</Radio>
              <Radio value={2} disabled={!hasAuth}>
                包含收货信息导出
                {!hasAuth ? <SysTooltip title="无导出收件人信息权限" /> : null}
              </Radio>
            </Radio.Group>
          </Form.Item>
          {needExportDetail ? (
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
      <ExportCheck
        ref={exportCheckRef}
        mobile={userInfo?.adminMobile as string}
        callback={handleCheckCallback}
      />
    </>
  );
};
