import { routerMap } from '@/router/routerMap';
import {
  Button,
  FileTextOutlined,
  Tooltip,
  type TreeDataNodeWithParents,
} from '@slt/base-ui';
import { OperationLogModal, type OperationLogModalRef } from '@slt/biz-ui';
import { SystemLogType } from '@slt/utils';
import React, { useCallback, useRef } from 'react';

type Props = {
  node?: TreeDataNodeWithParents;
};

export const RoleLogModal = (props: Props) => {
  const { node } = props;
  const modalRef = useRef<OperationLogModalRef>(null);

  const handleShowModal = useCallback(() => {
    modalRef?.current?.showModal();
  }, []);

  return (
    <>
      <Tooltip title="日志">
        <Button
          icon={<FileTextOutlined />}
          size="small"
          type="text"
          className="hover:!text-primary"
          onClick={handleShowModal}
        />
      </Tooltip>
      <OperationLogModal
        hideBtn
        ref={modalRef}
        id={node?.key + ''}
        operateModule={routerMap.rolesManagement.name}
        searchSource={SystemLogType.ERP}
        tableId="1742378668"
      />
    </>
  );
};
