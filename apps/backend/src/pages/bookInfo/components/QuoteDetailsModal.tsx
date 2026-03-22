import { Modal, msgSuccess, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { copyToClipboard } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { BizTable } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { basicGoodsNo, basicGoodsListRefSpuUrl } from '@slt/services';
import { useCallback, useEffect, useRef } from 'react';

const columns = [
  {
    title: '引用公司名称',
    key: 'tenantName',
    dataIndex: 'tenantName',
  },
  {
    title: '引用账号名称',
    key: 'createUserName',
    dataIndex: 'createUserName',
  },
  {
    title: '引用商品编码',
    key: 'goodsNo',
    dataIndex: 'goodsNo',
  },
  {
    title: '引用商品名称',
    key: 'goodsName',
    dataIndex: 'goodsName',
  },
];

type Props = {
  booksId: string;
};

export const QuoteDetailsModal = ({ booksId }: Props) => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { mutate: getGoodsNo, isMutating } = useMutation(basicGoodsNo);

  useEffect(() => {
    booksId && tableRef.current?.reload();
  }, [booksId]);

  const handleCopyGoodsCode = useCallback(async () => {
    const res = await getGoodsNo({ booksId });
    if (res?.data) {
      copyToClipboard(res?.data?.join());
      msgSuccess('复制成功');
    }
  }, [booksId, getGoodsNo]);

  return (
    <Modal
      type="view"
      title="引用明细"
      trigger={<Typography.Link>引用明细</Typography.Link>}
      okText="复制商品编码"
      okButtonProps={{
        loading: isMutating,
      }}
      size="l"
      onOk={handleCopyGoodsCode}
    >
      <BizTable
        search={false}
        table={{
          columns,
          rowKey: 'id',
          id: 'quoteDetailsModal',
          tableRef,
          resizableHeader: false,
          rowSelection: false,
        }}
        requestConfig={{
          api: {
            url: basicGoodsListRefSpuUrl,
          },
          extraParams: {
            booksId,
          },
        }}
      />
    </Modal>
  );
};
