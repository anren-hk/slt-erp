import { Flex, Modal, msgWarn, Tabs, type TabsProps } from '@slt/base-ui';
import { createStyles } from 'antd-style';
// eslint-disable-next-line import/no-cycle
import { SystemRecommend } from './SystemRecommend';
import { MaterialListCom } from '../materialPack/materialListCom';
import { useEffect, useRef, useState } from 'react';
import SiderContent from '../materialPack/siderContent';
import {
  MaterialTreeProvider,
  useMaterialTreeProvider,
} from '../materialPack/materialTreeProvider';
import clsx from 'clsx';

interface Props {
  code?: string;
  trigger?: React.ReactNode;
  onOk?: (id: string) => void;
}

/**
 * 关联素材包
 *
 */
const MainComponent = (props: Props) => {
  const { trigger, code, onOk } = props;

  const [activeTab, setActiveTab] = useState<'all' | 'systemMatch'>('all');

  const { styles } = useStyles();

  const selectedIdRef = useRef('');

  const { selectedKeys } = useMaterialTreeProvider();

  const handleSelectChange = (data: any[]) => {
    selectedIdRef.current = data[0]?.id || '';
  };

  const items: TabsProps['items'] = [
    {
      key: 'all',
      label: '从所有素材中选',
    },
    {
      key: 'systemMatch',
      label: '从系统匹配的素材包选',
    },
  ];

  const handleOk = (cb: () => void) => {
    if (!selectedIdRef.current) {
      msgWarn('请选择素材包');
      return;
    }

    onOk?.(selectedIdRef.current);
    cb?.();
  };

  return (
    <Modal
      className={styles.relatedPackageModal}
      type="edit"
      size="xxl"
      title="关联素材包"
      trigger={trigger}
      onBeforeTrigger={() => {
        if (code) {
          setActiveTab('systemMatch');
        }

        return true;
      }}
      onOk={handleOk}
    >
      <Tabs
        activeKey={activeTab}
        items={items}
        onChange={(key) => setActiveTab(key as 'all' | 'systemMatch')}
      />
      <Flex flex={1} className="h-0">
        <Flex
          gap={8}
          className={clsx('w-full', activeTab === 'all' ? '' : 'hidden')}
        >
          <Flex className="w-[212px] border border-solid border-split">
            <SiderContent />
          </Flex>
          <Flex vertical flex={1}>
            <MaterialListCom
              dirResCode={selectedKeys}
              rootBreadcrumbTitle="全部文件"
              isHasTree
              selectionMode="folders"
              checkboxMode="single"
              showButtons={['upload', 'addFolder', 'search']}
              visibleTooltipButtons={['rename']}
              onSelectCheckboxChange={handleSelectChange}
            />
          </Flex>
        </Flex>
        <Flex
          vertical
          className={clsx(
            'w-full',
            activeTab === 'systemMatch' ? '' : 'hidden',
          )}
        >
          <SystemRecommend
            code={code}
            onChangeTabToAll={() => setActiveTab('all')}
            onSelectCheckboxChange={handleSelectChange}
          />
        </Flex>
      </Flex>
    </Modal>
  );
};

export const RelatedPackageModal = (props: Props) => {
  return (
    <MaterialTreeProvider>
      <MainComponent {...props} />
    </MaterialTreeProvider>
  );
};

const useStyles = createStyles(({ css }) => ({
  relatedPackageModal: css`
    .ant-modal-body {
      padding-top: 0;
      overflow: hidden !important;
    }
  `,
}));
