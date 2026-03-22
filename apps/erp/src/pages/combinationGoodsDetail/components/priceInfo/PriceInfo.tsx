import {
  Col,
  EditableTable,
  Form,
  Partition,
  Row,
  type EditableTableRef,
  usePageContext,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMount } from 'ahooks';
import { useCallback, type RefObject } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { gutter } from '../../constants/gutter';
import { usePriceInfoColumns } from './usePriceInfoColumns';
import type { PriceInfoProps } from '../../types';

type Props = PriceInfoProps;

export const PriceInfo = (props: Props) => {
  const {
    isViewMode,
    distributionType,
    editableTableRef,
    handleFormValuesChange,
  } = props;
  const { id: pageId } = usePageContext();
  const form = Form.useFormInstance();
  const { columns } = usePriceInfoColumns({
    isViewMode,
    form,
    handleFormValuesChange,
  });

  useMount(() => {
    form.setFieldValue('priceInfo', [{ id: uuidv4() }]);
  });

  const handleSave = useCallback(
    (record?: CommonRecord, dataSource?: CommonRecord[]) => {
      form.setFieldValue('priceInfo', dataSource);
    },
    [form],
  );

  return (
    <Partition title="销售信息" id={`priceInfo${pageId}`}>
      <Row gutter={gutter}>
        <Col span={24}>
          <Form.Item
            wrapperCol={{ span: 24 }}
            name="priceInfo"
            valuePropName="dataSource"
          >
            <EditableTable
              pagination={false}
              resizableHeader
              id={`${distributionType}_priceInfoTable`}
              columns={columns}
              scroll={{ y: 200 }}
              ref={editableTableRef}
              handleSave={handleSave}
            />
          </Form.Item>
        </Col>
      </Row>
    </Partition>
  );
};
