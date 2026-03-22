import { type YTRequest } from '@slt/net';
import type { OmsPromptSoundGetParams } from './promptSound.interface';

/**获取提示音-base64 */
export const omsPromptSoundGet = (
  data: OmsPromptSoundGetParams,
): YTRequest<string> => {
  return {
    url: `/oms/prompt/sound/get`,
    data,
  };
};
