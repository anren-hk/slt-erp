import type { TableColumnType } from '@slt/base-ui';
import {
  ColumnWidth,
  GoodsImage,
  Space,
  TableOperationGroup,
  Typography,
} from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  tmsLogisticsStandardTemplateChannelPlatform,
  type LogisticsUserDefinedTemplatePageDTO,
} from '@slt/services';

export const getColumns = (props: {
  /**编辑 */
  handleEdit: (id: string) => void;
  /**设为默认 */
  handleSetDefaultTemplate: (id: string) => Promise<void>;
  /**删除 */
  handleDelete: (id: string) => void;
  /**复制 */
  handleCopy: (id: string) => Promise<void>;
}): TableColumnType<LogisticsUserDefinedTemplatePageDTO>[] => {
  const { handleEdit, handleDelete, handleCopy, handleSetDefaultTemplate } =
    props;
  return [
    {
      width: ColumnWidth.Action,
      title: '模板编号',
      dataIndex: 'templateNo',
      key: 'templateNo',
    },
    {
      width: ColumnWidth.Action,
      title: '模板名称',
      dataIndex: 'templateName',
      key: 'templateName',
    },
    {
      width: ColumnWidth.Action,
      title: '面单渠道',
      dataIndex: 'channelName',
      key: 'channelName',
      render: (text, record) => {
        const { channelLogo } = record;
        return (
          <Space>
            {channelLogo ? <GoodsImage size="small" src={channelLogo} /> : null}
            {text}
          </Space>
        );
      },
    },
    {
      width: ColumnWidth.Action,
      title: '打印机名称',
      dataIndex: 'printer',
      key: 'printer',
    },
    {
      width: ColumnWidth.Action,
      title: '模板尺寸',
      dataIndex: 'width',
      key: 'width',
      render: (_, record) => {
        const { width, height } = record;
        return width && height ? (
          <>
            {width}mm*{height}mm
          </>
        ) : null;
      },
    },
    {
      width: ColumnWidth.Action,
      title: '创建时间',
      dataIndex: 'gmtCreate',
      key: 'gmtCreate',
    },
    {
      width: ColumnWidth.Action,
      title: '更新时间',
      dataIndex: 'gmtModified',
      key: 'gmtModified',
    },
    {
      width: ColumnWidth.Remark,
      title: '默认模板',
      dataIndex: 'preset',
      key: 'preset',
      render: (value) => (value ? '是' : '否'),
    },
    {
      width: ColumnWidth.Action,
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
    },
    {
      fixed: 'right',
      width: ColumnWidth.Action,
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      render: (_, record) => {
        const { id, preset } = record;
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <Typography.Link onClick={() => handleEdit(id)} authId="2031">
                    编辑
                  </Typography.Link>
                ),
                key: '1',
                show: true,
                authId: '2031',
              },
              {
                label: (
                  <Typography.Link
                    onClick={() => handleSetDefaultTemplate(id)}
                    authId="2066"
                  >
                    设为默认
                  </Typography.Link>
                ),
                key: '2',
                show: !preset,
                authId: '2066',
              },
              {
                label: (
                  <Typography.Link onClick={() => handleCopy(id)} authId="2030">
                    复制
                  </Typography.Link>
                ),
                key: '3',
                show: true,
                authId: '2030',
              },
              {
                label: (
                  <Typography.Link
                    authId="2032"
                    onClick={() => handleDelete(id)}
                  >
                    删除
                  </Typography.Link>
                ),
                key: '4',
                show: true,
                authId: '2032',
              },
            ]}
          />
        );
      },
    },
  ];
};

export const getSearchColumns = (): QueryFormListItem[] => {
  return [
    {
      type: 'apiSelect',
      formItemProps: {
        label: '面单渠道',
        name: 'channelNo',
      },
      fieldProps: {
        request: tmsLogisticsStandardTemplateChannelPlatform,
        allowClear: true,
        fieldNames: {
          label: 'channelName',
          value: 'channelCode',
        },
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '模板名称',
        name: 'templateName',
      },
      fieldProps: {
        maxLength: 30,
      },
    },
  ];
};
