import {
  Button,
  ColumnWidth,
  Flex,
  Form,
  Modal,
  msgSuccess,
  msgWarn,
  Space,
  Typography,
} from '@slt/base-ui';
import { BizTable, GoodsCategoryCascader, type BizTableRef } from '@slt/biz-ui';
import {
  platformCategoryMappingList,
  basicPlatformCategoryMappingDelete,
} from '@slt/services';
import type { ReactElement } from 'react';
import { forwardRef, useCallback, useMemo, useRef } from 'react';

import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import PlatformCategorySelect from './PlatformCategorySelect';
import { PlatformMappingModal } from './PlatformMappingModal';
import { authIdsMap } from '@/constants/authIds';

export type PlatformCategoryMappingMainContentRef = {
  reloadTable: () => void;
};

interface PromotionChannelsModalRef {
  openModal: (id?: string | number) => void;
}

const MainContent = forwardRef<PlatformCategoryMappingMainContentRef, any>(
  (props, ref) => {
    const { platformType } = props;
    const tableRef = useRef<BizTableRef<CommonRecord>>(null);
    const platformMappingModalRef = useRef<PromotionChannelsModalRef>(null);
    const [form] = Form.useForm<CommonRecord>();

    const { mutate: basicPlatformCategoryMappingDeleteMutateMutate } =
      useMutation(basicPlatformCategoryMappingDelete);

    const handelDel = useCallback(
      async (selectedRows: string[]) => {
        Modal.confirm({
          title: '提示',
          content: '是否删除该映射关系',
          onOk: async () => {
            const res = await basicPlatformCategoryMappingDeleteMutateMutate({
              ids: selectedRows.join(','),
            });
            if (res.success) {
              msgSuccess('删除成功');
              reload();
            }
          },
        });
      },
      [basicPlatformCategoryMappingDeleteMutateMutate],
    );

    const columns = useMemo(() => {
      return [
        {
          title: '选品市场分类',
          key: 'channelName',
          width: 350,
          render: (
            _: any,
            record: {
              innerLink: {
                categoryId: string;
                categoryName: string;
                parentCategoryId: string;
              }[];
            },
          ) => {
            const categoryNames = record.innerLink.map(
              (item: {
                categoryId: string;
                categoryName: string;
                parentCategoryId: string;
              }) => item.categoryName,
            );
            return (
              <Typography.Text>{categoryNames.join(' > ')}</Typography.Text>
            );
          },
        },
        {
          title: '平台类目',
          width: 350,
          key: 'contactPerson',
          render: (
            _: any,
            record: {
              outerLink: {
                categoryId: string;
                categoryName: string;
                parentCategoryId: string;
              }[];
            },
          ) => {
            const categoryNames = record.outerLink.map(
              (item: {
                categoryId: string;
                categoryName: string;
                parentCategoryId: string;
              }) => item.categoryName,
            );
            return (
              <Typography.Text>{categoryNames.join(' > ')}</Typography.Text>
            );
          },
        },
        {
          title: '操作',
          key: 'opts',
          fixed: 'right',
          width: ColumnWidth.Action,
          render: (_: any, record: { id: string }) => {
            return (
              <Flex>
                <Space>
                  <Typography.Link
                    authId={authIdsMap.platformCategoryMapping.edit}
                    onClick={() => {
                      if (platformMappingModalRef.current) {
                        platformMappingModalRef.current.openModal(record.id);
                      }
                    }}
                  >
                    编辑
                  </Typography.Link>
                  <Typography.Link
                    onClick={() => {
                      handelDel([record.id]);
                    }}
                    authId={authIdsMap.platformCategoryMapping.del}
                  >
                    删除
                  </Typography.Link>
                </Space>
              </Flex>
            );
          },
        },
      ];
    }, [handelDel]);
    const searchColumns = useMemo(() => {
      return [
        {
          formItemProps: {
            label: '选品市场分类',
            name: 'innerCategoryId',
          },
          renderFormItem: () => (
            <GoodsCategoryCascader showSearch labelInValue={false} />
          ),
        },
        {
          formItemProps: {
            label: '平台类目',
            name: 'outerCategoryId',
          },
          renderFormItem: () => (
            <PlatformCategorySelect platformType={platformType} />
          ),
        },
      ];
    }, [platformType]);

    const reload = async () => {
      await tableRef.current?.reload();
    };

    const handleBatchDel = useCallback(async () => {
      const selectedRows = tableRef.current?.getSelectedRows().selectedRowKeys;
      if (!selectedRows || selectedRows.length === 0) {
        msgWarn('请先勾选数据');
        return;
      }

      handelDel(selectedRows);
    }, [handelDel]);

    const leftToolbar = useMemo((): ReactElement => {
      return (
        <Space>
          <Button
            authId={authIdsMap.platformCategoryMapping.add}
            type="primary"
            onClick={() => {
              if (platformMappingModalRef.current) {
                platformMappingModalRef.current.openModal();
              }
            }}
          >
            新增映射
          </Button>
          <Button
            authId={authIdsMap.platformCategoryMapping.del}
            onClick={handleBatchDel}
          >
            批量删除
          </Button>
        </Space>
      );
    }, [handleBatchDel]);

    return (
      <>
        <BizTable
          showRowIndex
          //  resizableHeader={false}
          // manualRequest
          table={{
            id: 'platformCategoryMapping',
            columns,
            columnsSetting: false,
            tableRef,
            rowSelection: { type: 'checkbox' },
            rowKey: 'id',
            className: 'h-full',
            wrapperClassName: 'px-[12px]',
          }}
          search={{ searchColumns, form }}
          requestConfig={{
            api: {
              url: platformCategoryMappingList,
            },
            extraParams: {
              platformType,
            },
          }}
          toolbar={{
            left: leftToolbar,
          }}
        />

        <PlatformMappingModal
          platformType={platformType}
          ref={platformMappingModalRef}
          reload={reload}
        />
      </>
    );
  },
);

export default MainContent;
