import { useCallback } from 'react';
import { Button, Modal } from '@slt/base-ui';
import type { ResultModalProps } from './types';
import { getTypeTwoColumns, getTypeThreeColumns } from '../../columns';
import { ReasonInfo } from '../reasonInfo/ReasonInfo';
import { ErrorResultCheckedType } from '@slt/services';

/**校验信息展示
 * 单据能否删除校验、单据能否编辑前校验
 * */
export const ResultModal = (props: ResultModalProps) => {
  const { visible, title, resultList, handleClose, handleLink } = props;

  const renderContent = useCallback(() => {
    if (resultList?.length) {
      return resultList.map((item, idx) => {
        const { type, errorData } = item;
        const { errorMsg, billList, goodsList } = errorData || {};
        const newErrorMsg = `${idx + 1}、${errorMsg}`;
        if (type === ErrorResultCheckedType.TypeTwo) {
          return (
            <ReasonInfo
              key={idx}
              errorMsg={newErrorMsg}
              columns={getTypeTwoColumns({ handleLink })}
              dataSource={billList}
            />
          );
        } else if (type === ErrorResultCheckedType.TypeThree) {
          return (
            <ReasonInfo
              key={idx}
              errorMsg={newErrorMsg}
              columns={getTypeThreeColumns()}
              dataSource={goodsList}
            />
          );
        } else {
          return <ReasonInfo errorMsg={newErrorMsg} key={idx} />;
        }
      });
    }
  }, [handleLink, resultList]);

  const footer = useCallback(() => {
    return (
      <Button type="primary" onClick={handleClose}>
        确认
      </Button>
    );
  }, [handleClose]);

  return (
    <Modal
      type="edit"
      size="m"
      title="提示"
      destroyOnClose
      open={visible}
      onCancel={handleClose}
      footer={footer}
    >
      <div className="pb-sm">{title}</div>
      {renderContent()}
    </Modal>
  );
};
