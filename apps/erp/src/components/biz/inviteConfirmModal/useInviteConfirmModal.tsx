import { useCallback, useState } from 'react';
import { useLocation } from 'react-router-dom';

export const useInviteConfirmModal = () => {
  /**是否已接受条款 */
  const [checked, setChecked] = useState(false);
  /** 是否有警告信息*/
  const [isRedColorTips, setIsRedColorTips] = useState(false);

  const { search } = useLocation();
  const searchParams = new URLSearchParams(search ?? '');
  const needReview = searchParams.get('needReview');

  const handleAcceptCheck = useCallback((val: boolean) => {
    setChecked(val);
  }, []);

  const handleRedColorTips = useCallback((val: boolean) => {
    setIsRedColorTips(val);
  }, []);

  return {
    checked,
    needReview,
    isRedColorTips,
    handleAcceptCheck,
    handleRedColorTips,
  };
};
