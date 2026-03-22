import { Button, Typography } from '@slt/base-ui';
import type { CheckBeforeEditProps } from './types';
import { useCheckBeforeEdit } from './useCheckBeforeEdit';
import { ResultModal } from '../components/resultModal/ResultModal';

/** 单据编辑前校验。校验通过才跳转对应单据编辑页面*/
export const CheckBeforeEdit = (props: CheckBeforeEditProps) => {
  const {
    authId,
    visible,
    resultList,
    showBtn,
    buttonType,
    handleClose,
    handleCheckBeforeEdit,
    handleLinkToListPage,
  } = useCheckBeforeEdit(props);

  return (
    <>
      {showBtn ? (
        <Button
          authId={authId}
          size="large"
          type={buttonType}
          onClick={handleCheckBeforeEdit}
        >
          编辑
        </Button>
      ) : (
        <Typography.Link authId={authId} onClick={handleCheckBeforeEdit}>
          编辑
        </Typography.Link>
      )}
      <ResultModal
        title="该单据不允许编辑，原因如下"
        visible={visible}
        resultList={resultList}
        handleClose={handleClose}
        handleLink={handleLinkToListPage}
      />
    </>
  );
};
