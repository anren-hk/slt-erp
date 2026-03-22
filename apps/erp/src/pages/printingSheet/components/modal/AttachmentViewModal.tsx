import { AttachmentUpload, Modal, Typography } from '@slt/base-ui';
import type { UploadFile } from '@slt/upload-core';
import { useState } from 'react';

/** 附件展示弹窗 */
export const AttachmentViewModal = (props: {
  uploadFileItemList: UploadFile[];
}) => {
  const { uploadFileItemList } = props;
  const [modalVisible, setModalVisible] = useState(false);
  return (
    <Modal
      title="发货附件"
      type="edit"
      open={modalVisible}
      onCancel={() => setModalVisible(false)}
      trigger={
        <Typography.Link onClick={() => setModalVisible(true)}>
          {`${uploadFileItemList.length}个附件`}
        </Typography.Link>
      }
      footer={false}
    >
      <AttachmentUpload value={uploadFileItemList} isView />
    </Modal>
  );
};
