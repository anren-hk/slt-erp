export const awaitTime = async (time = 500) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(true);
    }, time);
  });
};

/**手机或电话二选一 */
export const validateMobileRule = (
  fieldName: string | string[],
  msg = '手机或电话至少输入一个',
) => {
  return ({
    getFieldValue,
  }: {
    getFieldValue: (fieldName: string | string[]) => unknown;
  }) => ({
    validator(_: unknown, value: string) {
      const otherValue = getFieldValue?.(fieldName);
      if (!value && !otherValue) {
        return Promise.reject(new Error(msg));
      }
      return Promise.resolve();
    },
  });
};
