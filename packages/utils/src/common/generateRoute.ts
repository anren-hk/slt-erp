export const generateRoute = (
  route: string,
  params?: Record<string, string>,
) => {
  return `${route}${
    params ? `?${new URLSearchParams(params).toString()}` : ''
  }`;
};
