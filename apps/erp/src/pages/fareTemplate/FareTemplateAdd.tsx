import { useTabSearchParams } from '@/store/system';
import { FareTemplateForm } from './components/FareTemplateForm';
import { TemplateTypeEnum } from './utils';
import { useMemo } from 'react';

export default function FareTemplateAdd() {
  const searchParams = useTabSearchParams();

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

  return <FareTemplateForm type="add" templateType={templateType} />;
}
