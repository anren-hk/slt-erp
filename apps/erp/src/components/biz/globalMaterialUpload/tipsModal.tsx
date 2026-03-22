import { Button, Modal, Table } from '@slt/base-ui';
import { Fragment, useCallback, useState } from 'react';
import {
  acceptCompressSuffix,
  acceptFileSuffix,
  acceptImageSuffix,
  acceptVideoSuffix,
} from './constant';

const TipsModal = (props: {
  children: (showModal: () => void) => React.ReactNode;
}) => {
  const { children } = props;
  const [modalOpen, setModalOpen] = useState(false);
  const showModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  return (
    <Fragment>
      {children(showModal)}
      <Modal
        type="view"
        title="文件上传说明"
        open={modalOpen}
        size="m"
        destroyOnClose
        footer={(onCancel) => (
          <Button type="primary" key="known" onClick={onCancel}>
            我知道了
          </Button>
        )}
        onCancel={closeModal}
      >
        <Table
          resizableHeader={false}
          rowKey="id"
          id="id"
          pagination={false}
          columns={[
            {
              title: '支持的文件类型',
              key: 'category',
            },
            {
              width: 200,
              title: '支持的支持格式',
              key: 'extensions',
            },
            {
              title: '文件大小限制',
              key: 'size',
            },
          ]}
          dataSource={[
            {
              key: 'image',
              category: '图片',
              extensions: acceptImageSuffix
                .map((s) => s.replace('.', ''))
                .join(','),
              size: '10M',
            },
            {
              key: 'video',
              category: '视频',
              extensions: acceptVideoSuffix
                .map((s) => s.replace('.', ''))
                .join(','),
              size: '100M',
            },
            {
              key: 'zip|7z|rar',
              category: '文档',
              extensions: acceptFileSuffix
                .map((s) => s.replace('.', ''))
                .join(','),
              size: '100M',
            },
            {
              key: 'doc|docx|xls|xlsx|pdf|ppt|pptx',
              category: '压缩包',
              extensions: acceptCompressSuffix
                .map((s) => s.replace('.', ''))
                .join(','),
              size: '100M',
            },
          ]}
        />
      </Modal>
    </Fragment>
  );
};

export default TipsModal;
