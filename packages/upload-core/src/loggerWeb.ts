export interface ISpecificParam {
  page: string;
}

export interface YTResponse {
  data: {
    result: string;
  };
  success: boolean;
  msg: string;
}

export declare enum Env {
  daily = 'daily',
  prepub = 'prepub',
  product = 'product',
}

export declare enum AppType {
  iOS = '1',
  android = '2',
  wap = '3',
  winTeacher = '8',
  winStudent = '9',
  macTeacher = '10',
  macStudent = '11',
  unknown = '0',
}
export declare enum LoggerPlatform {
  app = '1',
  h5 = '3',
  desktop = '8',
}

export declare enum NetType {
  unknown = '0',
  _2g = '1',
  _3g = '2',
  _4g = '3',
  wifi = '4',
  none = '5',
}

export interface EventParam {
  code: string;
  app_id: string;
  app_type: AppType;
  platform: LoggerPlatform;
  app_vid: string;
  user_id: string;
  trace_id: string;
  page: string;
  param: string;
  user_agent: string;
  detail: string;
  env: Env;
  current_time: string;
  url?: string;
  device_id: string;
  channel: string;
}

export interface DeviceParam {
  trace_id: string;
  app_id: string;
  app_type: AppType;
  user_id: string;
  device: string;
  network_type: NetType;
  device_width: string;
  device_height: string;
  os_name: string;
  os_version: string;
  language: string;
  manufacturer: string;
  device_model: string;
  device_brand: string;
  device_id: string;
  channel: string;
}

export interface ILogger {
  log(
    code: string,
    eventParam?: object,
    pageParam?: object,
    specificParam?: Partial<ISpecificParam>,
  ): Promise<YTResponse>;
  logDevice(): Promise<YTResponse>;
  startStats(pageKey: string): void;
  endStats(pageKey: string, url?: string): Promise<YTResponse>;
  traceId(): string;
  deviceId(): string;
  getEventParam(data: {
    code: string;
    eventParam?: object;
    pageParam?: object;
    specificParam?: Partial<ISpecificParam>;
  }): EventParam;
  getDeviceParam(): Promise<DeviceParam>;
}
