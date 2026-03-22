import { Modal } from '@slt/base-ui';
import { useSltRequest } from '@slt/biz-ui';
import { queryFareTemplate } from '@slt/services';
import { useMemo, type ReactNode } from 'react';
import ShippingRulesDetail from './ShippingRulesDetail';
import { formatFareDetail } from './utils';

interface Props {
  templateId: string;
  trigger: ReactNode;
}

export const ShippingRulesModal = (props: Props) => {
  const { templateId, trigger } = props;

  const { data: fareTemplateData, runAsync } = useSltRequest(
    queryFareTemplate,
    {
      options: {
        manual: true,
      },
    },
  );

  const shippingRulesData = useMemo(
    () => formatFareDetail(fareTemplateData),
    [fareTemplateData],
  );

  return (
    <Modal
      maskArea="body"
      type="view"
      size="l"
      title="运费规则详情"
      trigger={trigger}
      footer={false}
      onBeforeTrigger={async () => {
        if (templateId) {
          runAsync({ id: templateId });
        }
        return true;
      }}
    >
      <ShippingRulesDetail data={shippingRulesData} />
    </Modal>
  );
};
