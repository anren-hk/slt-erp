import { Button, type AuthId } from '@slt/base-ui';
import { SelectPackagesModal } from '../packagesModal';
import type { ResourceAssociateEnum } from '@slt/utils';
import type { RelatedResource } from '../packagesModal/type';
import { MaterialTreeProvider } from '../materialPack/materialTreeProvider';

interface Props {
  /**
   * 类型
   * - tabs: 标签页(所有素材中选|从已关联素材包中选)
   * - all: 所有素材中选
   * @default tabs
   */
  type?: 'tabs' | 'all';
  /**
   * 资源类型
   */
  resourceType?: ResourceAssociateEnum;
  checkboxMode?: 'single' | 'multiple';
  createRelatedAuthId?: AuthId;
  disabled?: boolean;
  /**
   * 目前存在两种情况
   * - 当上传组件使用了裁剪，导致可上传格式和实际格式不一样，需要手动上传
   * - 否则可直接使用 SelectPackages 的 accept 属性
   */
  accept?: string[];
  basicInfo?: {
    id: string;
    code: string;
    name: string;
  };
  relatedPackage?: {
    id: string;
    name: string;
  };
  onRelatedPackage?: (data: RelatedResource[]) => Promise<boolean>;
  onAddFilesByUrl?: (urlList: string[]) => void;
}

export const SelectPackages = (props: Props) => {
  const {
    type = 'tabs',
    createRelatedAuthId,
    disabled,
    accept,
    basicInfo,
    checkboxMode,
    relatedPackage,
    resourceType,
    onAddFilesByUrl,
    onRelatedPackage,
  } = props;

  const allowedFileTypes = accept?.map((item) => item.replace('.', ''));

  return (
    <SelectPackagesModal
      type={type}
      createRelatedAuthId={createRelatedAuthId}
      basicInfo={basicInfo}
      relatedPackage={relatedPackage}
      trigger={
        <Button
          className="h-full w-full border-none hover:!bg-primary-bg"
          disabled={disabled}
        >
          素材包选择
        </Button>
      }
      resourceType={resourceType}
      checkboxMode={checkboxMode}
      allowedFileTypes={allowedFileTypes}
      onRelatedPackage={onRelatedPackage}
      onSelectSuccess={(selectedData) => {
        onAddFilesByUrl?.(selectedData.map((item) => item.url));
      }}
    />
  );
};
