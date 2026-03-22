import {
  Button,
  Condition,
  DeleteOutlined,
  Empty,
  FileTextOutlined,
  Flex,
  Modal,
  msgSuccess,
  Tooltip,
  Typography,
  type ButtonProps,
  type StrOption,
} from '@slt/base-ui';
import { AddOrEditProjectModal } from '../addOrEditProjectModal/AddOrEditProjectModal';
import { useCallback, useMemo, type ReactNode } from 'react';
import { useMutation } from '@slt/net-query';
import { stockPlatformBillCategoryDelete } from '@slt/services';
import type { PlatformBillTypeParamsType } from '../types';
import { OperationLogModal } from '@slt/biz-ui';
import { routerMap } from '@/router/routerMap';
import { SystemLogType } from '@slt/utils';

const BillProjectItem = ({
  item,
  selectedId,
  extraNode,
  onSelected,
}: {
  item: StrOption;
  selectedId?: string;
  extraNode?: ReactNode;
  onSelected: () => void;
}) => {
  return (
    <Flex
      align="center"
      className={`group h-[28px] cursor-pointer rounded-xs px-sm hover:bg-fill-tertiary ${selectedId === item.value ? 'bg-primary-bg hover:bg-primary-bg' : ''}`}
      onClick={() => onSelected()}
    >
      <Typography.Text className="flex-1 truncate" title={item.label}>
        {item.label}
      </Typography.Text>
      {extraNode}
    </Flex>
  );
};

export const ProjectListFormItem = ({
  hasEditAuth,
  customProList,
  systemProList,
  selectedPlatformParams,
  value,
  onChange,
  onAddNewProject,
  onEditProject,
  onDeleteProject,
}: {
  hasEditAuth: boolean;
  customProList: StrOption[];
  systemProList: StrOption[];
  selectedPlatformParams?: PlatformBillTypeParamsType;
  value?: StrOption;
  onChange?: (value?: StrOption) => void;
  onAddNewProject?: (item: StrOption) => void;
  onEditProject?: () => void;
  onDeleteProject?: (item: StrOption) => void;
}) => {
  const { mutate: deleteProjectAsync } = useMutation(
    stockPlatformBillCategoryDelete,
  );

  const operateIconProps = useMemo(
    () =>
      ({
        disabled: !hasEditAuth,
        size: 'small',
        type: 'text',
        style: { width: 28, height: 28 },
        className: hasEditAuth ? 'hover:!text-primary' : '',
      }) as ButtonProps,
    [hasEditAuth],
  );

  const handleDelete = useCallback(
    (item: StrOption) => {
      Modal.confirm({
        title: '温馨提示',
        content: (
          <Flex vertical>
            <Typography.Text>确定删除该项目吗？</Typography.Text>
            <Typography.Text type="secondary">
              删除后，数据无法恢复
            </Typography.Text>
          </Flex>
        ),
        onOk: () => {
          return new Promise((resolve, reject) => {
            void deleteProjectAsync({ id: item.value }).then((res) => {
              if (res.success) {
                msgSuccess('删除成功');
                onDeleteProject?.(item);
                resolve(true);
              } else {
                reject(new Error(res?.message));
              }
            });
          });
        },
      });
    },
    [deleteProjectAsync, onDeleteProject],
  );

  return (
    <>
      <div>
        <Flex justify="space-between">
          <Typography.Text type="secondary">自定义项目</Typography.Text>
          <AddOrEditProjectModal
            type="add"
            hasEditAuth={hasEditAuth}
            selectedPlatformParams={selectedPlatformParams}
            onAdd={onAddNewProject}
          />
        </Flex>
        <Condition visible={!customProList.length}>
          <Empty />
        </Condition>
        <Condition visible={!!customProList.length}>
          <Flex vertical gap={8} className="mt-xs">
            {customProList.map((r) => (
              <BillProjectItem
                key={r.value}
                item={r}
                selectedId={value?.value}
                onSelected={() => onChange?.(r)}
                extraNode={
                  <Flex
                    gap={2}
                    className="hidden h-full group-hover:flex"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <AddOrEditProjectModal
                      type="edit"
                      hasEditAuth={hasEditAuth}
                      originItem={r}
                      selectedPlatformParams={selectedPlatformParams}
                      onEdit={() => onEditProject?.()}
                    />
                    <Tooltip title="删除">
                      <Button
                        {...operateIconProps}
                        icon={<DeleteOutlined />}
                        onClick={() => handleDelete(r)}
                      />
                    </Tooltip>
                    <OperationLogModal
                      id={r?.value + ''}
                      operateModule={routerMap.billsProcessingRules.name}
                      searchSource={SystemLogType.ERP}
                      tableId="1762494444303"
                      trigger={(showModal: () => void) => (
                        <Tooltip title="日志">
                          <Button
                            {...operateIconProps}
                            icon={<FileTextOutlined />}
                            onClick={showModal}
                          />
                        </Tooltip>
                      )}
                    />
                  </Flex>
                }
              />
            ))}
          </Flex>
        </Condition>
      </div>
      <Condition visible={!!systemProList.length}>
        <div className="mt-ms">
          <Typography.Text type="secondary">系统默认账单项目</Typography.Text>
          <Flex vertical gap={8} className="mt-xs">
            {systemProList.map((r) => (
              <BillProjectItem
                key={r.value}
                item={r}
                selectedId={value?.value}
                onSelected={() => onChange?.(r)}
                extraNode={
                  <Flex
                    gap={2}
                    className="hidden h-full group-hover:flex"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <OperationLogModal
                      id={r?.value + ''}
                      operateModule={routerMap.billsProcessingRules.name}
                      searchSource={SystemLogType.ERP}
                      tableId="1762494444303"
                      trigger={(showModal: () => void) => (
                        <Tooltip title="日志">
                          <Button
                            {...operateIconProps}
                            icon={<FileTextOutlined />}
                            onClick={showModal}
                          />
                        </Tooltip>
                      )}
                    />
                  </Flex>
                }
              />
            ))}
          </Flex>
        </div>
      </Condition>
    </>
  );
};
