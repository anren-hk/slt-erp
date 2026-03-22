/** 校验URL是否合法 */
export const validateUrl = (url: string | undefined | null): boolean => {
  if (!url) {
    return false;
  }
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};
