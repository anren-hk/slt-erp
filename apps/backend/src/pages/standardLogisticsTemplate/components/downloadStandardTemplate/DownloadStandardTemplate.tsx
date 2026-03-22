import { ApiSelect, Button, Col, Form, Modal } from '@slt/base-ui';
import { useDownloadStandardTemplate } from './useDownloadStandardTemplate';
import type { DownloadStandardTemplateProps } from '../../types';
import { basicQueryShopListAll } from '@slt/services';

export const DownloadStandardTemplate = (
  props: DownloadStandardTemplateProps,
) => {
  const {
    currentChannelPlatform,
    visible,
    form,
    isLoading,
    showModal,
    handleOk,
    handleCancel,
  } = useDownloadStandardTemplate(props);

  return (
    <>
      <Button
        type="primary"
        loading={isLoading}
        onClick={showModal}
        authId="987"
      >
        下载
      </Button>
      <Modal
        type="edit"
        size="s"
        title="下载标准模板"
        okText="下载"
        open={visible}
        confirmLoading={isLoading}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <Form name="downloadStandardTemplate" labelWidth={60} form={form}>
          <Col span={24}>
            <Form.Item label="面单渠道：" name="">
              {currentChannelPlatform?.channelName}
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item label="店铺" name="shopId">
              <ApiSelect
                placeholder="请选择店铺"
                request={basicQueryShopListAll}
                params={{
                  platformTypes: currentChannelPlatform?.platformList,
                  extStatus: 1,
                }}
                searchKey="shopName"
                fieldNames={{ label: 'shopName', value: 'id' }}
              />
            </Form.Item>
          </Col>
        </Form>
      </Modal>
    </>
  );
};
