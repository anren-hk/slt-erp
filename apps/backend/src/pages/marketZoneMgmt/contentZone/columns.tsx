import {
  ColorPicker,
  TableOperationGroup,
  Typography,
  type FormItemConfigDTO,
  type TableColumnType,
} from '@slt/base-ui';
import { enumTransformArray, enumTransformMap } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  MarketContentTargetType,
  type BmsContentZoneBossPageVO,
  type BmsContentZoneDetailBossPageMarketVO,
  type BmsContentZoneDetailBossPageSupplierVO,
  type CustomerTagVO,
} from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';
import { isNil } from 'lodash-es';
import type { ReactElement } from 'react';
import { bannerImageUploadProps } from '../constants';
import { TableRowMove } from '../TableRowMove';

/** 内容专区columns */
export const getContentZoneTableColumns = (p: {
  canEditContentZone: boolean;
  renderEditNode: (record: BmsContentZoneBossPageVO) => ReactElement;
  renderSetSupplierNode: (record: BmsContentZoneBossPageVO) => ReactElement;
  renderSetGoodsNode: (record: BmsContentZoneBossPageVO) => ReactElement;
}): Array<TableColumnType<BmsContentZoneBossPageVO>> => {
  const {
    canEditContentZone,
    renderEditNode,
    renderSetSupplierNode,
    renderSetGoodsNode,
  } = p;

  return [
    { title: '专区名称', key: 'name', width: 'action' },
    {
      title: '专区对象',
      key: 'targetType',
      width: 'common',
      render: (targetType) => {
        return targetType
          ? enumTransformMap(MarketContentTargetType)[targetType]
          : PLACEHOLDER;
      },
    },
    { title: '数量', key: 'zoneDetailCount', width: 'number' },
    { title: '创建人', key: 'createUserName', width: 'remark' },
    { title: '创建时间', key: 'gmtCreate', width: 'time' },
    { title: '最近修改人', key: 'modifiedUserName', width: 'remark' },
    { title: '最近修改时间', key: 'gmtModified', width: 'time' },
    {
      title: '操作',
      key: 'opts',
      width: 'time',
      fixed: 'right',
      render: (_, record) => {
        const { targetType } = record;

        return (
          <TableOperationGroup
            operationList={[
              {
                label: renderEditNode(record),
                key: '编辑',
                show: canEditContentZone,
              },
              {
                label: renderSetSupplierNode(record),
                key: '设置供应商',
                show: targetType === MarketContentTargetType['供应商'],
              },
              {
                label: renderSetGoodsNode(record),
                key: '设置商品',
                show: targetType === MarketContentTargetType['平台商品'],
              },
            ]}
          />
        );
      },
    },
  ];
};

export const queryFormSearchColumns: Array<QueryFormListItem> = [
  { type: 'input', formItemProps: { label: '专区名称', name: 'name' } },
  {
    type: 'select',
    formItemProps: { label: '专区名称', name: 'targetType' },
    fieldProps: {
      options: enumTransformArray(MarketContentTargetType),
    },
  },
];

export const getAddOrEditFormItems = (p: {
  type: 'add' | 'edit';
}): Array<FormItemConfigDTO> => {
  const { type } = p;
  const isEdit = type === 'edit';

  return [
    {
      type: 'input',
      formItemProps: {
        label: '专区名称',
        name: 'name',
        rules: [{ required: true, message: '请输入专区名称' }],
      },
      fieldProps: {
        maxLength: 10,
        showCount: true,
      },
    },
    {
      type: 'radio',
      formItemProps: {
        label: '专区对象',
        name: 'targetType',
        rules: [{ required: true, message: '请选择专区对象' }],
      },
      fieldProps: {
        options: enumTransformArray(MarketContentTargetType),
        disabled: isEdit,
      },
    },
    {
      type: 'mediaUpload',
      formItemProps: {
        label: 'PC端专区头图',
        name: 'pcImg',
        rules: [{ required: true, message: '请上传PC端专区头图' }],
      },
      fieldProps: bannerImageUploadProps,
    },
    {
      type: 'mediaUpload',
      formItemProps: {
        label: '小程序端专区头图',
        name: 'wxImg',
        rules: [{ required: true, message: '请上传小程序端专区头图' }],
      },
      fieldProps: bannerImageUploadProps,
    },
    {
      formItemProps: {
        label: '背景色',
        name: 'backgroundColor',
        rules: [{ required: true, message: '请选择背景色' }],
      },
      renderFormItem: () => {
        return <ColorPicker format="hex" showText />;
      },
    },
  ];
};

