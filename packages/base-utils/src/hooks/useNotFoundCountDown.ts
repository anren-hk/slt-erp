import { useEffect, useRef, useState } from 'react';

const OneThousandMiliseconds = 1000;

/**
 * 默认的倒计时时长
 */
export const defaultDuration = 5;

/**
 * 页面不存在倒计时逻辑
 * @param param
 * @param param.duration 倒计时时长，单位秒，默认 5 秒
 * @param param.onTimeElapsed 倒计时结束回调
 * @returns remainSeconds 剩余时长
 * @example
 * const [remainSeconds] = useNotFoundCountDown({
 *  duration: 5,
 *  onTimeElapsed: () => {
 *  navigate('/');
 *  },
 * });
 */
export const useNotFoundCountDown = (param: {
  /**
   * 倒计时时长，单位秒
   */
  duration?: number;
  /**
   * 倒计时结束回调
   */
  onTimeElapsed: () => void;
}) => {
  const { duration, onTimeElapsed } = param;
  const remainSecondsRef = useRef<number>(duration ?? defaultDuration);
  const [remainSeconds, setRemainSeconds] = useState(
    duration ?? defaultDuration,
  );
  const timerRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    remainSecondsRef.current = remainSeconds;
  }, [remainSeconds]);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setRemainSeconds((prev) => prev - 1);
      if (remainSecondsRef.current === 1) {
        onTimeElapsed();
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      }
    }, OneThousandMiliseconds);
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [duration, onTimeElapsed]);

  return [remainSeconds];
};
