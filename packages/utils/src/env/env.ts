export enum Env {
  /** 本地 */
  Local = 'local',
  /** 开发 */
  Dev = 'dev',
  /** 测试 */
  Test = 'test',
  /** user acceptance testing */
  Uat = 'uat',
  /** 生产 */
  Production = 'production',
}

const localEnvParts = ['localhost', '192.169', '192.168', '127.0.0.1'];

export interface IEnv {
  isLocal(): boolean;
  isDev(): boolean;
  isTest(): boolean;
  isUat(): boolean;
  isProduction(): boolean;

  getEnv(): Env;
}

const WebEnvImpl = class WebEnvImpl implements IEnv {
  private devStr = '-dev';
  private testStr = '-test';
  private uatStr = '-uat';

  getEnv() {
    const { hostname } = window.location;
    const isLocal = localEnvParts.some((env) => hostname.includes(env));
    if (isLocal) {
      // 本地返回daily环境后缀
      return Env.Local;
    } else if (hostname.includes(this.devStr)) {
      return Env.Dev;
    } else if (hostname.includes(this.testStr)) {
      return Env.Test;
    } else if (hostname.includes(this.uatStr)) {
      return Env.Uat;
    } else {
      return Env.Production;
    }
  }

  isLocal() {
    return this.getEnv() === Env.Local;
  }

  isDev() {
    return this.getEnv() === Env.Dev;
  }

  isTest() {
    return this.getEnv() === Env.Test;
  }

  isUat() {
    return this.getEnv() === Env.Uat;
  }

  isProduction() {
    return this.getEnv() === Env.Production;
  }
};

export const webEnv = new WebEnvImpl();
