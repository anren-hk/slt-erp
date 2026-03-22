import { useTabSearchParams } from '@/store/system';
import { ApplyForSheetOperation } from './components/applyForSheetOperation/ApplyForSheetOperation';
import { useInitialValues } from './hooks/useInitialValues';
import { Flex, FullSpin } from '@slt/base-ui';

function ApplyForSheetEdit() {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;

  const { detailData, detailLoading } = useInitialValues(id);

  return (
    <Flex className="h-full w-full">
      {!detailLoading ? (
        <ApplyForSheetOperation type={2} id={id} detailData={detailData} />
      ) : (
        <FullSpin spinning={!detailData} />
      )}
    </Flex>
  );
}

export default ApplyForSheetEdit;
