import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Flex,
  Modal,
  AntdTree,
  Typography,
  msgSuccess,
  ColumnWidth,
} from '@slt/base-ui';
import { net } from '@slt/net';
import {
  stockPlatformCategoryRelationAutoBind,
  type CategoryRelationAutoBindDTO,
} from '@slt/services';
import { Fragment, useCallback, useRef, useState } from 'react';
import RelationFailGoodsModal, {
  type RelationFailGoodsModalRef,
} from './RelationFailGoodsModal';
import { useSetState } from 'ahooks';
import { createStyles } from 'antd-style';

const treeDataExample = [
  {
    title: '6001：平台账单费用',
    key: '6001',
    children: [
      {
        title: '600101：账单费用(淘系)',
        key: '600101',
      },
      {
        title: '600102：账单费用(京东)',
        key: '600102',
      },
      {
        title: '600103：账单费用(拼多多)',
        key: '600103',
      },
      {
        title: '600104：账单费用(抖音)',
        key: '600104',
      },
      {
        title: '600105：账单费用（快手）',
        key: '600105',
      },
      {
        title: '600109：账单费用（微信小店）',
        key: '600109',
        children: [
          {
            title: '60010901：技术服务费',
            key: '60010901',
          },
          {
            title: '60010904：带货佣金垫单',
            key: '60010904',
          },
          {
            title: '60010905：回补极速退款垫资',
            key: '60010905',
          },
        ],
      },
    ],
  },
];

const IncomeStatementExampleModal = (props: {
  trigger: (showModal: () => void) => React.ReactNode;
  reload: () => void;
}) => {
  const { trigger, reload } = props;
  const { styles } = useStyles();
  const relationFailGoodsModalRef = useRef<RelationFailGoodsModalRef>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [failInfo, setFailInfo] = useSetState<CategoryRelationAutoBindDTO>({
    failProjects: [],
    successCount: 0,
    failCount: 0,
  });
  const showModal = useCallback(() => {
    setModalOpen(true);
  }, []);
  const { openTab } = useOpenTab();

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const toProfitList = useCallback(() => {
    openTab(routerMap.profitList.route);
  }, [openTab]);

  const handleOk = useCallback(async () => {
    const { data, success } = await net.fetch(
      stockPlatformCategoryRelationAutoBind(),
    );
    if (success && data) {
      const { successCount, failCount, failProjects } = data;
      if (failProjects?.length) {
        setFailInfo({
          failProjects,
          successCount,
          failCount,
        });
        relationFailGoodsModalRef.current?.showModal();
      } else {
        msgSuccess(
          <Flex align="center" gap={16}>
            <Typography.Text>利润表项目生成成功</Typography.Text>
            <Typography.Link onClick={toProfitList}>去查看</Typography.Link>
          </Flex>,
        );
        reload();
      }
    }

    closeModal();
  }, [closeModal, reload, setFailInfo, toProfitList]);

  return (
    <Fragment>
      {trigger(showModal)}
      <Modal
        type="view"
        title="按账单项目自动生成利润表费用项目"
        open={modalOpen}
        size="m"
        destroyOnClose
        onOk={handleOk}
        onCancel={closeModal}
      >
        <Typography.Text>
          确认需要将所有【非收入/充值/提现相关的】【未绑定的】账单项目自动生成利润表费用项目吗？
        </Typography.Text>
        <Typography.Text className="mb-[8px]">
          生成后，系统会按照生成关系将账单项目和利润表费用项目自动关联
        </Typography.Text>

        <Typography.Text className="mb-[8px] text-[#FAAD14]">
          在利润表的生成结构示例如下:
        </Typography.Text>

        <AntdTree
          rootClassName={`${styles.incomeStatementExampleModal_treeWrap}`}
          className="bg-[#F5F5F5]"
          treeData={treeDataExample}
          defaultExpandAll
          selectable={false}
        />
      </Modal>
      <RelationFailGoodsModal
        failInfo={failInfo}
        ref={relationFailGoodsModalRef}
        columns={[
          {
            title: '序号',
            key: 'index',
            render: (_value: any, _record: any, index: number) => index + 1,
            width: ColumnWidth.RowIndex,
          },
          {
            title: '账单项目名称',
            key: 'projectName',
            dataIndex: 'projectName',
          },
          {
            title: '所属平台',
            key: 'platformName',
            dataIndex: 'platformName',
            width: ColumnWidth.Common,
          },
          {
            title: '失败原因',
            key: 'failReason',
            dataIndex: 'failReason',
          },
        ]}
      />
    </Fragment>
  );
};

export default IncomeStatementExampleModal;

const useStyles = createStyles(({ css }) => ({
  incomeStatementExampleModal_treeWrap: css`
    color: #8c8c8c;
  `,
}));
