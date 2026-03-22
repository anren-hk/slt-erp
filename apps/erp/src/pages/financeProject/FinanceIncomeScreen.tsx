import { FinanceProjectContextProvider } from './contexts';
import FinanceProjectContent from './FinanceProjectContent';

/**
 * @description 收入项目
 * @author anye
 * @date 2024-11-04
 */
const FinanceIncomeScreen = () => {
  return (
    <FinanceProjectContextProvider value={{ projectType: 1 }}>
      <FinanceProjectContent />
    </FinanceProjectContextProvider>
  );
};

export default FinanceIncomeScreen;
