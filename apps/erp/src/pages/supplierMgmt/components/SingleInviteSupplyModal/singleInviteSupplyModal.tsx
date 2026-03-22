import {
  Button,
  Input,
  Modal,
  msgSuccess,
  Space,
  Typography,
} from '@slt/base-ui';
import { copyToClipboard } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import { supplierMerchantInvite } from '@slt/services';
import { useUserInfo } from '@/store/system';
import { useCallback, useEffect, useState } from 'react';

const { Link } = Typography;

type SingleInviteDistributorModalProps = {
  trigger: JSX.Element | undefined;
  id: string;
};

const SingleInviteSupplyModal = (props: SingleInviteDistributorModalProps) => {
  const { id } = props;
  const [link, setLink] = useState('');
  const [open, setOpen] = useState(false);
  const userInfo = useUserInfo();

  const { mutate: inviteSupplier } = useMutation(supplierMerchantInvite);

  const getLinkUrlById = useCallback(async () => {
    const res = await inviteSupplier({
      saleId: String(userInfo?.userId),
      saleName: String(userInfo?.showName),
      id,
    });

    if (res.success && res.data) {
      setLink(res.data);
    }
  }, [id, userInfo?.showName, userInfo?.userId, inviteSupplier]);

  const handleOpen = useCallback(() => {
    setOpen(true);
    getLinkUrlById();
  }, [getLinkUrlById]);

  return (
    <>
      <Link onClick={handleOpen}>邀请供应商</Link>
      <Modal
        type="view"
        destroyOnClose
        size="m"
        title="邀请供应商"
        open={open}
        onCancel={() => {
          setOpen(false);
        }}
        footer={false}
      >
        <>
          <div>
            <span>复制以下链接，邀请供应商合作，客户同意后，</span>
            <span className="text-warning">
              将开启财务协同，并且可在线选品、推单
            </span>
          </div>
          <Space.Compact style={{ width: '100%' }}>
            <Input disabled value={link} /> {/* 将获取的链接填充到 Input */}
            <Button
              type="primary"
              onClick={() => {
                copyToClipboard(link);
                msgSuccess('复制成功');
              }}
            >
              复制链接
            </Button>
          </Space.Compact>
        </>
      </Modal>
    </>
  );
};

export default SingleInviteSupplyModal;
