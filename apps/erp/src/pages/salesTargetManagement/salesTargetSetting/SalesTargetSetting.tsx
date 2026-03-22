import {
  type SalesTargetSettingProps,
  type StockSaleTargetCreateParamsFormValue,
} from '../types';
import { FormLayout } from '@/layout/formLayout/FormLayout';
import { useTargetSetting } from '../hooks/useTargetSetting';
import { createStyles } from 'antd-style';
import { DetailListContextProvider } from '../components/targetSettingDetailTable/utils/PageContext';

function SalesTargetSetting(props: SalesTargetSettingProps) {
  const { isView, form, formItemList, providerValue, onFinish } =
    useTargetSetting(props);
  const { styles } = useStyles();

  return (
    <DetailListContextProvider value={providerValue}>
      <FormLayout
        isView={isView}
        formItemList={formItemList}
        formProps={{
          enableUnsavedWarning: !isView,
          id: 'salesTargetSettingForm',
          form,
          className: styles.salesTargetSettingForm,
          disabled: isView,
          onFinish: (values: StockSaleTargetCreateParamsFormValue) =>
            void onFinish(values),
        }}
      />
    </DetailListContextProvider>
  );
}

export default SalesTargetSetting;

const useStyles = createStyles(({ css, prefixCls, token }) => ({
  salesTargetSettingForm: css`
    .${prefixCls}-col {
      .${prefixCls}-form-item {
        margin-bottom: ${token.marginSM}px;
      }
    }
  `,
}));
