import React, { useEffect, useMemo, useState } from 'react';
import {
  Form,
  Typography,
  type TableColumnType,
  Modal,
  type RowSelectionType,
  Flex,
  ColumnWidth,
} from '@slt/base-ui';
import type { ISelectDataStepProps } from './interface';
import { BizTable } from '@slt/biz-ui';
import { MigrationType, type IMigrationModule } from '../../types';
import { useOpenTab } from '@/hooks/useOpenTab';
import { moduleData } from '../../types';

const { Text, Link } = Typography;
// 依赖关系配置：key为被依赖的模块，value为依赖它的模块数组
const DEPENDENCY_MAP = {
  // 商品库依赖资料包迁移
  [MigrationType.商品库]: [MigrationType.资料包迁移],
  // 分销商城管理依赖员工管理
  [MigrationType.分销商城管理]: [MigrationType.员工管理],
  // 客户价格管理依赖商品库和我的分销商
  [MigrationType.客户价格管理]: [
    MigrationType.商品库,
    MigrationType.我的分销商,
  ],
  // 限价管理依赖商品库和我的分销商
  [MigrationType.限价管理]: [MigrationType.商品库, MigrationType.我的分销商],
  // 可以继续添加其他依赖关系
};

const SelectDataStep: React.FC<ISelectDataStepProps> = ({
  moduleMap,
  form,
  onFinish,
}) => {
  const { openTab } = useOpenTab();
  const [selectedKeys, setSelectedKeys] = useState<number[]>(() =>
    moduleData.map((item) => item.key),
  );
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalContent, setModalContent] = useState<string | string[]>([]);

  const handleShowRule = (ruleContent: string[] | string) => {
    setModalContent(ruleContent);
    setIsModalVisible(true);
  };

  const handleCancelModal = () => {
    setIsModalVisible(false);
    setModalContent([]);
  };

  const columns: TableColumnType<IMigrationModule>[] = useMemo(() => {
    return [
      {
        title: '书链通老产品需要搬移的模块',
        dataIndex: 'oldModule',
        key: 'oldModule',
        width: ColumnWidth.Action,
      },
      {
        title: '搬移到当前系统对应的模块',
        dataIndex: 'newModule',
        key: 'newModule',
        width: 250,
      },
      {
        title: '操作',
        key: 'action',
        width: ColumnWidth.Action,
        render: (_, record) => (
          <Flex gap={8}>
            <Link
              className="mr-2"
              onClick={() => {
                openTab(record.viewUrl?.route);
              }}
              target="_blank"
            >
              去查看
            </Link>
            <Link onClick={() => handleShowRule(record.migrationRule)}>
              搬移规则
            </Link>
          </Flex>
        ),
      },
    ];
  }, [openTab]);
  const rowSelection = useMemo(() => {
    return {
      type: 'checkbox' as RowSelectionType,
      selectedRowKeys: selectedKeys,
      onSelectAll: (selected: boolean) => {
        if (selected) {
          setSelectedKeys(moduleData.map((item) => item.key));
        } else {
          requestIdleCallback(() => {
            setSelectedKeys([]);
          });
        }
      },
      onChange: (newSelectedRowKeys: React.Key[]) => {
        const updatedKeys = [...newSelectedRowKeys];

        // 处理新增的依赖关系 - 支持级联依赖
        const processedKeys = new Set(updatedKeys) as Set<MigrationType>;

        // 递归处理依赖关系将需要依赖的项进行选中
        const addDependencies = (
          keyToCheck: keyof typeof DEPENDENCY_MAP,
        ): void => {
          const dependencies = DEPENDENCY_MAP[keyToCheck];
          if (dependencies) {
            dependencies.forEach((depKey) => {
              if (!processedKeys.has(depKey)) {
                processedKeys.add(depKey);
                // 递归检查新添加的依赖项是否还有其他依赖
                addDependencies(depKey as keyof typeof DEPENDENCY_MAP);
              }
            });
          }
        };

        // 对所有选中的模块进行依赖检查
        updatedKeys.forEach((key) => {
          addDependencies(key as keyof typeof DEPENDENCY_MAP);
        });

        const finalKeys = Array.from(processedKeys);
        setSelectedKeys(finalKeys);
        form.setFieldsValue({ modules: finalKeys });
      },
      getCheckboxProps: (record: IMigrationModule) => {
        // 检查是否是其他模块的依赖项
        const isDependency = Object.values(DEPENDENCY_MAP).some((deps) =>
          deps.includes(record.key),
        );
        const hasDependentSelected =
          isDependency &&
          Object.entries(DEPENDENCY_MAP).some(
            ([moduleKey, deps]) =>
              deps.includes(record.key) &&
              selectedKeys.includes(Number(moduleKey)),
          );

        return {
          disabled: hasDependentSelected,
        };
      },
    };
  }, [selectedKeys, form]);

  useEffect(() => {
    form.setFieldsValue({ modules: selectedKeys });
  }, [selectedKeys, form]);

  return (
    <Flex className="h-full w-full flex-1 bg-white pl-xs pr-xs">
      <Form
        form={form}
        onFinish={onFinish}
        layout="vertical"
        initialValues={{
          modules: moduleData.map((item) => item.key),
        }}
        enableUnsavedWarning={false}
      >
        <Form.Item
          label={
            <Typography.Text className="text-lg font-strong">
              1. 选择需要搬移的数据模块
            </Typography.Text>
          }
          name="modules"
        >
          <BizTable<IMigrationModule, any>
            search={false}
            requestConfig={false}
            showRowIndex
            table={{
              id: 'select-data-table',
              columns: columns,
              dataSource: moduleData,
              rowKey: 'key',
              pagination: false,
              rowSelection: rowSelection,
              scroll: { y: 800 },
            }}
          />
        </Form.Item>

        <Modal
          title="搬移规则"
          type="view"
          open={isModalVisible}
          onCancel={handleCancelModal}
          footer={false}
          width={600}
        >
          <Typography.Paragraph style={{ whiteSpace: 'pre-wrap' }}>
            {typeof modalContent === 'string' ? (
              <Text>{modalContent}</Text>
            ) : (
              <Typography.Paragraph>
                {modalContent.map((el: string, index: number) => {
                  return (
                    <Typography.Paragraph key={`${index}modal`}>
                      {index + 1}、{el}
                    </Typography.Paragraph>
                  );
                })}
              </Typography.Paragraph>
            )}
          </Typography.Paragraph>
        </Modal>
      </Form>
    </Flex>
  );
};

export default React.memo(SelectDataStep);
