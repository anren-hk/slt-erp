import { useMutation } from '@slt/net-query';
import { omsPromptSoundGet } from '@slt/services';
import { PromptToneEnum, base64ToBlob } from '@slt/utils';
import { useCallback, useEffect, useRef, useState } from 'react';

type PromptSoundsType = Record<PromptToneEnum, string | undefined>;
type Props = {
  audioId: string;
};

export const usePromptSounds = (props: Props) => {
  const { audioId } = props;
  const [promptSounds, setPromptSounds] = useState<PromptSoundsType>(); // 提示音频base64格式
  const audioRef = useRef<HTMLAudioElement>(null);

  const { mutate: getPromptSoundAsync } = useMutation(omsPromptSoundGet);

  // 播放提示音
  const onPlayPromptSound = useCallback(
    (type: PromptToneEnum) => {
      const base64Data = promptSounds?.[type];
      if (!base64Data) {
        return;
      }

      const audio = document.getElementById(audioId) as HTMLAudioElement;
      if (audio) {
        const blob = base64ToBlob(base64Data, 'mp3');
        audio.src = window.URL.createObjectURL(blob);
        audioRef.current?.play();
      }
    },
    [audioId, promptSounds],
  );

  // 提示音播放完毕
  const onAudioPlayEnded = useCallback(() => {
    const audio = document.getElementById(audioId) as HTMLAudioElement;
    if (audio) {
      audio.src = '';
    }
  }, [audioId]);

  // 获取提示音音频base64编码
  const handleGetPromptSounds = useCallback(async () => {
    const resList = await Promise.all([
      getPromptSoundAsync({ type: PromptToneEnum['失败'] }),
      getPromptSoundAsync({ type: PromptToneEnum['叮叮'] }),
      getPromptSoundAsync({ type: PromptToneEnum['通过'] }),
      getPromptSoundAsync({ type: PromptToneEnum['扫描商品'] }),
    ]);
    if (resList.every((r) => r.success)) {
      setPromptSounds({
        [PromptToneEnum['失败']]: resList[0].data,
        [PromptToneEnum['叮叮']]: resList[1].data,
        [PromptToneEnum['通过']]: resList[2].data,
        [PromptToneEnum['扫描商品']]: resList[3].data,
      });
    }
  }, [getPromptSoundAsync]);

  useEffect(() => {
    handleGetPromptSounds();
  }, [handleGetPromptSounds]);

  return {
    promptSounds,
    audioRef,
    onPlayPromptSound,
    onAudioPlayEnded,
  };
};
