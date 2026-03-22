import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth, Flex, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { type BizTableRef, type QueryFormListItem } from '@slt/biz-ui';
import { type RefObject } from 'react';
import PromotionMallModal from '../supplierDistributionMallDetail/PromotionMallModal';
import { StatusEnum } from './constants';
import { iacUserSelectInputMore } from '@slt/services';

export const useGetColumns = (
  promotionChannelsModalRef: RefObject<{
    openModal: (id: number | string) => void;
  }>,
  tableRef: RefObject<BizTableRef<CommonRecord>>,
  showEditBtn?: boolean,
  showCheckPromotionBtn?: boolean,
  showGoPromotionBtn?: boolean,
): Array<TableColumnType<CommonRecord>> => {
  const { openTab } = useOpenTab();
  return [
    {
      title: '渠道名称',
      key: 'channelName',
    },
    {
      title: '联系人',
      key: 'contactPerson',
      // render: (value) => AnnouncementTypeEnum[value],
    },
    {
      title: '手机号',

      key: 'contactMobile',
    },
    {
      title: '状态',
      key: 'enable',
      render: (value) => StatusEnum[value ? 1 : 0],
    },
    {
      title: '创建人',
      key: 'createUserName',
    },
    {
      title: '创建时间',
      key: 'gmtCreate',
    },
    {
      title: '最近修改人',
      key: 'modifiedUserName',
    },
    {
      title: '最近修改时间',
      key: 'gmtModified',
    },

    {
      title: '操作',
      key: 'opts',
      fixed: 'right',
      width: ColumnWidth.Action,
      render: (_, record) => {
        return (
          <Flex gap={6}>
            {showEditBtn ? (
              <Typography.Link
                onClick={() => {
                  if (promotionChannelsModalRef.current) {
                    promotionChannelsModalRef.current.openModal(record.id);
                  }
                }}
              >
                编辑
              </Typography.Link>
            ) : (
              <></>
            )}
            {showCheckPromotionBtn ? (
              <Typography.Link
                onClick={() => {
                  openTab(routerMap.mallPromotionChannelsDetail.route, {
                    search: { id: record.id },
                    canBack: true,
                    refresh: true,
                  });
                }}
              >
                查看推广效果
              </Typography.Link>
            ) : (
              <></>
            )}
            {record.enable && showGoPromotionBtn ? (
              <PromotionMallModal
                isDisabledChannelCheckboxAndSelect
                isShowAddChannelBtn={false}
                showHiddenFormItemList={[]}
              >
                {(onClick) => {
                  return (
                    <Typography.Link
                      authId="972"
                      onClick={() => onClick(record.contactId)}
                    >
                      去推广
                    </Typography.Link>
                  );
                }}
              </PromotionMallModal>
            ) : null}
          </Flex>
        );
      },
    },
  ];
};

export const searchColumns: Array<QueryFormListItem> = [
  {
    type: 'input',
    formItemProps: {
      label: '推广渠道名称',
      name: 'channelName',
    },
    fieldProps: {
      placeholder: '请输入',
    },
  },
  {
    key: 'contactId',
    type: 'staffSelect',
    fieldProps: {
      allowClear: true,
      params: {
        pageQuery: true,
      },
      placeholder: '请选择联系人',
      fieldNames: { label: 'label', value: 'value' },
      request: iacUserSelectInputMore,
      optionRender: (option: CommonRecord) => {
        const { label, departmentName } = option.data;
        return (
          <Typography.Text>
            {label}({departmentName ?? ''})
          </Typography.Text>
        );
      },
    },
    formItemProps: {
      label: '联系人',
      name: 'contactId',
    },
  },
  {
    type: 'input',
    formItemProps: {
      label: '手机号',
      name: 'contactMobile',
    },
    fieldProps: {
      placeholder: '请输入',
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '状态',
      name: 'enable',
    },
    fieldProps: {
      placeholder: '请选择',

      options: [
        { label: '停用', value: 0 },
        { label: '启用', value: 1 },
      ],
    },
  },
];
