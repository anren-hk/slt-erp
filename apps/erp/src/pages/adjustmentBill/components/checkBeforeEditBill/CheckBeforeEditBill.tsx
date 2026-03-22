import { ResultModal } from '@/components/biz/receipt/components/resultModal/ResultModal';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { Typography } from '@slt/base-ui';
import { type FinanceAdjustAccountQueryOrderListDTO } from '@slt/services';
import { useCallback } from 'react';
import { useCheckBeforeOperateBill } from '../../hooks/useCheckBeforeOperateBill';

type Props = {
  record: FinanceAdjustAccountQueryOrderListDTO;
};

export const CheckBeforeEditBill = (props: Props) => {
  const { record } = props;
  const { id = '' } = record;
  const { openTab } = useOpenTab();

  const {
    visible,
    resultList,
    handleReset,
    handleLinkToListPage,
    handleCheckBeforeEdit,
  } = useCheckBeforeOperateBill({ id });

  const toEditPage = useCallback(() => {
    const route = routerMap.adjustmentBillEdit.route;
    openTab(route, { search: { id } });
  }, [id, openTab]);

  const handleClick = useCallback(async () => {
    const result = await handleCheckBeforeEdit();
    if (result) {
      toEditPage();
    }
  }, [handleCheckBeforeEdit, toEditPage]);

  return (
    <>
      <Typography.Link onClick={handleClick}>编辑</Typography.Link>
      <ResultModal
        title="该单据不允许编辑，原因如下"
        visible={visible}
        resultList={resultList}
        handleClose={handleReset}
        handleLink={handleLinkToListPage}
      />
    </>
  );
};
