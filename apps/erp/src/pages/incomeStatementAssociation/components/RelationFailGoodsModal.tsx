import {
  AntdTable,
  Button,
  Flex,
  IconFont,
  Modal,
  msgSuccess,
  Partition,
  type TableColumnType,
} from '@slt/base-ui';
import { copyToClipboard, type CommonRecord } from '@slt/base-utils';
import {
  forwardRef,
  useImperativeHandle,
  useCallback,
  useState,
  Fragment,
} from 'react';

interface FailInfo<T = any> {
  failProjects: T[];
  successCount: number;
  failCount: number;
}

export type RelationFailGoodsModalRef = {
  showModal: () => void;
};

const RelationFailGoodsModal = <T extends CommonRecord>(
  props: {
    failInfo: FailInfo<T>;
    columns: TableColumnType<CommonRecord>[];
    copyFiledNames?: string[];
  },
  ref: React.ForwardedRef<RelationFailGoodsModalRef>,
) => {
  const {
    failInfo: { successCount, failCount, failProjects },
    columns,
    copyFiledNames = [],
  } = props;
  const [modalOpen, setModalOpen] = useState(false);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const showModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  useImperativeHandle(ref, () => ({
    showModal,
  }));

  const handleCopyItemCodes = useCallback(() => {
    const codes =
      failProjects
        ?.map((item) => {
          if (!copyFiledNames.length) {
            return Object.values(item).join('\t');
          } else {
            return copyFiledNames
              .map((fieldName) => item[fieldName])
              .join('\t');
          }
        })
        .join('\n') || '';
    copyToClipboard(codes).then(() => {
      msgSuccess('复制成功');
    });
  }, [copyFiledNames, failProjects]);

  return (
    <Fragment>
      <Modal
        type="view"
        title="批量操作"
        open={modalOpen}
        size="m"
        destroyOnClose
        footer={(onCancel) => (
          <Flex justify="end" gap={8}>
            <Button onClick={onCancel}>关闭</Button>
            <Button type="primary" onClick={handleCopyItemCodes}>
              复制失败数据
            </Button>
          </Flex>
        )}
        onCancel={closeModal}
      >
        <Flex gap={15} className="pl-[8px]">
          <Flex gap={4} align="center">
            <IconFont type="icon-wancheng" className="text-[16px]" />
            <span className="truncate text-[14px]">成功:</span>
            <span
              className="w-max-[50px] truncate"
              style={{
                fontWeight: 'bold',
                fontSize: '16px',
                display: 'inline-block',
              }}
            >
              {successCount}
            </span>
          </Flex>
          <Flex gap={4} align="center">
            <IconFont type="icon-shibai" className="text-[16px]" />
            <span className="truncate text-[14px]">失败:</span>
            <span
              className="w-max-[50px] truncate"
              style={{ fontWeight: 'bold', fontSize: '16px' }}
            >
              {failCount}
            </span>
          </Flex>
        </Flex>
        <Partition title="失败列表">
          <AntdTable
            id="relationFailGoodsTable"
            scroll={{ y: 320 }}
            pagination={false}
            columns={columns}
            dataSource={failProjects}
          />
        </Partition>
      </Modal>
    </Fragment>
  );
};

export default forwardRef(RelationFailGoodsModal);
