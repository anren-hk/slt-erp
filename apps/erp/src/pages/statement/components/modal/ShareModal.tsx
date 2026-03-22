import {
  Button,
  Flex,
  Input,
  Modal,
  msgError,
  msgSuccess,
  QRCode,
  ScanOutlined,
  Typography,
} from '@slt/base-ui';
import { useState } from 'react';
import { routerMap } from '@/router/routerMap';
import { StatementTypeEnum, type ShareModalProps } from '../../types';
import { BillConfigModal } from './BillConfigModal';
import { authIdsMap } from '@/constants/authIds';
import { useMutation } from '@slt/net-query';
import { longUrlToShortUrl } from '@slt/services';
import { useStatementDetailContextContext } from '../../utils/PageContext';

export const ShareModal = (props: ShareModalProps) => {
  const { id, type, needTriggerBtn = false } = props;
  // 分享链接
  const [shareLink, setShareLink] = useState<string>('');
  // 分享账单配置是否显示
  const [showShareConfig, setShowShareConfig] = useState<boolean>(false);
  const { mutate: mutateLongUrlToShortUrl } = useMutation(longUrlToShortUrl);
  const { handleCheckRemove } = useStatementDetailContextContext();

  const handleCancel = () => {
    setShareLink('');
  };

  const handleCopyLink = () => {
    navigator.clipboard
      .writeText(shareLink)
      .then(() => {
        msgSuccess('复制成功');
      })
      .catch(() => {
        msgError('复制失败');
      });
  };

  const getShareLink = async (containReceiverInfo: number) => {
    const route =
      type === StatementTypeEnum.客户
        ? routerMap.clientStatementShare.route
        : routerMap.supplierStatementShare.route;

    const params = encodeURIComponent(JSON.stringify({ containReceiverInfo }));
    const longUrl = `${window.location.origin}${route}?statementId=${id}&params=${params}`;
    const { data = '' } = await mutateLongUrlToShortUrl({ longUrl });

    setShareLink(data);
  };

  const handleShare = async () => {
    if (handleCheckRemove) {
      const isDelete = await handleCheckRemove();
      if (isDelete) {
        return;
      }
    }

    setShowShareConfig(true);
  };

  return (
    <>
      <BillConfigModal
        modalVisible={showShareConfig}
        setModalVisible={setShowShareConfig}
        cb={getShareLink}
      />
      <Modal
        type="edit"
        title={needTriggerBtn ? '分享账单' : '分享对账单'}
        open={Boolean(shareLink)}
        onCancel={handleCancel}
        footer={false}
        size="l"
        trigger={
          needTriggerBtn ? (
            <Button
              authId={
                type === StatementTypeEnum.客户
                  ? authIdsMap.clientStatement.share
                  : authIdsMap.supplierStatement.share
              }
              onClick={handleShare}
            >
              分享账单
            </Button>
          ) : (
            <Typography.Link
              authId={
                type === StatementTypeEnum.客户
                  ? authIdsMap.clientStatement.share
                  : authIdsMap.supplierStatement.share
              }
              onClick={handleShare}
            >
              分享对账单
            </Typography.Link>
          )
        }
      >
        <Flex align="center">
          <Flex vertical justify="center" align="center" className="w-2/5">
            <Flex align="center" className="mb-xs">
              <ScanOutlined className="mr-xxs text-lg text-color-icon" />
              <Typography.Text className="text-lg" type="secondary">
                微信扫码分享
              </Typography.Text>
            </Flex>
            <QRCode
              value={shareLink || '-'}
              errorLevel="L"
              type="svg"
              size={200}
            />
          </Flex>
          <Flex
            vertical
            justify="center"
            align="center"
            className="w-3/5 border-l pl-xl"
          >
            <Typography.Text className="mb-xs text-lg">
              复制链接，直接分享
            </Typography.Text>
            <Flex vertical className="h-[160px] w-full" align="center">
              <Input.TextArea
                className="w-full"
                style={{
                  height: '100%',
                  resize: 'none',
                  backgroundColor: '#fff',
                  fontSize: '14px',
                }}
                value={shareLink}
                disabled
              />
              <Button type="primary" className="mt-md" onClick={handleCopyLink}>
                复制到剪切板
              </Button>
            </Flex>
          </Flex>
        </Flex>
      </Modal>
    </>
  );
};
