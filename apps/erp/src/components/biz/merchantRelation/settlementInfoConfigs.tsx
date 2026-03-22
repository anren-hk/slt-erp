import ControlCreditLimit from './ControlCreditLimit';
import CreditLimit from './CreditLimit';
import SettlementCycle from './SettlementCycle';

export const getSettlementInfoConfigs = () => {
  return [
    {
      key: 'controlCredit',
      formItemProps: {
        label: '控制信用额度',
        name: 'controlCredit',
        initialValue: false,
      },
      renderFormItem: () => <ControlCreditLimit />,
    },
    {
      key: 'totalCreditLimit',
      formItemProps: {
        label: '总信用额度',
        name: 'totalCreditLimit',
        initialValue: 0,
      },
      renderFormItem: () => <CreditLimit />,
      colProps: { span: 12 },
    },
    {
      needFormItemWrap: false,
      renderFormItem: () => <SettlementCycle />,
      colProps: {
        span: 24,
      },
    },
  ];
};
