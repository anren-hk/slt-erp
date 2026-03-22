import {
  ColumnWidth,
  TableOperationGroup,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import { enumToOptions, PublisherManagementStatus } from '@slt/utils';
import { useMemo } from 'react';
import type { PublisherInfoVo } from '@slt/services';

type ColumnProps = {
  editPublisherManagement: (id: string) => void;
  singleDeletePublisherManagement: (id: string) => void;
};

export const useColumn = (props: ColumnProps) => {
  const { singleDeletePublisherManagement, editPublisherManagement } = props;

  const tableColumns: TableColumnType<PublisherInfoVo>[] = useMemo(() => {
    return [
      {
        width: ColumnWidth.Remark,
        title: '出版社编号',
        dataIndex: 'merchantNo',
        key: 'merchantNo',
        render: (_, record) => {
          const { merchantNo } = record?.baseInfo || {};
          return <span>{merchantNo}</span>;
        },
      },
      {
        width: ColumnWidth.Remark,
        title: '出版社名称',
        dataIndex: 'merchantCustomName',
        key: 'merchantCustomName',
        render: (_, record) => {
          const { merchantCustomName } = record?.baseInfo || {};
          return <span>{merchantCustomName}</span>;
        },
      },
      {
        width: ColumnWidth.Remark,
        title: '备注',
        dataIndex: 'remark',
        key: 'remark',
        render: (_, record) => {
          const { remark } = record?.baseInfo || {};
          return <span>{remark}</span>;
        },
      },
      {
        width: ColumnWidth.Remark,
        title: '联系人',
        dataIndex: 'contactName',
        key: 'contactName',
        render: (_, record) => {
          const { contactName } = record?.contactInfo || {};
          return <span>{contactName}</span>;
        },
      },
      {
        width: ColumnWidth.Remark,
        title: '手机号',
        dataIndex: 'mobile',
        key: 'mobile',
        render: (_, record) => {
          const { mobile } = record?.contactInfo || {};
          return <span>{mobile}</span>;
        },
      },
      {
        width: ColumnWidth.Remark,
        title: '联系地址',
        dataIndex: 'address',
        key: 'address',
        render: (_, record) => {
          const { cascadeNodeList } = record?.contactInfo || {};
          const address = cascadeNodeList?.map((item) => item.label).join('');

          return address;
        },
      },
      {
        width: ColumnWidth.Remark,
        title: '详细地址',
        dataIndex: 'detailAddress',
        key: 'detailAddress',
        render: (_, record) => {
          const { detailAddress } = record?.contactInfo || {};
          return <span>{detailAddress}</span>;
        },
      },
      {
        width: ColumnWidth.Remark,
        title: '账户名称',
        dataIndex: 'accountName',
        key: 'accountName',
        render: (_, record) => {
          const { accountName } = record?.accountInfo || {};
          return <span>{accountName}</span>;
        },
      },
      {
        width: ColumnWidth.Remark,
        title: '银行账号',
        dataIndex: 'bankAccount',
        key: 'bankAccount',
        render: (_, record) => {
          const { bankAccount } = record?.accountInfo || {};
          return <span>{bankAccount}</span>;
        },
      },
      {
        width: ColumnWidth.Remark,
        title: '开户银行',
        dataIndex: 'openingBank',
        key: 'openingBank',
        render: (_, record) => {
          const { openingBank } = record?.accountInfo || {};
          return <span>{openingBank}</span>;
        },
      },
      {
        width: ColumnWidth.Remark,
        title: '开户行号',
        dataIndex: 'openingBankNo',
        key: 'openingBankNo',
        render: (_, record) => {
          const { openingBankNo } = record?.accountInfo || {};
          return <span>{openingBankNo}</span>;
        },
      },
      {
        width: ColumnWidth.Remark,
        title: '状态',
        dataIndex: 'enable',
        key: 'enable',
        render: (_, record) => {
          const { enable } = record?.baseInfo || {};
          return <span>{enable ? '启用' : '停用'}</span>;
        },
      },
      {
        width: ColumnWidth.Action,
        title: '操作',
        key: 'action',
        fixed: 'right',
        render: (_, record) => (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <Typography.Link
                    authId={{
                      authId: '2214',
                      authType: 'hidden',
                    }}
                    onClick={() => {
                      editPublisherManagement(record.id);
                    }}
                  >
                    编辑
                  </Typography.Link>
                ),
                key: 'edit',
                show: true,
              },
              {
                label: (
                  <Typography.Link
                    authId={{
                      authId: '2217',
                      authType: 'hidden',
                    }}
                    onClick={() => {
                      singleDeletePublisherManagement(record.id);
                    }}
                  >
                    删除
                  </Typography.Link>
                ),
                key: 'del',
                show: true,
              },
            ]}
          />
        ),
      },
    ];
  }, [editPublisherManagement, singleDeletePublisherManagement]);

  const searchColumns: QueryFormListItem[] = useMemo(() => {
    return [
      {
        type: 'input',
        formItemProps: {
          label: '快捷查询',
          name: 'quickQuery',
        },
        fieldProps: {
          placeholder: '请输入名称/编码/备注',
        },
      },
      {
        type: 'select',
        fieldProps: {
          maxTagCount: 'responsive',
          options: enumToOptions(PublisherManagementStatus),
        },
        formItemProps: {
          label: '启用状态',
          name: 'enable',
        },
      },
    ];
  }, []);

  return { searchColumns, tableColumns };
};
