import { create } from 'zustand';
import type { UserInfo } from './type';

export const useUserinfoStore = create<{
  userinfo: Partial<UserInfo>;
  saveUserinfo: (userinfo: Partial<UserInfo>) => void;
}>((set) => {
  return {
    userinfo: {},
    saveUserinfo: (userinfo) => set(() => ({ userinfo })),
  };
});
