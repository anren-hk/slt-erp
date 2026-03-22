import { useCallback, useMemo } from 'react';
import { useLocalStorage as useHooksLocalStorage } from 'usehooks-ts';
import type { AcceptableValue } from './types';
import type {
  UseLocalStorageProps,
  UseLocalStorageReturnType,
} from './useLocalStorage.type';
import { deserializeData, getStorageKey, serializeData } from './utils';
import { useAppContext } from '../../provider/BizAppProvider';

/**
 * localStorage存储和读取数据
 *
 * @description
 * - 支持数据base64编码
 * - localStorage只能存储字符串类型的数据；如果需要存储对象或数组，hook会自动进行JSON序列化和反序列化
 * - 由于localStorage的容量有限，建议不要存储过大的数据
 * - 该hook依赖于浏览器的localStorage特性，因此在非浏览器环境中无法使用
 *
 * @example
 * ```
 * const [value, setValue, remove] = useLocalStorage('my-key', 'foo');
 * ```
 *
 * @author anye
 */
export const useLocalStorage = <DataType extends AcceptableValue>(
  props: UseLocalStorageProps<DataType>,
): UseLocalStorageReturnType<DataType> => {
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
    return getStorageKey(key, userId, 'local');
  }, [key, userId]);

  const [value, setValue, removeValue] = useHooksLocalStorage<
    DataType | undefined
  >(storageKey, initialValue, {
    /** 确保初始值从`localStorage`中获取（若有值） */
    initializeWithValue: true,
    serializer: serialize,
    deserializer: deserialize,
  });

  return { value, setValue, removeValue };
};
