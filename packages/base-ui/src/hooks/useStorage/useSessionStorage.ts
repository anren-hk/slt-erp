import { useCallback, useMemo } from 'react';
import { useSessionStorage as useHooksSessionStorage } from 'usehooks-ts';
import type { AcceptableValue } from './types';
import type {
  UseSessionStorageProps,
  UseSessionStorageReturnType,
} from './useSessionStorage.type';
import { deserializeData, getStorageKey, serializeData } from './utils';
import { useAppContext } from '../../provider/BizAppProvider';

/**
 * `sessionStorage`存储和读取数据
 *
 * @description
 * - 支持数据`base64`编码
 * - `sessionStorage`只能存储字符串类型的数据；如果需要存储对象或数组，hook会自动进行JSON序列化和反序列化
 * - 由于`sessionStorage`的容量有限，建议不要存储过大的数据
 * - 该hook依赖于浏览器的`sessionStorage`特性，因此在非浏览器环境中无法使用
 *
 * @example
 * ```
 * const [value, setValue, removeValue] = useSessionStorage('test-key', 0)
 * ```
 *
 * @author anye
 */
export const useSessionStorage = <DataType extends AcceptableValue>(
  props: UseSessionStorageProps<DataType>,
): UseSessionStorageReturnType<DataType> => {
  const { key, type = 'string', initialValue: init, options } = props;
  const { encoded = false, serializer, deserializer } = options ?? {};

  const { userId } = useAppContext();

  const initialValue = useMemo((): DataType | undefined => {
    return init instanceof Function ? init() : init;
  }, [init]);

  const serialize = useCallback(
    (value: DataType | undefined): string => {
      if (serializer) {
        return serializer(value);
      }

      return serializeData({ value, type, encoded });
    },
    [encoded, serializer, type],
  );

  const deserialize = useCallback(
    (value: string): DataType | undefined => {
      if (deserializer) {
        return deserializer(value);
      }

      return deserializeData({ value, type, encoded });
    },
    [deserializer, encoded, type],
  );

  const storageKey = useMemo(() => {
    return getStorageKey(key, userId, 'session');
  }, [key, userId]);

  const [value, setValue, removeValue] = useHooksSessionStorage<
    DataType | undefined
  >(storageKey, initialValue, {
    /** 确保初始值从`sessionStorage`中获取（若有值） */
    initializeWithValue: true,
    serializer: serialize,
    deserializer: deserialize,
  });

  return { value, setValue, removeValue };
};
