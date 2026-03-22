import type { TipsInfoDTO } from './type';

/**默认称重通过提示音 */
export const defaultPromptSound = 3;

/**称重通过提示音 */
export const promptSoundOptions = [
  { label: '叮叮声', value: 2 },
  { label: '文本提示（通过）', value: defaultPromptSound },
];

export const defaultTipsInfo: TipsInfoDTO = {
  theme: 'default',
  text: '-',
};
