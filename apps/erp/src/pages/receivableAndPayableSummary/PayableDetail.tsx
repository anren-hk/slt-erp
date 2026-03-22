import PayableDetail from './components/payableDetail';
import { EOperation } from './types';

const PayableDetailScreen = () => {
  return <PayableDetail detailType={EOperation.应付明细} />;
};

export default PayableDetailScreen;
