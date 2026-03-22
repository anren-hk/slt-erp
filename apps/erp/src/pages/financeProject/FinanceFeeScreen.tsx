import { FinanceProjectContextProvider } from './contexts';
import FinanceProjectContent from './FinanceProjectContent';

/**
 * @description 费用项目
 * @author anye
 * @date 2024-11-04
 */
const FinanceFeeScreen = () => {
  return (
    <FinanceProjectContextProvider value={{ projectType: 2 }}>
      <FinanceProjectContent />
    </FinanceProjectContextProvider>
  );
};

export default FinanceFeeScreen;
