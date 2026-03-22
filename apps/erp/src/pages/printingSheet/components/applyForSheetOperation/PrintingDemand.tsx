import { Col, ConfigForm, Form, Partition, Row } from '@slt/base-ui';
import {
  getPrintingDemandBaseConfigs,
  getPrintingDemandBookConfigs,
} from './utils/formConfig';
import { useRef } from 'react';
import type { AddressCascaderRef } from '@slt/biz-ui';
import {
  AddressRecognition,
  type AddressRecognitionData,
} from '@/components/biz';
import type { PrintingDemandProps } from './types';

/** 印刷要求 */
export const PrintingDemand = (props: PrintingDemandProps) => {
  const { rootForm, type } = props;

  const offerSample = Form.useWatch('offerSample', rootForm);
  const addressCascaderRef = useRef<AddressCascaderRef>(null);

  /**智能识别 */
  const handleAddressRecognitionEcho = (obj: AddressRecognitionData) => {
    const { name, phone, tel, lastNode, detailAddress } = obj;
    rootForm?.setFieldValue('receiverName', name);
    rootForm?.setFieldValue('mobile', phone);
    rootForm?.setFieldValue('phone', tel);
    rootForm?.setFieldValue('detailAddress', detailAddress);
    if (lastNode) {
      rootForm?.setFieldValue('sampleBookAddress', [lastNode]);
      addressCascaderRef?.current?.onManualTriggerEcho([lastNode]);
    }
  };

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
              list={getPrintingDemandBookConfigs({
                form: rootForm,
                addressCascaderRef,
              })}
            />
          </Col>
          {type === 3 ? null : (
            <Col span={6} className="pl-xs">
              <Form.Item name="aiAddress" wrapperCol={{ span: 24 }}>
                <AddressRecognition
                  textAreaProps={{
                    style: {
                      height: 88,
                      minHeight: 88,
                      maxHeight: 88,
                    },
                  }}
                  updateCallback={handleAddressRecognitionEcho}
                />
              </Form.Item>
            </Col>
          )}
        </Row>
      ) : null}
    </Partition>
  );
};
