import { useMemo } from 'react';

import { createStyles } from 'antd-style';

import { Flex, Tabs, Typography } from '@slt/base-ui';
import ItemRules from './itemRules';
import ComboRules from './comboRules';

import { FieldMappingTab } from '../../constants';
import { useCaptureProductConfigurationContext } from '../../contexts';

const FieldMappingCom = () => {
  const { fieldMappingActiveKey, setFieldMappingActiveKey, erpName } =
    useCaptureProductConfigurationContext();

  const { styles } = useStyles();
  const tabItems = useMemo(
    () => [
      {
        key: FieldMappingTab.单品字段对应规则,
        label: '单品字段对应规则',
        children: <ItemRules />,
        forceRender: true,
      },
      {
        key: FieldMappingTab.组合品字段对应规则,
        label: '组合品字段对应规则',
        forceRender: true,
        children: <ComboRules />,
      },
    ],
    [],
  );
  return (
    <Flex vertical>
      <Typography.Title level={4}>
        书链通和{erpName}商品字段对应规则
      </Typography.Title>
      <Tabs
        type="card"
        style={{ marginBottom: '12px' }}
        className={`tabs-full-height ${styles.tabs}`}
        items={tabItems}
        activeKey={fieldMappingActiveKey as string}
        onChange={(key) => setFieldMappingActiveKey(key as FieldMappingTab)}
      />
    </Flex>
  );
};

const useStyles = createStyles(({ css }) => ({
  tabs: css`
    & > .ant-tabs-nav {
      margin-top: 4px;
      margin-bottom: 12px;
    }
  `,
}));

export default FieldMappingCom;