/** 设置供应商弹窗列表 */
export const getSupplierModalTableColumns = (p: {
  dataSource: BmsContentZoneDetailBossPageSupplierVO[];
  handleMove: (p: {
    record: BmsContentZoneDetailBossPageSupplierVO;
    index: number;
    opt: 'up' | 'down' | 'top';
  }) => Promise<void>;
  handleDelete: (ids: Array<string>) => void;
}): Array<TableColumnType<BmsContentZoneDetailBossPageSupplierVO>> => {
  const { dataSource, handleMove, handleDelete } = p;

  return [
    {
      key: 'rowIndex',
      render: (_value, _record, index) =>
        !isNil(index) ? index + 1 : PLACEHOLDER,
    },
    { title: '供应商名称', key: 'tenantName', width: 'action', ellipsis: true },
    {
      title: '平台标签',
      key: 'platformTagList',
      ellipsis: true,
      render: (platformTagList?: Array<CustomerTagVO>) => {
        return (
          <Typography.Text ellipsis>
            {platformTagList?.length
              ? platformTagList.map((r) => r.tagName).join('、')
              : PLACEHOLDER}
          </Typography.Text>
        );
      },
    },
    {
      title: '操作',
      key: 'opts',
      width: 'action',
      render: (_, record) => {
        const totalCount = dataSource.length;
        const index = dataSource.findIndex((r) => r.id === record.id);
        const isFirst = index === 0;
        const isLast = index === totalCount - 1;

        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <TableRowMove
                    opt="top"
                    canMove={!isFirst}
                    onClick={() => {
                      handleMove({ record, index, opt: 'top' });
                    }}
                  />
                ),
                key: '置顶',
                show: true,
              },
              {
                label: (
                  <TableRowMove
                    opt="up"
                    canMove={!isFirst}
                    onClick={() => {
                      handleMove({ record, index, opt: 'up' });
                    }}
                  />
                ),
                key: '上移',
                show: true,
              },
              {
                label: (
                  <TableRowMove
                    opt="down"
                    canMove={!isLast}
                    onClick={() => {
                      handleMove({ record, index, opt: 'down' });
                    }}
                  />
                ),
                key: '下移',
                show: true,
              },
              {
                label: (
                  <Typography.Link
                    className="select-none"
                    onClick={() => {
                      handleDelete([record.id]);
                    }}
                  >
                    移除
                  </Typography.Link>
                ),
                key: '移除',
                show: true,
              },
            ]}
            actionColWidth={240}
          />
        );
      },
    },
  ];
};

/** 设置商品弹窗列表 */
export const getGoodsModalTableColumns = (p: {
  dataSource: Array<BmsContentZoneDetailBossPageMarketVO>;
  handleMove: (p: {
    record: BmsContentZoneDetailBossPageMarketVO;
    index: number;
    opt: 'up' | 'down' | 'top';
  }) => Promise<void>;
  handleDelete: (ids: Array<string>) => void;
}): Array<TableColumnType<BmsContentZoneDetailBossPageMarketVO>> => {
  const { dataSource, handleMove, handleDelete } = p;

  return [
    {
      key: 'rowIndex',
      render: (_value, _record, index) =>
        !isNil(index) ? index + 1 : PLACEHOLDER,
    },
    {
      title: '商品名称',
      key: 'platformDistributionSpuName',
      width: 'remark',
      ellipsis: true,
    },
    { title: 'ISBN', key: 'isbn', width: 'remark', ellipsis: true },
    { title: '所属分类', key: 'categoryName', width: 'remark', ellipsis: true },
    { title: '上架供应商', key: 'tenantName', width: 'remark', ellipsis: true },
    {
      title: '商品标签',
      key: 'tagDTOList',
      width: 'remark',
      ellipsis: true,
      render: (tagDTOList?: Array<CustomerTagVO>) => {
        return (
          <Typography.Text ellipsis>
            {tagDTOList?.length
              ? tagDTOList.map((r) => r.tagName).join('、')
              : PLACEHOLDER}
          </Typography.Text>
        );
      },
    },
    {
      title: '被选品数',
      key: 'selectedCount',
      width: 'number',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'opts',
      width: 'action',
      fixed: 'right',
      render: (_, record) => {
        const totalCount = dataSource.length;
        const index = dataSource.findIndex((r) => r.id === record.id);
        const isFirst = index === 0;
        const isLast = index === totalCount - 1;

        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <TableRowMove
                    opt="top"
                    canMove={!isFirst}
                    onClick={() => {
                      handleMove({ record, index, opt: 'top' });
                    }}
                  />
                ),
                key: '置顶',
                show: true,
              },
              {
                label: (
                  <TableRowMove
                    opt="up"
                    canMove={!isFirst}
                    onClick={() => {
                      handleMove({ record, index, opt: 'up' });
                    }}
                  />
                ),
                key: '上移',
                show: true,
              },
              {
                label: (
                  <TableRowMove
                    opt="down"
                    canMove={!isLast}
                    onClick={() => {
                      handleMove({ record, index, opt: 'down' });
                    }}
                  />
                ),
                key: '下移',
                show: true,
              },
              {
                label: (
                  <Typography.Link
                    className="select-none"
                    onClick={() => {
                      handleDelete([record.id]);
                    }}
                  >
                    移除
                  </Typography.Link>
                ),
                key: '移除',
                show: true,
              },
            ]}
            actionColWidth={240}
          />
        );
      },
    },
  ];
};
