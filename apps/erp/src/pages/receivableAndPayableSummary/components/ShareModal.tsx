import {
  Button,
  Flex,
  Input,
  Modal,
  msgError,
  msgInfo,
  msgSuccess,
  QRCode,
  ScanOutlined,
  Typography,
} from '@slt/base-ui';
import { useState } from 'react';
import {
  basicShareBillLinkGet,
  type RequestBasicReconciliationQueryData,
  type ResponseReconciliationData,
} from '@slt/services';
import { net } from '@slt/net';
import { routerMap } from '@/router/routerMap';

interface IProps {
  tableData: React.MutableRefObject<ResponseReconciliationData[]>;
  searchData: RequestBasicReconciliationQueryData | undefined;
  type: 'client' | 'provider';
}

function ShareModal(props: IProps) {
  const { tableData, searchData, type } = props;
  // 分享链接
  const [shareLink, setShareLink] = useState<string>('');

  const handleCancel = () => {
    setShareLink('');
  };

  const handleCopyLink = () => {
    navigator.clipboard
      .writeText(shareLink)
      .then(() => {
        msgSuccess('复制成功');
      })
      .catch((err) => {
        msgError('复制失败');
      });
  };

  const handleShare = () => {
    if (tableData.current.length > 0) {
      const route =
        type === 'client'
          ? routerMap.clientShareBill.route
          : routerMap.providerShareBill.route;
      net
        .fetch(
          basicShareBillLinkGet({
            ...searchData,
            httpPath: window.location.origin + route,
            amountType: type === 'client' ? 1 : 2,
          }),
        )
        .then((res) => {
          if (res.code === 200) {
            res.data && setShareLink(res.data);
          }
        });
      return;
    }

    msgInfo('请先查询数据后再分享');
  };
  return (
    <Modal
      type="edit"
      title="分享对账单"
      open={Boolean(shareLink)}
      onCancel={handleCancel}
      footer={false}
      size="l"
      trigger={
        <Button
          authId={type === 'client' ? '818' : '940'}
          onClick={handleShare}
        >
          分享对账明细
        </Button>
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
  );
}

export default ShareModal;
