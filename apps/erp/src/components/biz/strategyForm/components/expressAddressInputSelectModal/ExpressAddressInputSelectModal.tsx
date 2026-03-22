import { useCallback, useMemo, useState } from 'react';
import { InputWithSelectAddon } from '../inputWithSelectAddon/InputWithSelectAddon';
import type { InputWithSelectAddonProps } from '../inputWithSelectAddon/InputWithSelectAddon.types';
import { Cascader, Modal, Typography, type IOption } from '@slt/base-ui';
import { useRegionTreeData, type RegionTreeOption } from '@slt/biz-ui';
import { useStyles } from './ExpressAddressInputSelectModal.styles';

type AreaOption = IOption[];

type Props = Pick<InputWithSelectAddonProps, 'inputProps'> & {
  value?: AreaOption[];
  onChange?: (tags?: AreaOption[]) => void;
};

export const ExpressAddressInputSelectModal = (props: Props) => {
  const { inputProps, value, onChange } = props;
  const { treeData } = useRegionTreeData();
  const { styles } = useStyles();

  const [open, setOpen] = useState(false);
  const [areaValue, setAreaValue] = useState<string[][]>();

  const inputValue = useMemo(() => {
    if (!value?.length) {
      return '';
    }

    const areaNames = value.reduce((total: string[], options) => {
      const name = options.map((r) => r.label).join('');
      total.push(name);
      return total;
    }, []);

    return areaNames.join('、');
  }, [value]);

  const onTriggerChange = useCallback(
    (value?: string[][]) => {
      if (!value?.length) {
        onChange?.(undefined);
        return;
      }

      const newAreaOptions = value.reduce((total: AreaOption[], item) => {
        const areaLevel = item.length;

        function loop(
          data: RegionTreeOption[],
          parentLevelOptions: IOption[],
          areaIdx: number,
        ) {
          const currentArea = data.find((r) => r.value === item[areaIdx]);
          if (currentArea) {
            const { label, value, children } = currentArea;
            const newOptions = [...parentLevelOptions, { label, value }];
            if (areaIdx < areaLevel - 1 && children?.length) {
              // 存在下级地址
              loop(children, newOptions, areaIdx + 1);
            } else if (areaIdx === areaLevel - 1) {
              if (children?.length) {
                // 存在下级地址，全部选择
                children.forEach((child) => {
                  const areaOption = [
                    ...newOptions,
                    { label: child.label, value: child.value },
                  ];
                  if (child?.children?.length) {
                    child?.children.forEach((o) => {
                      total.push([
                        ...areaOption,
                        { label: o.label, value: o.value },
                      ]);
                    });
                  } else {
                    total.push(areaOption);
                  }
                });
              } else {
                // 末级地址
                total.push(newOptions);
              }
            }
          }
        }

        loop(treeData, [], 0);

        return total;
      }, []);
      onChange?.(newAreaOptions);
    },
    [treeData, onChange],
  );

  const handleShowModal = useCallback(() => {
    setOpen(true);
    if (!value?.length) {
      setAreaValue(undefined);
      return;
    }

    const newAreaValue = value.reduce((total: string[][], options) => {
      const keyArr = options.map((r) => String(r.value));
      total.push(keyArr);
      return total;
    }, []);
    setAreaValue(newAreaValue);
  }, [value]);

  const onCancel = useCallback(() => {
    setOpen(false);
    setAreaValue([]);
  }, []);

  const onOk = useCallback(() => {
    onTriggerChange(areaValue);
    onCancel();
  }, [areaValue, onCancel, onTriggerChange]);

  const handleClear = useCallback(() => {
    setAreaValue(undefined);
    onChange?.(undefined);
  }, [onChange]);

  const handleAreaChange = useCallback((val: string[][]) => {
    setAreaValue(val);
  }, []);

  return (
    <>
      <InputWithSelectAddon
        disabled
        inputProps={inputProps}
        value={inputValue}
        onClear={handleClear}
        onClick={handleShowModal}
      />
      <Modal
        type="edit"
        title="快递可到地"
        size="l"
        open={open}
        bodyProps={{ style: { marginBottom: 12 } }}
        onOk={onOk}
        onCancel={onCancel}
      >
        <Typography.Title level={5}>选择区域</Typography.Title>
        <Cascader
          open
          multiple
          maxTagCount="responsive"
          popupClassName="region"
          options={treeData}
          style={{ opacity: 0, position: 'absolute' }}
          getPopupContainer={() =>
            document.getElementById('area') as HTMLElement
          }
          value={areaValue}
          onChange={handleAreaChange}
        />
        <div className={styles.area_wrap} id="area" />
      </Modal>
    </>
  );
};
