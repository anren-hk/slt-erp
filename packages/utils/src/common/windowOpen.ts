/**
 * 获取当前环境信息
 * @returns { env: string; system: 'boss' | 'work'; domain: string }
 */
export const getEnvInfo = () => {
  const hostname = window.location.hostname;

  // 匹配规则：子域名格式为 [system]-[env]，如 work-dev、boss-staging
  const matches = hostname.match(/(work|boss)-?([a-z0-9-]+)?/i);

  // 解析系统和环境
  const system = matches?.[1]?.toLowerCase() || 'work'; // 默认work端
  const env = matches?.[2]?.replace(/-/g, '') || 'prod'; // 去连字符，默认prod

  return {
    env, // 环境标识（如 prod/test/uat/dev/staging...）
    system, // 系统类型（boss/work）
    domain: hostname, // 完整域名
  };
};

/** 二次封装`window.open`方法 */
export const windowOpen = (p: {
  route: string;
  target?: '_blank' | '_self';
  params?: Record<string, string>;
}) => {
  const { route, target = '_blank', params } = p;
  const url = new URL(route, window.location.origin);
  if (params) {
    const searchParams = new URLSearchParams(params);
    url.search = searchParams.toString();
  }

  window.open(url.toString(), target);
};
