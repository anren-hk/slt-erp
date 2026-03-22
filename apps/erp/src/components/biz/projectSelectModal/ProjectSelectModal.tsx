import {
  AntdTree,
  Button,
  Flex,
  Form,
  FullSpin,
  Modal,
  Tabs,
  type TreeDataNode,
  type TreeProps,
} from '@slt/base-ui';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
  type ForwardedRef,
} from 'react';
import type {
  ProjectSelectModalProps,
  ProjectSelectModalRef,
  TabItemsType,
} from './ProjectSelectModal.type';
import { useMutation, useQuery } from '@slt/net-query';
import {
  financeRecordCategoryTreeService,
  type FinanceCategoryRespVO,
  type FinanceRecordCategoryTreeParams,
  type FinanceRecordCategoryTreeResponse,
} from '@slt/services';
import type { CommonRecord } from '@slt/base-utils';
import { createStyles } from 'antd-style';
import { QueryForm, type QueryFormListItem } from '@slt/biz-ui';
import { AddFinanceProjectModal } from '../addFinanceProjectModal/AddFinanceProjectModal';
import {
  FinanceProjectType,
  projectSelectTabsTypeMap,
} from '../addFinanceProjectModal/types';

const projectSearchColumns: QueryFormListItem[] = [
  {
    type: 'input',
    formItemProps: { name: 'treeSearchKey' },
    fieldProps: { placeholder: '请输入项目名称/项目编码' },
    colProps: {
      flex: '220px',
    },
  },
];

const defaultTabItems: TabItemsType = [
  {
    label: '收入',
    key: '1',
  },
  {
    label: '支出',
    key: '2',
  },
];

/**
 * @description 项目选择弹窗
 * @author 安仁
 * @date 2025-3-29
 */
const ProjectSelectModalComponent = (
  props: ProjectSelectModalProps,
  ref?: ForwardedRef<ProjectSelectModalRef>,
) => {
  const {
    trigger,
    onCancel,
    onOk,
    tabItemTypes,
    isOnlySelectCostItem = false,
    wrapperClassName = '',
  } = props;
  const [form] = Form.useForm<FinanceRecordCategoryTreeParams>();
  const [searchKey, setSearchKey] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectData, setSelectData] = useState<
    FinanceRecordCategoryTreeResponse[]
  >([]);
  const [tabKey, setTabKey] = useState('1');
  const { styles, cx } = useStyles();
  const [data, setData] = useState<FinanceCategoryRespVO[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const { mutate: mutateFinanceRecordCategoryTree } = useMutation(
    financeRecordCategoryTreeService,
  );

  const tabItems = useMemo(() => {
    if (tabItemTypes) {
      setTabKey(tabItemTypes[0]);
      return Array.from(new Set(tabItemTypes)).map((key) => ({
        label: projectSelectTabsTypeMap[key],
        key,
      }));
    }
    return defaultTabItems;
  }, [tabItemTypes]);

  const getCategoryTree = useCallback(() => {
    setIsLoading(true);
    mutateFinanceRecordCategoryTree({
      treeType: Number(tabKey),
      treeSearchKey: searchKey,
    }).then((res) => {
      if (res.success && res.data) {
        setData(res.data);
        setIsLoading(false);
      }
    });
  }, [mutateFinanceRecordCategoryTree, tabKey, searchKey]);

  useEffect(() => {
    if (!modalOpen) {
      return;
    }

    getCategoryTree();
  }, [getCategoryTree, modalOpen]);

  const getTreeData = useCallback(
    (data: FinanceRecordCategoryTreeResponse[]) => {
      return data.map((item) => {
        const newItem: CommonRecord = {
          key: item.id,
          title: `${item?.code || ''} ${item.name}`.trim(),
          ...item,
        };

        if (isOnlySelectCostItem && !item.projectId) {
          newItem.disabled = true;
        }

        if (item?.children && item?.children.length > 0) {
          newItem.children = getTreeData(item.children);
        }
        return newItem as TreeDataNode;
      });
    },
    [isOnlySelectCostItem],
  );

  const treeData = useMemo(() => {
    return getTreeData(data);
  }, [data, getTreeData]);

  const showModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    onCancel?.();
  }, [onCancel]);

  const onSelect: TreeProps['onSelect'] = (selectedKeys, info) => {
    setSelectData(
      info.selectedNodes as unknown as FinanceRecordCategoryTreeResponse[],
    );
  };

  const onModalOk = () => {
    onOk?.(selectData);
    closeModal();
  };

  const handleGetProjectTree = async () => {
    const values = form.getFieldsValue();
    setSearchKey(values.treeSearchKey || '');
  };

  const handleReSet = () => {
    form.resetFields();
    handleGetProjectTree();
  };

  useImperativeHandle(ref, () => ({ showModal }));

  return (
    <>
      {trigger?.(showModal, selectData, !modalOpen)}
      <Modal
        className={cx(styles.addProjectModal, wrapperClassName)}
        title="项目选择"
        open={modalOpen}
        type="edit"
        size="l"
        destroyOnClose
        onCancel={closeModal}
        onOk={onModalOk}
      >
        <Flex vertical className="overflow-hidden">
          <Tabs
            className=""
            activeKey={tabKey}
            onChange={(key) => setTabKey(key)}
            items={tabItems}
          />
          <Flex className="mb-xs w-full" justify="space-between">
            <Form
              form={form}
              enableUnsavedWarning={false}
              className="mb-xxs w-full"
            >
              <QueryForm
                className="flex-1"
                isTableFullScreen
                proportion={3}
                list={projectSearchColumns}
                showExpandAction
                onQuery={handleGetProjectTree}
                onReset={handleReSet}
              />
            </Form>
            <Flex className="ml-xs w-[84px]">
              <AddFinanceProjectModal
                title={tabKey === '1' ? '新增收入项目' : '新增费用项目'}
                reload={getCategoryTree}
                projectType={
                  tabKey === '1'
                    ? FinanceProjectType.收入项目
                    : FinanceProjectType.费用项目
                }
                trigger={(onClick) => (
                  <Button
                    className="mt-xs w-[76px]"
                    authId={tabKey === '1' ? '95' : '102'}
                    onClick={onClick}
                  >
                    新增
                  </Button>
                )}
              />
            </Flex>
          </Flex>
          {!isLoading ? (
            <AntdTree
              className="flex-1 overflow-scroll"
              defaultExpandAll
              onSelect={onSelect}
              treeData={treeData}
            />
          ) : (
            <FullSpin spinning={isLoading} />
          )}
        </Flex>
      </Modal>
    </>
  );
};

export const ProjectSelectModal = forwardRef(ProjectSelectModalComponent) as <
  DataType extends CommonRecord,
  ParamsType extends CommonRecord = CommonRecord,
>(
  props: ProjectSelectModalProps & {
    ref?: ForwardedRef<ProjectSelectModalRef>;
  },
) => ReturnType<typeof ProjectSelectModalComponent>;

const useStyles = createStyles(({ token, css }) => ({
  addProjectModal: css`
    .ant-modal-content {
      .ant-modal-body {
        padding-top: 0;
      }
    }
  `,
}));
