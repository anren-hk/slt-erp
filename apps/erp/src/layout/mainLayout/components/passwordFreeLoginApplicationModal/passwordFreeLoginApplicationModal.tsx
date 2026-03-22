import {
  Button,
  Checkbox,
  Flex,
  Modal,
  msgSuccess,
  Typography,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { erpCheckFreeLogin } from '@slt/services';
import { createStyles } from 'antd-style';
import { useCallback, useEffect, useState } from 'react';
import AgreementModal from './agreementModal';

const useStyles = createStyles(({ prefixCls, token, css }) => ({
  container: css`
    .ant-checkbox + span {
      font-size: 12px;
      padding-inline-end: 0px;
    }
  `,
}));

export const PasswordFreeLoginApplicationModal = (props: {
  currentId: string | number | null;
  handleCloseModal: () => void;
  modalQueue: unknown[];
}) => {
  const { currentId, handleCloseModal, modalQueue } = props;

  const { mutate: erpCheckFreeLoginMutate } = useMutation(erpCheckFreeLogin);
  const [checked, setChecked] = useState(false);
  const [staffName, setStaffName] = useState('');
  const [error, setError] = useState('');

  const { styles } = useStyles();

  const handleAgreeOrRefuse = useCallback(
    (isAgree: boolean) => {
      if (isAgree && !checked) {
        setError('请先勾选协议');
        return;
      }

      erpCheckFreeLoginMutate({ applyId: currentId, checked: isAgree }).then(
        ({ code }) => {
          if (code === 200) {
            msgSuccess(isAgree ? '授权成功' : '已拒绝授权');
            setTimeout(() => {
              handleCloseModal();
            }, 400);
          }
        },
      );
    },
    [checked, currentId, erpCheckFreeLoginMutate, handleCloseModal],
  );
  useEffect(() => {
    if (currentId) {
      const res = modalQueue.find((item) => item.applyId === currentId);
      if (res) {
        setStaffName(res.bossUserName);
      }
    }
  }, [currentId, modalQueue]);
  return (
    <>
      {currentId ? (
        <Modal
          title="免密登录授权申请"
          maskArea="body"
          open
          width={550}
          type="edit"
          onCancel={handleCloseModal}
          className={styles.container}
          footer={() => {
            return (
              <Flex className="mb-[10px]" justify="flex-end" gap={5}>
                <Button
                  type="default"
                  onClick={() => handleAgreeOrRefuse(false)}
                >
                  拒绝
                </Button>
                <Button
                  type="primary"
                  onClick={() => handleAgreeOrRefuse(true)}
                >
                  同意
                </Button>
              </Flex>
            );
          }}
        >
          <Flex className="mb-[10px]">
            <Typography.Text>
              书链通技术支持
              <Typography.Text
                style={{ fontWeight: 600 }}
                className="text-[15px]"
              >
                【{staffName}】
              </Typography.Text>
              向您申请授权免密登录进入您的系统，是否同意
            </Typography.Text>
          </Flex>
          <Typography.Text type="secondary">注：</Typography.Text>
          <Flex>
            <Typography.Text type="secondary">
              1、授权仅当次有效，且时效为1个小时，超过1个小时系统将自动强制该职员退出您的系统
            </Typography.Text>
          </Flex>
          <Flex>
            <Typography.Text type="secondary">
              2、授权期间，仅允许该技术支持在您的系统做查看，不允许做功能操作
            </Typography.Text>
          </Flex>
          <Flex justify="flex-start" className="mt-[10px]">
            <Flex>
              <Checkbox
                checked={checked}
                className="text-text"
                onChange={(e) => {
                  if (e.target.checked) {
                    setError('');
                  }

                  setChecked(e.target.checked);
                }}
              >
                阅读并同意
              </Checkbox>
              <AgreementModal>
                {(onClick) => {
                  return (
                    <Typography.Link onClick={() => onClick()}>
                      《免密登录协议》
                    </Typography.Link>
                  );
                }}
              </AgreementModal>
            </Flex>
          </Flex>
          <Flex justify="flex-start" className="mr-[5px] mt-[5px]">
            <Flex>
              {error ? (
                <Typography.Text className="text-[12px] text-error">
                  {error}
                </Typography.Text>
              ) : null}
            </Flex>
          </Flex>
        </Modal>
      ) : null}
    </>
  );
};
