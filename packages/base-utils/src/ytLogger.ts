// TODO: cenfeng - 先注释掉，解决其他包编译失败问题
// import {
//   Config,
//   ILogger,
//   initLogger,
//   WebNPMAppState,
// } from '@yunti-private/logger-web-npm';

// export { ILogger };

// class WebAppState extends WebNPMAppState {
//   private readonly appId: string;

//   constructor(appId: string) {
//     super();
//     this.appId = appId;
//   }

//   getConfig(): Config {
//     return {
//       ...super.getConfig(),
//       appId: this.appId,
//     };
//   }

//   autoTrack(): boolean {
//     return true;
//   }
// }

// export const createYtLogger = (appId: string): ILogger => {
//   const appState = new WebAppState(appId);
//   return initLogger(appState);
// };
