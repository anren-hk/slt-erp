import { useMemo, useState } from 'react';
import { Cascader, Modal, msgWarn, type CascaderProps } from '@slt/base-ui';
import type { RegionItem } from '@slt/services';
import { useRegionTreeData, type RegionTreeOption } from '@slt/biz-ui';
import {
  formatRegionData,
  formatSelectedRegion,
  formatTreeDataByDisabledValue,
} from './utils';
import { useStyles } from './style';

interface Props {
  trigger: JSX.Element;
  title: string;
  defaultValue?: RegionTreeOption[][];
  disabledValue?: string[];
  onChange: (value: RegionItem[]) => void;
}

export const DesignateRegionModal = (props: Props) => {
  const { trigger, title, defaultValue, disabledValue, onChange } = props;

  const [selectedRegion, setSelectedRegion] = useState<RegionTreeOption[][]>(
    [],
  );

  const value = useMemo(() => {
    return selectedRegion?.map((item) => item.map((item) => item.value));
  }, [selectedRegion]);

  const { styles, cx } = useStyles();
  const { treeData } = useRegionTreeData();

  const formatTreeData = useMemo(() => {
    return formatTreeDataByDisabledValue(treeData, disabledValue ?? []);
  }, [treeData, disabledValue]);

  const handleChange: CascaderProps<
    RegionTreeOption,
    'value',
    true
  >['onChange'] = (_, selectedOptions) => {
    setSelectedRegion(
      formatSelectedRegion(selectedOptions as unknown as RegionTreeOption[][]),
    );
  };

  const handleBeforeTrigger = () => {
    setSelectedRegion(defaultValue ?? []);

    return true;
  };

  const handleOk = (cb: () => void) => {
    if (!selectedRegion.length) {
      msgWarn('请选择地区');
      return;
    }

    onChange(formatRegionData(selectedRegion));
    cb();
  };

  return (
    <Modal
      type="edit"
      title={title}
      trigger={trigger}
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
    >
      <Cascader.Panel
        multiple
        className={cx(styles.defaultFareCascader, 'h-[60vh]')}
        options={formatTreeData}
        value={value}
        onChange={handleChange}
      />
    </Modal>
  );
};
