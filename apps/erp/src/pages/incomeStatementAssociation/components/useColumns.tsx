import { useMemo, type RefObject } from 'react';
import {
  Modal,
  msgSuccess,
  TableOperationGroup,
  Typography,
  TypographyV2,
} from '@slt/base-ui';
import {
  OperationLogModal,
  type BizTableColumnType,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';

import { SystemLogType } from '@slt/utils';

import {
  stockPlatformCategoryRelationBind,
  stockPlatformCategoryRelationUnBind,
  stockPlatformCategoryRelationUpdateBind,
  type CategoryRelationListDTO,
} from '@slt/services';
import { type CommonRecord } from '@slt/base-utils';
import { routerMap } from '@/router/routerMap';
import { ProjectSelectModal } from '@/components/biz/projectSelectModal/ProjectSelectModal';
import { FinanceProjectType } from '@/components/biz/addFinanceProjectModal/types';
import { net } from '@slt/net';
import { authIdsMap } from '@/constants/authIds';
import { createStyles } from 'antd-style';
import { useOpenTab } from '@/hooks/useOpenTab';

export const useColumns = (tableRef: RefObject<BizTableRef<CommonRecord>>) => {
  const { styles } = useStyles();

  const { openTab } = useOpenTab();

  // 跳转到费用项目页面
  const handleToFinanceFeePage = (value: string) => {
    openTab(routerMap.financeFee.route, {
      tabSearch: {
        labelValue: value,
      },
    });
  };

  const searchColumns = useMemo<QueryFormListItem[]>(() => {
    return [
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入账单项目名称',
        },
        formItemProps: {
          label: '账单项目名称',
          name: 'platformCategoryName',
        },
      },
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入利润表项目名称',
        },
        formItemProps: {
          label: '利润表费用项目',
          name: 'categoryName',
          labelCol: {
            flex: '90px',
          },
        },
      },
    ];
  }, []);

  const columns = useMemo<BizTableColumnType<CategoryRelationListDTO>[]>(() => {
    return [
      {
        title: '账单项目名称',
        dataIndex: 'platformCategoryName',
        key: 'platformCategoryName',
      },
      {
        title: '关联利润表费用项目',
        dataIndex: 'categoryName',
        key: 'categoryName',
      },
      {
        title: '利润表费用编码',
        dataIndex: 'categoryNo',
        key: 'categoryNo',
        render: (value: string) => {
          return (
            <TypographyV2.Link onClick={() => handleToFinanceFeePage(value)}>
              {value}
            </TypographyV2.Link>
          );
        },
      },
      {
        title: '绑定方式',
        dataIndex: 'bindTypeName',
        key: 'bindTypeName',
      },
      {
        title: '操作',
        width: 'action',
        key: 'opts',
        render: (_, record) => {
          const {
            bindId,
            platformCategoryId,
            platformCategoryName,
            categoryName,
            categoryId,
          } = record;
          return (
            <TableOperationGroup
              operationList={[
                {
                  label: (
                    <ProjectSelectModal
                      wrapperClassName={
                        styles.incomeStatementAssociation_projectSelectModal
                      }
                      isOnlySelectCostItem
                      trigger={(showModal) => {
                        return (
                          <Typography.Link onClick={showModal}>
                            绑定
                          </Typography.Link>
                        );
                      }}
                      onOk={async (
                        value: { projectId: string; name: string }[],
                      ) => {
                        const { projectId: categoryId, name: categoryName } =
                          value[0];
                        const res = bindId
                          ? await net.fetch(
                              stockPlatformCategoryRelationUpdateBind({
                                bindId,
                                platformCategoryId,
                                platformCategoryName,
                                categoryName,
                                categoryId,
                              }),
                            )
                          : await net.fetch(
                              stockPlatformCategoryRelationBind({
                                platformCategoryId,
                                platformCategoryName,
                                categoryName,
                                categoryId,
                              }),
                            );

                        if (res.success) {
                          msgSuccess('绑定成功');
                          tableRef.current?.reload();
                        }
                      }}
                      tabItemTypes={[FinanceProjectType['费用项目']]}
                    />
                  ),
                  key: '绑定',
                  show: true,
                  authId: authIdsMap.incomeStatementAssociation.bind,
                },
                {
                  label: (
                    <Typography.Link
                      onClick={() => {
                        Modal.confirm({
                          title: '提示',
                          content: '是否确认移除绑定的利润表项目?',
                          onOk: async () => {
                            const res = await net.fetch(
                              stockPlatformCategoryRelationUnBind({
                                bindId,
                                platformCategoryId,
                                platformCategoryName,
                                categoryName,
                                categoryId,
                              }),
                            );
                            if (res.success) {
                              msgSuccess('移除成功');
                              tableRef.current?.reload();
                            }
                          },
                        });
                      }}
                    >
                      移除
                    </Typography.Link>
                  ),
                  key: '移除',
                  show: !!bindId,
                  authId: authIdsMap.incomeStatementAssociation.remove,
                },
                {
                  label: (
                    <OperationLogModal
                      operateModule="利润表费用项目关联"
                      searchSource={SystemLogType.ERP}
                      id={platformCategoryId}
                      tableId="1736304327"
                    />
                  ),
                  key: 'log',
                  show: true,
                  authId: authIdsMap.incomeStatementAssociation.log,
                },
              ]}
            />
          );
        },
      },
    ];
  }, [tableRef]);

  return { columns, searchColumns };
};

const useStyles = createStyles(({ css }) => ({
  incomeStatementAssociation_projectSelectModal: css`
    .ant-tabs-tab-btn {
      display: flex;
      justify-content: center;
    }
    .ant-tabs-ink-bar,
    .ant-tabs-tab-btn {
      width: 60px;
    }
  `,
}));
