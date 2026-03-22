import { CenterCardArea } from './components/centerCardArea/CenterCardArea';
import { EasyCastingBackground } from './components/easyCastingBackground/EasyCastingBackground';
import { useEasyCasting } from './useEasyCasting';
import { Condition } from '@slt/base-ui';
import { FinanceInfo } from './components/financeInfo/FinanceInfo';
import { ShulianLoanState } from './data';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { EasyCastingContextProvider } from './contexts';

/** 易投流 */
const EasyCasting = () => {
  const {
    creditInfo,
    financeInfoRef,
    handleQueryCreditInfo,
    handleShowCoverPageModal,
  } = useEasyCasting();

  useTabRefresh({
    refreshFunc: () => {
      void handleQueryCreditInfo();
    },
  });

  return (
    <EasyCastingContextProvider
      value={{ onQueryCreditInfo: handleQueryCreditInfo }}
    >
      <EasyCastingBackground>
        <CenterCardArea
          creditInfo={creditInfo}
          onShowCoverPageModal={handleShowCoverPageModal}
        />
        <Condition
          visible={
            creditInfo?.creditStatus === ShulianLoanState.正常 ||
            creditInfo?.creditStatus === ShulianLoanState.使用中 ||
            creditInfo?.creditStatus === ShulianLoanState.冻结
          }
        >
          <FinanceInfo ref={financeInfoRef} creditInfo={creditInfo} />
        </Condition>
      </EasyCastingBackground>
    </EasyCastingContextProvider>
  );
};

export default EasyCasting;
