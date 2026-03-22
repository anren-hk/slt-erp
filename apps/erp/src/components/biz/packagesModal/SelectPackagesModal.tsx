import {
  Flex,
  Modal,
  msgWarn,
  Tabs,
  Typography,
  type AuthId,
  type TabsProps,
} from '@slt/base-ui';
import { createStyles } from 'antd-style';
// eslint-disable-next-line import/no-cycle
import { MaterialListCom } from '../materialPack/materialListCom';
import type { ParsingImage, RelatedResource } from './type';
import { useEffect, useRef, useState } from 'react';
import SiderContent from '../materialPack/siderContent';
import type { ResourceAssociateEnum } from '@slt/utils';
import { SingleGoodsRelationModal } from './SingleGoodsRelationModal';
import { RelatedPackage } from './RelatedPackage';
import {
  MaterialTreeProvider,
  useMaterialTreeProvider,
} from '../materialPack/materialTreeProvider';
import clsx from 'clsx';

interface Props {
  /**
   * 类型
   * - tabs: 标签页(所有素材中选|从已关联素材包中选)
   * - all: 所有素材中选
   */
  type: 'tabs' | 'all';
  trigger?: React.ReactNode;
  /**
   * 勾选模式
   * @default multiple
   */
  checkboxMode?: 'single' | 'multiple';
  /**
   * 关联素材包权限
   */
  createRelatedAuthId?: AuthId;
  /**
   * 资源类型
   */
  resourceType?: ResourceAssociateEnum;
  basicInfo?: {
    id: string;
    code: string;
    name: string;
  };
  /**
   * 已关联素材包
   */
  relatedPackage?: {
    id: string;
    name: string;
  };
  /**
   * 允许的文件类型
   */
  allowedFileTypes?: string[];
  onRelatedPackage?: (data: RelatedResource[]) => Promise<boolean>;
  /**
   * 选择后回调
   */
  onSelectSuccess: (selectedData: ParsingImage[]) => void;
}

/**
 * 选择素材
 */
const MainComponent = (props: Props) => {
  const {
    trigger,
    type = 'tabs',
    createRelatedAuthId,
    relatedPackage,
    allowedFileTypes,
    resourceType,
    basicInfo,
    checkboxMode = 'multiple',
    onRelatedPackage,
    onSelectSuccess,
  } = props;

  const { styles } = useStyles();

  const selectedDataRef = useRef<ParsingImage[]>([]);

  const { selectedKeys } = useMaterialTreeProvider();
  const [activeTab, setActiveTab] = useState<'all' | 'related'>('all');

  const handleSelectChange = (selectedData: any[]) => {
    selectedDataRef.current = selectedData.map((item) => ({
      id: item.id,
      url: item.url,
    }));
  };

  const items: TabsProps['items'] = [
    {
      key: 'all',
      label: '从所有素材中选',
    },
    {
      key: 'related',
      label: '从已关联素材包中选',
    },
  ];

  const renderContent = () => {
    if (type === 'all') {
      return (
        <Flex gap={8}>
          <Flex className="w-[212px] border border-solid border-split">
            <SiderContent />
          </Flex>
          <Flex vertical flex={1}>
            <MaterialListCom
              dirResCode={selectedKeys}
              rootBreadcrumbTitle="全部文件"
              isHasTree
              selectionMode="files"
              checkboxMode={checkboxMode}
              showButtons={['upload', 'addFolder', 'del', 'search']}
              visibleTooltipButtons={['rename', 'delete']}
              allowedFileTypes={allowedFileTypes as any}
              onSelectCheckboxChange={handleSelectChange}
            />
          </Flex>
        </Flex>
      );
    } else if (type === 'tabs') {
      return (
        <>
          <Tabs
            items={items}
            activeKey={activeTab}
            onChange={(key) => setActiveTab(key as 'all' | 'related')}
            tabBarExtraContent={{
              right:
                basicInfo &&
                resourceType &&
                relatedPackage?.id &&
                onRelatedPackage ? (
                  <Typography.Text authId={createRelatedAuthId}>
                    当前已关联素材包：【{relatedPackage?.name}】
                    <SingleGoodsRelationModal
                      basicInfo={basicInfo}
                      type={resourceType}
                      trigger={
                        <Typography.Link authId={createRelatedAuthId}>
                          点击更换
                        </Typography.Link>
                      }
                      onOk={onRelatedPackage}
                    />
                  </Typography.Text>
                ) : null,
            }}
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
                  selectionMode="files"
                  checkboxMode={checkboxMode}
                  showButtons={['upload', 'addFolder', 'del', 'search']}
                  visibleTooltipButtons={['rename', 'delete']}
                  allowedFileTypes={allowedFileTypes as any}
                  onSelectCheckboxChange={handleSelectChange}
                />
              </Flex>
            </Flex>
            <Flex
              vertical
              className={clsx(
                'w-full',
                activeTab === 'related' ? '' : 'hidden',
              )}
            >
              <RelatedPackage
                createRelatedAuthId={createRelatedAuthId}
                allowedFileTypes={allowedFileTypes}
                checkboxMode={checkboxMode}
                relatedPackage={relatedPackage}
                resourceType={resourceType}
                basicInfo={basicInfo}
                onRelatedPackage={onRelatedPackage}
                onSelectChange={handleSelectChange}
              />
            </Flex>
          </Flex>
        </>
      );
    }
  };

  return (
    <Modal
      className={type === 'tabs' ? styles.relatedPackageModal : ''}
      type="edit"
      size="xxl"
      title="选择素材"
      trigger={trigger}
      onBeforeTrigger={() => {
        if (relatedPackage?.id) {
          setActiveTab('related');
        }

        return true;
      }}
      onOk={(cb) => {
        if (!selectedDataRef.current.length) {
          msgWarn('请选择素材');
          return;
        }

        onSelectSuccess(selectedDataRef.current);
        cb();
      }}
    >
      {renderContent()}
    </Modal>
  );
};

export const SelectPackagesModal = (props: Props) => {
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
