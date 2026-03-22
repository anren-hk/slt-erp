import { Empty, Flex, Typography, type AuthId } from '@slt/base-ui';
// eslint-disable-next-line import/no-cycle
import { MaterialListCom } from '../materialPack/materialListCom';
import type { RelatedResource } from './type';
import { SingleGoodsRelationModal } from './SingleGoodsRelationModal';
import type { ResourceAssociateEnum } from '@slt/utils';

interface Props {
  resourceType?: ResourceAssociateEnum;
  basicInfo?: {
    id: string;
    code: string;
    name: string;
  };
  createRelatedAuthId?: AuthId;
  allowedFileTypes?: string[];
  checkboxMode?: 'single' | 'multiple';
  /**
   * 已关联素材包
   */
  relatedPackage?: {
    id: string;
    name: string;
  };

  /**
   * 关联素材包
   */
  onRelatedPackage?: (data: RelatedResource[]) => Promise<boolean>;
  /**
   * 选择变化
   */
  onSelectChange: (selectedData: any[]) => void;
}

export const RelatedPackage = (props: Props) => {
  const {
    createRelatedAuthId,
    relatedPackage,
    allowedFileTypes,
    checkboxMode,
    basicInfo,
    resourceType,
    onRelatedPackage,
    onSelectChange,
  } = props;

  return relatedPackage?.id ? (
    <MaterialListCom
      dirResCode={relatedPackage.id}
      rootBreadcrumbTitle={relatedPackage?.name ?? ''}
      selectionMode="files"
      checkboxMode={checkboxMode}
      showButtons={['search']}
      visibleTooltipButtons={[]}
      allowedFileTypes={allowedFileTypes as any}
      onSelectCheckboxChange={onSelectChange}
    />
  ) : (
    <Flex justify="center" className="w-full">
      <Empty
        description={
          <Flex vertical gap={8}>
            <Typography.Text type="secondary">
              商品未关联素材包，关联素材包后在编辑资料页面享受自动匹配商品图，快试试~
            </Typography.Text>
            {resourceType && basicInfo ? (
              <SingleGoodsRelationModal
                type={resourceType}
                basicInfo={basicInfo}
                trigger={
                  <Typography.Link authId={createRelatedAuthId}>
                    马上去关联
                  </Typography.Link>
                }
                onOk={onRelatedPackage}
              />
            ) : null}
          </Flex>
        }
      />
    </Flex>
  );
};
