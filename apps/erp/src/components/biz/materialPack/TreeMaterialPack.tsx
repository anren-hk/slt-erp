import { Empty, VerticalSplitPane } from '@slt/base-ui';
import SiderContent from './siderContent';
import type { MaterialListComProps, TreeMaterialPackProps } from './types';

import { MaterialListCom } from './materialListCom';

import styles from './index.module.less';

import {
  MaterialTreeProvider,
  useMaterialTreeProvider,
} from './materialTreeProvider';

export const TreeMaterialPack = (props: TreeMaterialPackProps) => {
  return (
    <MaterialTreeProvider>
      <MainComponent {...props} />
    </MaterialTreeProvider>
  );
};

const MainComponent = (props: TreeMaterialPackProps) => {
  const { selectedKeys } = useMaterialTreeProvider();

  const {
    customEmptyContent = (
      <>
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </>
    ),
    allowedFileTypes = [],
    selectionMode = 'both',
    checkboxMode = 'multiple',
    onSelectCheckboxChange,
    showButtons,
    isCrossLayerSelectCheckBox = true,
    visibleTooltipButtons = ['rename', 'extract', 'download', 'delete'],
    isFirstShowFolderList = false,
    displayBackData = [],
  } = props;
  return (
    <>
      <VerticalSplitPane
        config={{
          minSize: 220,
        }}
        leftContext={<SiderContent />}
        rightContext={
          <div
            className={`ml-[8px] h-full w-full bg-white px-[12px] pt-[12px] ${styles.mainContentContainer}`}
          >
            <MaterialListCom
              displayBackData={displayBackData}
              isFirstShowFolderList={isFirstShowFolderList}
              customEmptyContent={customEmptyContent}
              visibleTooltipButtons={visibleTooltipButtons}
              checkboxMode={checkboxMode}
              selectionMode={selectionMode}
              allowedFileTypes={allowedFileTypes}
              showButtons={showButtons}
              isHasTree
              rootBreadcrumbTitle="全部文件"
              sortDefaultConfig={{ type: 'time', order: 'desc' }}
              dirResCode={selectedKeys}
              isCrossLayerSelectCheckBox={isCrossLayerSelectCheckBox}
              onSelectCheckboxChange={(selectedKeys) => {
                onSelectCheckboxChange(selectedKeys);
              }}
            />
          </div>
        }
      />
    </>
  );
};
