import { useTabSearch, useTabSearchParams } from '@/store/system';
import { ApplyForSheetOperation } from './components/applyForSheetOperation/ApplyForSheetOperation';
import type { PrintingBillVO } from '@slt/services';
import { useInitialValues } from './hooks/useInitialValues';
import { Flex, FullSpin } from '@slt/base-ui';

function ApplyForSheetView() {
  const { tabSearch } = useTabSearch();
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;

  const { detailData, detailLoading } = useInitialValues(id);

  return (
    <Flex className="h-full w-full">
      {!detailLoading ? (
        <ApplyForSheetOperation
          type={3}
          id={id}
          record={tabSearch as PrintingBillVO}
          detailData={detailData}
        />
      ) : (
        <FullSpin spinning={detailLoading} />
      )}
    </Flex>
  );
}

export default ApplyForSheetView;
