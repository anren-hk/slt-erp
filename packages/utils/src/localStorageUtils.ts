/**
 * @Desc: 删除localstorage中包含指定字符串的key
 * @param {string} itemKey
 */
export const clearLocalStorageIncludes = (itemKey: string) => {
  let i = 0;
  while (i < localStorage.length) {
    const key = localStorage.key(i);
    if (key?.includes(itemKey)) {
      localStorage.removeItem(key);
      // 不增加 i，因为删除项后，后面的项会向前移动
    } else {
      // 只有当没有删除项时才增加 i
      i++;
    }
  }
};
