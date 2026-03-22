/* eslint-disable @typescript-eslint/no-explicit-any */
import { Form, Tag } from '@slt/base-ui';
import type { RawValue } from '@slt/utils';
import { useDeepCompareEffect } from 'ahooks';
import { isNil } from 'lodash-es';
import { Fragment, memo, useCallback, useMemo } from 'react';
import { useMarketQueryContext } from './contexts';
import type { IFormValue } from './MarketQuery.type';
import type { MarketQuerySelectedProps } from './MarketQuerySelected.type';
import { getSelectedOptions } from './utils';

/**
 * @description 选品市场条件筛选 - 已选tag
 * @author anye
 * @date 2024-12-02
 */
export const MarketQuerySelected = memo((props: MarketQuerySelectedProps) => {
  const { type, name, title, items, defaultLabel } = props;

  const { intereactRef, setSelectedData } = useMarketQueryContext();
  const form = Form.useFormInstance();
  const curSelected = Form.useWatch(name, form) as IFormValue | undefined;

  const dataSource = useMemo(() => {
    return getSelectedOptions(curSelected, items, type, name);
  }, [curSelected, items, type, name]);

  const handleCloseTag = useCallback(
    (value: RawValue) => {
      const exists = form.getFieldValue(name as any) as IFormValue | undefined;
      let result: Array<RawValue> | undefined;

      if (Array.isArray(exists)) {
        const newVals = exists.filter((v) => v !== value);
        const shouldReset =
          !!defaultLabel && !newVals?.filter((v) => !isNil(v)).length;

        result = shouldReset ? undefined : newVals;
      } else {
        result = undefined;
      }

      form.setFieldValue(name as any, result);

      intereactRef.current = true;
    },
    [form, name, intereactRef, defaultLabel],
  );

  useDeepCompareEffect(() => {
    setSelectedData((prev) => {
      const curVals = dataSource?.map((r) => r.value);

      if (!isNil(prev[name])) {
        prev[name] = curVals;
        return { ...prev };
      } else {
        return curVals?.length ? { ...prev, [name]: curVals } : prev;
      }
    });
  }, [dataSource, name]);

  return (
    <Fragment>
      {dataSource?.length
        ? dataSource.map((item) => {
            return (
              <Tag
                className="m-0 inline-flex"
                key={item.value}
                color="blue"
                closable
                onClose={(e) => {
                  e.preventDefault();
                  handleCloseTag(item.value);
                }}
              >
                {title}：{item.label}
              </Tag>
            );
          })
        : null}
    </Fragment>
  );
});
