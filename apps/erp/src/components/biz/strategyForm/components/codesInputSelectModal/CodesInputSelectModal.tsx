import { useCallback, useMemo, useState } from 'react';
import { AddGoodsSkuModal, type AddGoodsSkuModalProps } from '@/components/biz';
import type { BasicGoodsPageSkuDTO } from '@slt/services';
import { EnableGoodsEnum } from '@slt/utils';
import type { InputSelectCodeValueDTO } from '../../StrategyForm.types';
import { InputWithSelectAddon } from '../inputWithSelectAddon/InputWithSelectAddon';
import type { InputWithSelectAddonProps } from '../inputWithSelectAddon/InputWithSelectAddon.types';

type Props = Pick<
  InputWithSelectAddonProps,
  'disabled' | 'inputProps' | 'wrapperClassName'
> & {
  /** 编码取值字段 */
  codeField: keyof BasicGoodsPageSkuDTO;
  /** 商品唯一标识取值字段 */
  codeKey: keyof BasicGoodsPageSkuDTO;
  /**额外取值字段 */
  extraField?: keyof BasicGoodsPageSkuDTO;
  /** 输入选择商品数据 */
  value?: InputSelectCodeValueDTO[];
  /**  */
  onChange?: (value?: InputSelectCodeValueDTO[]) => void;
  /**是否展示清空按钮 */
  showClear?: boolean;
  /**自定义渲染输入框展示值 */
  renderCustomInputValue?: (
    value?: InputSelectCodeValueDTO[],
  ) => string | undefined;
} & Partial<
    Pick<
      AddGoodsSkuModalProps,
      | 'selectionType'
      | 'distributionTypes'
      | 'tableRowKey'
      | 'clearSelectedRowsWhenPageSizeChange'
      | 'goodsNumAttr'
    >
  >;

export const CodesInputSelectModal = (props: Props) => {
  const {
    disabled,
    value,
    codeKey,
    codeField,
    extraField,
    showClear,
    inputProps,
    selectionType = 'checkbox',
    wrapperClassName,
    onChange,
    renderCustomInputValue,
    ...rest
  } = props;
  const [selectedGoods, setSelectedGoods] = useState<BasicGoodsPageSkuDTO[]>(
    [],
  );

  const handleClear = useCallback(() => {
    setSelectedGoods([]);
  }, []);

  const handleEchoData = useCallback(() => {
    return selectedGoods;
  }, [selectedGoods]);

  const handleSelectedGoods = useCallback(
    (values: BasicGoodsPageSkuDTO[]) => {
      const keyList = Array.from(new Set(values.map((r) => r?.[codeKey])));

      const validValues = keyList
        .map((key) => {
          const item = values.find((r) => r?.[codeKey] === key);
          return item;
        })
        .filter(Boolean) as BasicGoodsPageSkuDTO[]; // filter无法推导类型
      setSelectedGoods(validValues);
      const newValue: InputSelectCodeValueDTO[] = validValues
        .map((r) => {
          const obj: InputSelectCodeValueDTO & {
            [K in keyof BasicGoodsPageSkuDTO]?: any;
          } = {
            code: r?.[codeField] as string,
            key: r?.[codeKey] as string,
          };

          if (extraField) {
            obj[extraField] = r?.[extraField] as string;
          }
          return obj;
        })
        .filter((r) => !!r.code);
      onChange?.(newValue);
    },
    [codeField, codeKey, extraField, onChange],
  );

  const handleClickShowModal = useCallback(
    (onClick?: () => void) => {
      onClick?.();
      if (value?.length) {
        const inputGoods = value?.map((r) => {
          const obj = {
            [codeField]: r.code,
            [codeKey]: r.key || '',
          };

          if (extraField) {
            obj[extraField] = r?.[extraField] || '';
          }
          return obj;
        });
        setSelectedGoods(inputGoods);
      } else {
        setSelectedGoods([]);
      }
    },
    [value, codeField, codeKey, extraField],
  );

  const handleInputChange = useCallback(
    (val?: string) => {
      if (val) {
        const newValue = val.split(',').map((r) => ({ code: r.trim() }));
        onChange?.(newValue);
      } else {
        onChange?.(undefined);
      }
    },
    [onChange],
  );

  const inputValue = useMemo(
    () =>
      renderCustomInputValue
        ? renderCustomInputValue(value)
        : value?.map((r) => r?.code || '').join(),
    [renderCustomInputValue, value],
  );

  return (
    <>
      <AddGoodsSkuModal
        title="商品选择"
        tableId="1733465991"
        selectionType={selectionType}
        panelNameKey={codeField}
        allowClear
        extraParams={{
          enable: EnableGoodsEnum.启用,
        }}
        trigger={(onClick) => {
          return (
            <InputWithSelectAddon
              disabled={disabled}
              inputProps={inputProps}
              value={inputValue}
              showClear={showClear}
              wrapperClassName={wrapperClassName}
              onChange={handleInputChange}
              onClear={handleClear}
              onClick={() => {
                handleClickShowModal(onClick);
              }}
            />
          );
        }}
        echoData={handleEchoData}
        onOk={handleSelectedGoods}
        {...rest}
      />
    </>
  );
};
