import {
  Button,
  DownOutlined,
  Dropdown,
  Modal,
  msgSuccess,
  msgWarn,
} from '@slt/base-ui';
import { type BizTableRef } from '@slt/biz-ui';
import { net } from '@slt/net';
import {
  customerManageTestCancel,
  customerManageTestSet,
  type BossCustomerManagePageVO,
} from '@slt/services';

import { type RefObject } from 'react';

type Props = {
  tableRef: RefObject<BizTableRef<BossCustomerManagePageVO>>;
  reload: () => void;
};

export const SetupTestAccount = (props: Props) => {
  const { tableRef, reload } = props;

  // 设置测试账号 or 取消测试账号
  const handleSetup = async (setupTest: boolean) => {
    const selectedRows =
      tableRef.current?.getSelectedRows()?.selectedRowKeys ?? [];
    if (selectedRows.length === 0) {
      msgWarn('请先勾选数据');
      return;
    }

    Modal.confirm({
      title: '提示',
      content: `是否确认将所选数据全部${setupTest ? '' : '取消'}设置为测试账号`,
      onOk: async () => {
        const request = setupTest
          ? customerManageTestSet({
              ids: selectedRows.join(','),
            })
          : customerManageTestCancel({
              ids: selectedRows.join(','),
            });

        const res = await net.fetch(request);
        if (res.success && res.data) {
          msgSuccess(`${setupTest ? '' : '取消'}设置测试账号成功`);
          reload();
        }
      },
    });
  };

  return (
    <Dropdown
      menu={{
        items: [
          {
            key: 'set-test',
            label: '设置测试账号',
            onClick: () => handleSetup(true),
            authId: '2164',
          },
          {
            key: 'cancel-test',
            label: '取消测试账号',
            onClick: () => handleSetup(false),
            authId: '2164',
          },
        ],
      }}
    >
      <Button icon={<DownOutlined />} iconPosition="end">
        设置测试账号
      </Button>
    </Dropdown>
  );
};
