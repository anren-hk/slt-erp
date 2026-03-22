import {
  Flex,
  Form,
  Typography,
  usePageContext,
  type EditableTableRef,
} from '@slt/base-ui';
import { createStyles } from 'antd-style';
import type { LegacyRef, RefObject } from 'react';
import {
  SpecificationDetails,
  type SpecificationDetailsRef,
} from '../specificationDetails/SpecificationDetails';

type Props = {
  distributionType?: string;
  type: 'add' | 'edit' | 'view';
  specificationDetailsRef?: LegacyRef<SpecificationDetailsRef>;
  editableTableRef: RefObject<EditableTableRef>;
};

export const SaleInfo = (props: Props) => {
  const { type, distributionType, specificationDetailsRef, editableTableRef } =
    props;

  const { id } = usePageContext();

  const { styles } = useStyles();

  return (
    <Flex vertical id={'saleInfo' + id} className={styles.container}>
      <Flex align="center" gap="small">
        <Typography.Title
          level={4}
          onClick={() => {
            const element = document.getElementById('saleInfo');
            if (element) {
              element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }}
        >
          销售规格
        </Typography.Title>
      </Flex>
      <Flex vertical>
        <Form.Item name="skuInfoList" wrapperCol={{ span: 24 }}>
          <SpecificationDetails
            ref={specificationDetailsRef}
            id="sale-info-specification-details"
            distributionType={distributionType}
            type={type}
            editableTableRef={editableTableRef}
          />
        </Form.Item>
      </Flex>
    </Flex>
  );
};

const useStyles = createStyles(({ token }) => ({
  container: {
    padding: `${token.paddingXS}px ${token.paddingMD}px 0`,
    backgroundColor: token.colorWhite,
  },
}));
