import type { YTRequest } from '@slt/net';
import type {
  BossDemandFeedbackAddParams,
  BossDemandFeedbackDTO,
  BossDemandFeedbackPageQueryParams,
} from './feedback.types';

export const bossDemandFeedbackPageQuery = (
  data?: BossDemandFeedbackPageQueryParams,
): YTRequest<BossDemandFeedbackDTO> => {
  return { url: '/boss/demand/feedback/page/query', data };
};

export const bossDemandFeedbackAdd = (
  data?: BossDemandFeedbackAddParams,
): YTRequest<boolean> => {
  return { url: '/boss/demand/feedback/add', data };
};

export const bossDemandFeedbackDemandModuleSelect = (): YTRequest<any> => {
  return {
    method: 'GET',
    url: '/boss/demand/feedback/demand/module/select',
    data: {},
  };
};
