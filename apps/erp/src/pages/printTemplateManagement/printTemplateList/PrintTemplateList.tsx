import { useCallback, useState } from 'react';
import { Flex, Tabs } from '@slt/base-ui';
import { PrintTemplateType, PrintTemplateTypeTabs } from './constants';
import { LogisticsPrintTemplate } from './logisticsPrintTemplate/LogisticsPrintTemplate';
import { OtherPrintTemplate } from './otherPrintTemplate/OtherPrintTemplate';
import { createStyles } from 'antd-style';

const PrintTemplateList = () => {
  const [activeKey, setActiveKey] = useState<PrintTemplateType>(
    PrintTemplateType.LogisticsTemplate,
  );
  const { styles } = useStyles();

  const onTabsChange = useCallback((value: string) => {
    setActiveKey(value as PrintTemplateType);
  }, []);

  return (
    <Flex vertical className="h-full w-full">
      <Tabs
        activeKey={activeKey}
        items={PrintTemplateTypeTabs}
        onChange={onTabsChange}
        className={styles.tabs_style}
      />
      {activeKey === PrintTemplateType.LogisticsTemplate ? (
        <LogisticsPrintTemplate />
      ) : (
        <OtherPrintTemplate />
      )}
    </Flex>
  );
};

const useStyles = createStyles(({ token, css, prefixCls }) => {
  return {
    tabs_style: css`
      .${prefixCls}-tabs-nav {
        margin-bottom: 0;
        padding: 0 ${token.paddingSM}px;
        background-color: ${token.colorWhite};
      }
    `,
  };
});

export default PrintTemplateList;
