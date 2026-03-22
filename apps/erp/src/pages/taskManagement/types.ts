import {
  enumToOptions,
  TaskManagementModule,
  TaskModuleExecStatus,
} from '@slt/utils';

export const taskStatusClassMap = {
  [TaskModuleExecStatus['进行中']]: 'warning',
  [TaskModuleExecStatus['已完成']]: 'success',
  [TaskModuleExecStatus['执行失败']]: 'error',
};
