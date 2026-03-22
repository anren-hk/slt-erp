import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import {
  InputNumber,
  inputNumberProps,
  type InputNumberProps,
} from '@slt/base-ui';
import { NO_GLOBAL_COST_AUTH_TEXT } from '@slt/utils';
import { isNil } from 'lodash-es';
import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

type ValueType = string | number;
const REVEAL_DEBOUNCE_MS = 500;

export type InputNumberWithAuthProps = InputNumberProps & {
  scene?: 'unitPrice' | 'price';
  rowKey: string;
};

/**
 * 处理成本查看权限的InputNumber组件
 */
export const InputNumberWithAuth = (props: InputNumberWithAuthProps) => {
  const {
    value: propsValue,
    onChange,
    scene,
    rowKey,
    onKeyDown: propsOnKeyDown,
    ...restProps
  } = props;
  const [realNumber, setRealNumber] = useState<ValueType | null | undefined>(
    undefined,
  );
  const [revealWhileEditingState, setRevealWhileEditingState] = useState(false);
  const sharedRevealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const {
    costVisible,
    getSharedRevealWhileEditing,
    setSharedRevealWhileEditing,
    isBatchAffected,
  } = useCostAuthContext();

  useEffect(() => {
    setRealNumber(propsValue);
  }, [propsValue]);

  const setRevealWhileEditing = useCallback(() => {
    // 设置组件内的显示状态
    setRevealWhileEditingState(true);

    // 如果存在共享状态，则设置共享状态，进行防抖处理
    if (setSharedRevealWhileEditing) {
      if (sharedRevealTimerRef.current) {
        clearTimeout(sharedRevealTimerRef.current);
      }

      sharedRevealTimerRef.current = setTimeout(() => {
        setSharedRevealWhileEditing(rowKey, true);
      }, REVEAL_DEBOUNCE_MS);
    }
  }, [setSharedRevealWhileEditing, rowKey]);

  useEffect(() => {
    // 清理防抖定时器
    return () => {
      if (sharedRevealTimerRef.current) {
        clearTimeout(sharedRevealTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // 只有当该行没有已知状态时才初始化
    // 如果在批量快照中，getSharedRevealWhileEditing 会返回正确的状态
    // 如果是新增的行（不在快照中），才使用 costVisible 初始化
    const existingState = getSharedRevealWhileEditing?.(rowKey);
    if (existingState === undefined && !isBatchAffected?.(rowKey)) {
      setSharedRevealWhileEditing?.(rowKey, costVisible);
    }
  }, [
    rowKey,
    costVisible,
    setSharedRevealWhileEditing,
    getSharedRevealWhileEditing,
    isBatchAffected,
  ]);

  const sharedRevealWhileEditing = useMemo(
    () => getSharedRevealWhileEditing?.(rowKey),
    [getSharedRevealWhileEditing, rowKey],
  );

  useEffect(() => {
    // 如果共享状态变化，则清空组件内的显示状态
    if (sharedRevealWhileEditing !== undefined) {
      setRevealWhileEditingState(false);
    }
  }, [sharedRevealWhileEditing]);

  const revealWhileEditing = useMemo(() => {
    // 如果有共享state，就用共享的
    if (getSharedRevealWhileEditing) {
      return (
        (getSharedRevealWhileEditing(rowKey) ?? false) ||
        revealWhileEditingState
      );
    }
    return revealWhileEditingState;
  }, [getSharedRevealWhileEditing, rowKey, revealWhileEditingState]);

  const sceneProps = useMemo(() => {
    if (scene === 'unitPrice') {
      return inputNumberProps.unitPrice;
    }
    if (scene === 'price') {
      return inputNumberProps.price;
    }
    return {};
  }, [scene]);

  const precision = useMemo(() => {
    return restProps.precision ?? sceneProps.precision;
  }, [restProps.precision, sceneProps.precision]);

  // formatter方法处理***展示
  const formatter = useMemo(
    () => (formatterValue?: string | number) => {
      if (!formatterValue) {
        return '';
      }
      if (!costVisible && !revealWhileEditing) {
        return NO_GLOBAL_COST_AUTH_TEXT;
      }
      if (formatterValue === undefined || formatterValue === null) {
        return '';
      }

      // 注意：自定义 formatter 会覆盖 InputNumber 的默认格式化行为
      // 如果不在 formatter 中处理精度，即使设置了 precision 属性也不会生效
      // 例如：precision: 2 时，值 1.7778 会显示为 "1.7778" 而不是 "1.78"
      // 因此需要在这里手动根据 precision 格式化数值
      if (typeof precision === 'number' && precision >= 0) {
        const numValue = Number(formatterValue);
        if (Number.isFinite(numValue)) {
          return numValue.toFixed(precision);
        }
      }
      return String(formatterValue);
    },
    [costVisible, precision, revealWhileEditing],
  );

  const handleOnChange = useCallback(
    (value: ValueType | null) => {
      if (!costVisible && !isNil(value)) {
        setRevealWhileEditing();
      }

      // 如果是***，且用户未有效输入数值，不修改
      if (
        !costVisible &&
        !revealWhileEditing &&
        (value === null || value === undefined || value === '')
      ) {
        return;
      }

      const numericValue =
        typeof value === 'string' ? Number(value) : (value ?? null);

      if (Number.isFinite(numericValue)) {
        setRealNumber(numericValue);
        onChange?.(numericValue);
      } else {
        setRealNumber(null);
        onChange?.(null);
      }
    },
    [costVisible, revealWhileEditing, setRevealWhileEditing, onChange],
  );

  // 解决当用户输入的数值与当前组件值一样，导致不能触发onChange，无法从***状态改为可查看状态的问题
  // bug url: https://zentao.shuliantong.cn/bug-view-16545.html
  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      const numericValue = Number(event.key);
      if (
        !costVisible &&
        !revealWhileEditing &&
        /^\d$/.test(event.key) &&
        numericValue === Number(propsValue)
      ) {
        event.preventDefault();
        setRevealWhileEditing();

        setRealNumber(numericValue);
        onChange?.(numericValue);
      }

      propsOnKeyDown?.(event);
    },
    [
      costVisible,
      revealWhileEditing,
      propsValue,
      propsOnKeyDown,
      setRevealWhileEditing,
      onChange,
    ],
  );

  // 当隐藏时保留已存数值；否则按正常规则解析
  const parser = useCallback(
    (parserValue?: string) => {
      if (parserValue === undefined || parserValue === null) {
        return '';
      }
      if (parserValue === NO_GLOBAL_COST_AUTH_TEXT) {
        return String(realNumber ?? '');
      }
      return parserValue.replace(/[^\d.-]/g, '');
    },
    [realNumber],
  );

  return (
    <InputNumber
      style={{ width: '100%' }}
      value={realNumber}
      formatter={formatter}
      parser={parser}
      onChange={handleOnChange}
      onKeyDown={handleKeyDown}
      {...sceneProps}
      {...restProps}
      controls={!(!costVisible && !revealWhileEditing)}
      keyboard={false}
    />
  );
};
