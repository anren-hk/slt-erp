import { isNil, isObject } from 'lodash-es';

class Utils {
  /**
   * trim object中所有字符串
   */
  deepTrim = <T>(value: T): T => {
    const trimmed = JSON.parse(
      JSON.stringify(value).replace(/"\s+|\s+"/g, '"'),
    ) as T;
    return trimmed;
  };

  /**
   * Recursively removes null values from an object
   * @param obj - The object to clean
   * @returns A new object with all null values removed
   */
  omitNullRecursively = <T extends Record<string, any>>(obj: T): Partial<T> => {
    if (!isObject(obj)) {
      return obj;
    }

    return Object.entries(obj).reduce((acc, [key, value]) => {
      if (isNil(value)) {
        return acc;
      }

      if (Array.isArray(value)) {
        const cleanedArr = value.map((item) => this.omitNullRecursively(item));
        return { ...acc, [key]: cleanedArr };
      }

      if (isObject(value)) {
        const cleanedValue = this.omitNullRecursively(value);
        if (Object.keys(cleanedValue).length > 0) {
          return { ...acc, [key]: cleanedValue };
        }
        return acc;
      }

      return { ...acc, [key]: value };
    }, {} as Partial<T>);
  };

  /**
   * 将iterable转换为对象
   * @param iterable iterable对象
   * @returns 对象
   */
  fromEntries(iterable: Iterable<[string, any]>): {
    [key: string]: any;
  } {
    return [...iterable].reduce(
      (obj, [key, value]) => {
        obj[key] = value;
        return obj;
      },
      {} as { [key: string]: any },
    );
  }

  getBaseUrl = (): string => {
    return import.meta.env.VITE_BASE_URL;
  };
}

export const utils = new Utils();
