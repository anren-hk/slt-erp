import { Input, type InputProps } from 'antd';
import { getSpecialCounts, interceptExceedFormatter } from './utils';

export const SpecialCountsInput = (
  props: InputProps & { isExceed?: boolean },
) => {
  const { maxLength, isExceed = true, ...otherProps } = props;

  return (
    <Input
      {...otherProps}
      count={{
        ...otherProps.count,
        strategy: getSpecialCounts,
        max: maxLength,
        exceedFormatter: isExceed
          ? (txt, { max }) => interceptExceedFormatter(txt, max)
          : undefined,
      }}
    />
  );
};
