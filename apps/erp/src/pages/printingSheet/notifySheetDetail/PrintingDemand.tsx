import { Col, ConfigForm, Form, Partition, Row } from '@slt/base-ui';
import {
  getPrintingDemandBaseConfigs,
  getPrintingDemandBookConfigs,
} from './utils/formConfig';
import type { PrintingDemandProps } from './types';

/** 印刷要求 */
export const PrintingDemand = (props: PrintingDemandProps) => {
  const { rootForm } = props;

  const offerSample = Form.useWatch('offerSample', rootForm);

  return (
    <Partition title="印刷要求" className="pb-0" id="printingDemand">
      <ConfigForm
        proportion={4}
        isShowAll
        list={getPrintingDemandBaseConfigs(Boolean(offerSample))}
      />
      {offerSample ? (
        <Row>
          <Col span={18} className="px-xs">
            <ConfigForm
              proportion={3}
              isShowAll
              list={getPrintingDemandBookConfigs()}
            />
          </Col>
        </Row>
      ) : null}
    </Partition>
  );
};
