import { atom, useAtom } from 'jotai';

const bool = atom<boolean>(false);

/**
 * 用于打开技术支持的全局弹框状态hook
 * @description 导出open状态值，setOpen修改open状态值方法
 */
export const useTechnologySupportOpened = () => {
  const [open, setOpen] = useAtom(bool);

  return {
    open,
    setOpen,
  };
};
