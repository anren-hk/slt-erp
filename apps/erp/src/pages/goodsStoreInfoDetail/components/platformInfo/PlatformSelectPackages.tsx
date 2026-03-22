import { SelectPackages } from '@/components/biz';
import { useGoodsStoreInfoContext } from '../../context';
import { ResourceAssociateEnum } from '@slt/utils';
import { useMutation } from '@slt/net-query';
import { basicResourceAssociateDistributionToResConfirm } from '@slt/services';

interface Props {
  disabled?: boolean;
  accept?: string[];
  checkboxMode?: 'single' | 'multiple';
  onAddFilesByUrl?: (urlList: string[]) => void;
}

export const PlatformSelectPackages = (props: Props) => {
  const { platformInfo, reload: reloadPlatformInfo } =
    useGoodsStoreInfoContext();

  const { mutate: confirmPackageMutate } = useMutation(
    basicResourceAssociateDistributionToResConfirm,
  );

  return (
    <SelectPackages
      {...props}
      resourceType={ResourceAssociateEnum.平台铺货资料}
      createRelatedAuthId="2110"
      basicInfo={{
        id: platformInfo?.id,
        code: platformInfo?.distributionSpuCode,
        name: platformInfo?.distributionSpuName,
      }}
      relatedPackage={{
        id: platformInfo?.resourceId,
        name: platformInfo?.resourceName,
      }}
      onRelatedPackage={async (data) => {
        const { success } = await confirmPackageMutate(data);

        if (success) {
          reloadPlatformInfo();
          return true;
        }

        return false;
      }}
    />
  );
};
