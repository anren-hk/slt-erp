import {
  Alert,
  Flex,
  Modal,
  Space,
  Tabs,
  Typography,
  Button,
  msgInfo,
  msgSuccess,
  Form,
} from '@slt/base-ui';
import { useCallback, useMemo, useRef, useState, type RefObject } from 'react';

import { useColumns } from './useColumns';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import {
  stockPlatformCategoryRelationBatchUnBind,
  stockPlatformCategoryRelationList,
} from '@slt/services';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { defaultEmptySelectMessage } from '@slt/utils';
import IncomeStatementExampleModal from './IncomeStatementExampleModal';
import { authIdsMap } from '@/constants/authIds';
import { net } from '@slt/net';
import { isNil } from 'lodash-es';
import type { CommonRecord } from '@slt/base-utils';
import { FunctionDescription } from './FunctionDescription';

const MainContent = (props: {
  platformType: number;
  categoryPlatformType: number;
  setTabCount: (count: number) => void;
  tableRef: RefObject<BizTableRef<any>>;
}) => {
  const { platformType, categoryPlatformType, tableRef, setTabCount } = props;
  const { columns, searchColumns } = useColumns(tableRef);
  const [form] = Form.useForm<CommonRecord>();
  const { openTab } = useOpenTab();

  const reload = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const leftToolBar = useMemo(() => {
    return (
      <Space>
        <Button
          authId={authIdsMap.incomeStatementAssociation.batchRemove}
          onClick={() => {
            const selectedRows =
              tableRef.current?.getSelectedRows().selectedRows;

            if (!selectedRows?.length) {
              msgInfo(defaultEmptySelectMessage);
              return;
            }

            Modal.confirm({
              title: '批量移除绑定关系',
              content: `确认是否要批量移除绑定关系?`,
              onOk: async () => {
                const bindIdList = selectedRows
                  .filter((row) => !isNil(row.bindId))
                  .map((row) => row.bindId);
                if (!bindIdList?.length) {
                  msgInfo('选中的记录中没有可移除的绑定关系');
                  return;
                }

                const res = await net.fetch(
                  stockPlatformCategoryRelationBatchUnBind({
                    bindIdList,
                  }),
                );
                if (res.success) {
                  msgSuccess('移除成功');
                  reload();
                }
              },
            });
          }}
        >
          批量移除绑定关系
        </Button>
        <Button onClick={() => openTab(routerMap.financeFee.route)}>
          手工设置费用项
        </Button>
        <IncomeStatementExampleModal
          trigger={(onClick) => (
            <Button onClick={onClick}>自动生成费用项</Button>
          )}
          reload={reload}
        />
        {/* 功能说明弹窗 */}
        <FunctionDescription />
      </Space>
    );
  }, [openTab, reload, tableRef]);

  return (
    <BizTable
      search={{
        form,
        onReset: () => {
          form.submit();
        },
        searchColumns,
      }}
      requestConfig={{
        api: stockPlatformCategoryRelationList,
        transformTableData: (data) => {
          return {
            list: data,
          };
        },
        extraParams: {
          platformType,
          categoryPlatformType,
        },
        beforeData: {
          beforeListData: (data) => {
            setTabCount(data.length);

            return data;
          },
          beforeSearchData: ({ categoryName, ...remainParams }) => {
            const modifiedParams = {
              ...remainParams,
              ...(categoryName ? { categoryName } : {}),
            };
            return modifiedParams;
          },
        },
      }}
      table={{
        id: 'incomeStatementAssociation',
        columns,
        tableRef,
        rowKey: 'platformCategoryId',
        rowSelection: {
          type: 'checkbox',
        },
        resizableHeader: false,
        pagination: false,
      }}
      toolbar={{
        left: leftToolBar,
      }}
    />
  );
};

export const BillContent = (props: {
  platformType: number;
  categoryPlatformType: number;
}) => {
  const { openTab } = useOpenTab();
  const [tabCount, setTabCount] = useState(0);

  const tableRef = useRef<BizTableRef<any>>(null);

  const reload = useCallback(() => {
    tableRef.current?.reload();
  }, []);

  return (
    <Flex className="h-full w-full px-[10px]" vertical>
      <Alert
        type="info"
        message={
          <>
            <Flex gap={36}>
              <Typography.Text>
                账单项目绑定利润表费用项目后，系统每晚12点会根据绑定关系自动生成费用单用于更新利润表费用项目的金额，后续可到
                <Typography.Link
                  onClick={() => openTab(routerMap.profitList.route)}
                >
                  报表-利润表
                </Typography.Link>
                查看费用项目的统计情况
              </Typography.Text>
              <Typography.Link
                onClick={() => openTab(routerMap.financeFee.route)}
              >
                手工设置利润表费用项目
              </Typography.Link>
              <IncomeStatementExampleModal
                trigger={(onClick) => (
                  <Typography.Link onClick={onClick}>
                    按账单项目自动生成利润表费用项目
                  </Typography.Link>
                )}
                reload={reload}
              />
            </Flex>
          </>
        }
      />
      <Tabs
        className="tabs-full-height"
        items={[
          {
            key: `1`,
            label: `账单费用（${tabCount}）`,
            children: (
              <MainContent
                tableRef={tableRef}
                setTabCount={setTabCount}
                {...props}
              />
            ),
          },
        ]}
        activeKey="1"
      />
    </Flex>
  );
};
