import { useCustomTemplateContext } from '../../context/PageContext';
import { CommonTemplateForm } from '../../../components/CommonTemplateForm';

export const TemplateForm = () => {
  const { form, templateInfo, printerList, onRefreshPrinter, onValuesChange } =
    useCustomTemplateContext();

  return (
    <CommonTemplateForm
      type="customTemplate"
      form={form}
      templateInfo={templateInfo}
      printerList={printerList}
      onRefreshPrinter={onRefreshPrinter}
      onValuesChange={onValuesChange}
    />
  );
};
