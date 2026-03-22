import { useLogisticsTemplateContext } from '../../context/PageContext';
import { CommonTemplateForm } from '../../../components/CommonTemplateForm';

export const TemplateForm = () => {
  const { form, templateInfo, printerList, onRefreshPrinter, onValuesChange } =
    useLogisticsTemplateContext();

  return (
    <CommonTemplateForm
      type="logisticsTemplate"
      form={form}
      templateInfo={templateInfo}
      printerList={printerList}
      onRefreshPrinter={onRefreshPrinter}
      onValuesChange={onValuesChange}
    />
  );
};
