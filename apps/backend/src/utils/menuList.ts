/**
 * @description 数组铺平
 * @param arr 要铺平的原数组
 * @returns 铺平后的数组
 */
export const ArrayFlat = <T extends { [key: string]: any }>(
  arr: T[],
  key = 'children',
): T[] => {
  return arr.reduce((total, item) => {
    return total.concat(
      item[key] ? [item, ...ArrayFlat(item[key] as T[])] : item,
    );
  }, [] as T[]);
};

type MapAuthIdsToBool<T extends Record<string, any>> = {
  [key in keyof T]: T[key] extends string ? boolean : MapAuthIdsToBool<T[key]>;
};

/**
 * 将authIdsMap中的authIds转换为boolean
 */
export const mapAuthIdsToBool = <T extends Record<string, any>>(
  authIdsMap: T,
  authIds: string[] = [],
) => {
  const result = {} as MapAuthIdsToBool<T>;

  const checkAuth = (authMap: T, res: Record<string, any>) => {
    for (const key in authMap) {
      if (typeof authMap[key] === 'string') {
        res[key] = authIds.includes(authMap[key]);
      } else {
        res[key] = {};
        checkAuth(authMap[key], res[key]);
      }
    }
  };

  checkAuth(authIdsMap, result);

  return result;
};
