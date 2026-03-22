import {
  useCallback,
  useImperativeHandle,
  useState,
  forwardRef,
  type ReactNode,
} from 'react';
import {
  Form,
  Input,
  MediaUpload,
  Modal,
  msgWarn,
  UploadTypeEnum,
  type UploadFile,
} from '@slt/base-ui';
import {
  omsOrderTenantMark,
  type OmsOrderTenantMarkQueryDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { batchOperationConfirm } from '@slt/biz-ui';
import { useUserInfo } from '@/store/system';
import { echoUploadImg } from '@slt/utils';
import { UploadStatus } from '@slt/upload-core';

export type EditSupplierDistributorRemarkRef = {
  showModal: () => void;
};

type Props = {
  title: ReactNode;
  saleOrderId: string;
  /**备注列表 */
  remarkList?: OmsOrderTenantMarkQueryDTO[];
  onReload: () => void;
  /**刷新供分销备注信息 */
  onReloadMarkList: () => void;
};

/**编辑供分销备注 */
export const EditSupplierDistributorRemark = forwardRef<
  EditSupplierDistributorRemarkRef,
  Props
>((props, ref) => {
  const { title, saleOrderId, remarkList, onReloadMarkList, onReload } = props;
  const [visible, setVisible] = useState(false);

  const userInfo = useUserInfo();

  const [form] = Form.useForm<{
    markContent: string;
    imgList: UploadFile[];
  }>();

  const { mutate: orderTenantMark, isMutating } =
    useMutation(omsOrderTenantMark);

  const showModal = useCallback(() => {
    const result = remarkList?.find(
      (item) => item.tenantId === userInfo?.tenantId + '',
    );
    /**处理表单回显 */
    if (result) {
      const { markContent, markPicList = [] } = result;
      form.setFieldsValue({
        markContent,
        imgList:
          markPicList?.length > 0
            ? markPicList?.map((item) => echoUploadImg(item))
            : undefined,
      });
    }

    setVisible(true);
  }, [form, remarkList, userInfo?.tenantId]);

  const handleCancel = useCallback(() => {
    form.resetFields();
    setVisible(false);
  }, [form]);

  const handleOk = useCallback(() => {
    void form.validateFields().then(async (values) => {
      const { markContent, imgList } = values;

      const result = imgList?.some(
        (item) => item?.status !== UploadStatus.Done,
      );
      if (result) {
        msgWarn('存在图片没有上传成功');
        return;
      }

      const params = {
        saleOrderIdList: [saleOrderId],
        markContent,
        markPicList: imgList?.length
          ? imgList.map((item) => item.url)
          : undefined,
      };

      if (!markContent && !imgList?.length) {
        msgWarn('请填写备注内容或上传图片');
        return;
      }

      const res = await orderTenantMark(params);
      if (res.success) {
        handleCancel();
        batchOperationConfirm({
          response: res,
          tableId: 'batchOperateResultList',
          copyKey: 'key',
          successMsg: '保存成功',
          getTableColumns: () => [
            {
              title: '订单号',
              key: 'key',
              dataIndex: 'key',
              width: '40%',
            },
            {
              title: '失败原因',
              key: 'failReason',
              dataIndex: 'failReason',
              width: '50%',
            },
          ],
        });
        if (res.data?.allSuccess) {
          onReload();
          onReloadMarkList();
        }
      }
    });
  }, [
    form,
    saleOrderId,
    orderTenantMark,
    handleCancel,
    onReloadMarkList,
    onReload,
  ]);

  useImperativeHandle(
    ref,
    () => ({
      showModal,
    }),
    [showModal],
  );

  return (
    <Modal
      type="edit"
      size="s"
      title={title}
      open={visible}
      confirmLoading={isMutating}
      destroyOnClose
      onCancel={handleCancel}
      onOk={handleOk}
    >
      <Form id="1765510258" enableUnsavedWarning={false} form={form}>
        <Form.Item label="备注内容" name="markContent">
          <Input.TextArea
            maxLength={200}
            showCount
            rows={3}
            placeholder="请输入"
          />
        </Form.Item>
        <Form.Item
          label="上传图片"
          name="imgList"
          extra="请复制粘贴图片或点击上传，仅支持上传图片，最多三张，单张不超过10M。"
        >
          <MediaUpload
            maxCount={3}
            maxSingleSize={10}
            uploadPlaceholder="点击上传"
            uploadType={[UploadTypeEnum.Image]}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
});
