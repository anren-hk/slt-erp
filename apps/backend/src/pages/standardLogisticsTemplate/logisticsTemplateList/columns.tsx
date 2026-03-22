import type { TableColumnType } from '@slt/base-ui';
import {
  ColumnWidth,
  GoodsImage,
  LocalSearchSelect,
  Switch,
} from '@slt/base-ui';
import { isNil } from 'lodash-es';
import type { QueryFormListItem } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import { templateTypeOptions } from '../constants';

export const getColumns = (props: {
  onEnable: (id: string, value: boolean) => void;
  onTemplateTypeChange: (id: string, value: number) => void;
}): TableColumnType<CommonRecord>[] => {
  const { onEnable, onTemplateTypeChange } = props;
  return [
    {
      width: ColumnWidth.Remark,
      title: '模板名称',
      dataIndex: 'platformTemplateName',
      key: 'platformTemplateName',
    },
    {
      width: ColumnWidth.Remark,
      title: '物流资源名称',
      dataIndex: 'logisticsName',
      key: 'logisticsName',
    },
    {
      width: ColumnWidth.Remark,
      title: '物流资源编码',
      dataIndex: 'logisticsCode',
      key: 'logisticsCode',
    },
    {
      width: ColumnWidth.Remark,
      title: '渠道面单代码',
      dataIndex: 'platformWaybillCode',
      key: 'platformWaybillCode',
    },
    {
      width: ColumnWidth.Remark,
      title: '模板ID',
      dataIndex: 'platformTemplateId',
      key: 'platformTemplateId',
    },
    {
      width: ColumnWidth.Remark,
      title: '品牌',
      dataIndex: 'brandName',
      key: 'brandName',
    },
    {
      width: ColumnWidth.Action,
      title: '模板类型',
      dataIndex: 'templateType',
      key: 'templateType',
      render: (value, record) => {
        const { id } = record;
        return !isNil(value) ? (
          <LocalSearchSelect
            className="w-full"
            options={templateTypeOptions}
            value={Number(value)}
            onChange={(val) => onTemplateTypeChange(id, val)}
          />
        ) : (
          '-'
        );
      },
    },
    {
      width: ColumnWidth.Action,
      title: '面单尺寸',
      dataIndex: 'waybillWidth',
      key: 'waybillWidth',
      render: (_, record) => {
        const { waybillWidth, waybillHeight } = record;
        return !isNil(waybillWidth) && !isNil(waybillHeight) ? (
          <>
            {waybillWidth}mm*{waybillHeight}mm
          </>
        ) : null;
      },
    },
    {
      width: ColumnWidth.Action,
      title: '自定义区尺寸',
      dataIndex: 'customizeHeight',
      key: 'customizeHeight',
      render: (_, record) => {
        const { customizeWidth, customizeHeight } = record;
        return !isNil(customizeWidth) && !isNil(customizeHeight) ? (
          <>
            {customizeWidth}mm*{customizeHeight}mm
          </>
        ) : null;
      },
    },
    {
      width: ColumnWidth.RowIndex,
      title: '启用状态',
      dataIndex: 'enable',
      key: 'enable',
      render: (val, record) => {
        const { id } = record;
        return (
          <Switch
            checked={val}
            onChange={(value) => onEnable(id, value)}
            enableAuthId="2087"
            disuseAuthId="2088"
          />
        );
      },
    },
    {
      width: ColumnWidth.Action,
      title: '模板URL',
      dataIndex: 'logisticsTemplateUrl',
      key: 'logisticsTemplateUrl',
      render: (text) => {
        return text ? (
          <a href={text} target="_blank" rel="noreferrer">
            {text}
          </a>
        ) : null;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '预览图片',
      dataIndex: 'imageUrl',
      key: 'imageUrl',
      render: (val) => {
        return val ? <GoodsImage size="small" src={val} /> : null;
      },
    },
    {
      width: ColumnWidth.Action,
      title: '更新时间',
      dataIndex: 'gmtModified',
      key: 'gmtModified',
    },
  ];
};

export const getSearchColumns = (): QueryFormListItem[] => {
  return [
    {
      type: 'input',
      formItemProps: {
        label: '模板名称',
        name: 'platformTemplateName',
      },
      fieldProps: {
        maxLength: 30,
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '物流资源名称',
        name: 'logisticsResourceName',
      },
    },
    {
      type: 'localSearchSelect',
      formItemProps: {
        label: '模板类型',
        name: 'templateType',
      },
      fieldProps: {
        options: templateTypeOptions,
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '启用状态',
        name: 'enable',
      },
      fieldProps: {
        options: [
          { label: '启用', value: 1 },
          { label: '停用', value: 0 },
        ],
      },
    },
  ];
};
