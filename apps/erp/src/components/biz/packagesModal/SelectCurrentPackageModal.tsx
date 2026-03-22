import { useRef } from 'react';
import type { ParsingImage } from './type';
// eslint-disable-next-line import/no-cycle
import { MaterialListCom } from '../materialPack/materialListCom';
import { Modal, msgWarn, Typography } from '@slt/base-ui';

interface Props {
  relatedPackage: {
    id: string;
    name: string;
  };
  trigger: React.ReactNode;
  type: 'mainImage' | 'detailImage';
  maxCount: number;
  defaultSelectedKeys?: Record<string, any>[];
  onSelectSuccess: (selectedData: ParsingImage[]) => void;
}

/**
 * 选择当前素材包中的素材
 */
export const SelectCurrentPackageModal = (props: Props) => {
  const {
    trigger,
    relatedPackage,
    maxCount,
    type,
    defaultSelectedKeys = [],
    onSelectSuccess,
  } = props;

  const selectedDataRef = useRef<ParsingImage[]>([]);

  const handleSelectChange = (selectedData: any[]) => {
    selectedDataRef.current = selectedData.map((item) => ({
      id: item.id,
      url: item.url,
    }));
  };

  const handleOk = (cb: () => void) => {
    if (selectedDataRef.current.length > maxCount) {
      msgWarn(
        `${type === 'mainImage' ? '主图' : '详情图'}最多添加${maxCount}张`,
      );
      return;
    }

    onSelectSuccess(selectedDataRef.current);
    cb();
  };

  return (
    <Modal
      type="edit"
      size="xxl"
      title="选择素材"
      trigger={trigger}
      onOk={handleOk}
    >
      <Typography.Text type="secondary">
        {type === 'mainImage' ? '主图' : '详情图'}最多添加{maxCount}张
      </Typography.Text>
      <MaterialListCom
        dirResCode={relatedPackage.id}
        rootBreadcrumbTitle={relatedPackage.name}
        selectionMode="files"
        checkboxMode="multiple"
        showButtons={['search']}
        visibleTooltipButtons={[]}
        allowedFileTypes={['png', 'jpg', 'jpeg']}
        displayBackData={defaultSelectedKeys}
        onSelectCheckboxChange={handleSelectChange}
      />
    </Modal>
  );
};
