import { useTabSearchParams } from '@/store/system';
import { FareTemplateForm } from './components/FareTemplateForm';
import { TemplateTypeEnum } from './utils';
import { useMemo } from 'react';

export default function FareTemplateEdit() {
  const searchParams = useTabSearchParams();

  const id = searchParams.get('id') || undefined;
  const templateTypeParam = searchParams.get('templateType');

  const templateType: TemplateTypeEnum = useMemo(() => {
    if (templateTypeParam === TemplateTypeEnum.Distributor) {
      return TemplateTypeEnum.Distributor;
    }

    if (templateTypeParam === TemplateTypeEnum.DistributorAndPlatform) {
      return TemplateTypeEnum.DistributorAndPlatform;
    }

    return TemplateTypeEnum.Platform;
  }, [templateTypeParam]);

  return <FareTemplateForm type="edit" id={id} templateType={templateType} />;
}
