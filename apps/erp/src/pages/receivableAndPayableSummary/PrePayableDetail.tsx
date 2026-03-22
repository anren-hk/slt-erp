import PayableDetail from './components/payableDetail';
import { EOperation } from './types';

const PrePayableDetail = () => {
  return <PayableDetail detailType={EOperation.预付明细} />;
};

export default PrePayableDetail;
