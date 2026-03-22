import React from 'react';

interface IBeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

/**
 * React hook that returns the `beforeinstallprompt` event and a function to trigger it.
 */
export function useAddToHomeScreenPrompt(): {
  /**
   * 是否需要展示 PWA
   */
  showAddPWAIfNeeded: boolean;
  /**
   * 弹出 PWA 安装提示
   */
  promptToInstall: () => Promise<void>;
} {
  const [prompt, setPrompt] = React.useState<IBeforeInstallPromptEvent | null>(
    null,
  );
  // window.matchMedia('(display-mode: standalone)').matches 如果为 true，说明当前是 standalone 模式
  const [promptTriggered, setPromptTriggered] = React.useState(
    window.matchMedia('(display-mode: standalone)').matches,
  );

  const promptToInstall = async () => {
    if (prompt) {
      setPromptTriggered(true);
      return prompt.prompt();
    }
    return Promise.reject(
      new Error(
        'Tried installing before browser sent "beforeinstallprompt" event',
      ),
    );
  };

  React.useEffect(() => {
    const ready = (e: IBeforeInstallPromptEvent) => {
      e.preventDefault();
      setPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', ready as any);

    return () => {
      window.removeEventListener('beforeinstallprompt', ready as any);
    };
  }, []);

  // 1.没有安装过 PWA
  // prompt 有值，如果 promptTriggered 为 false, 取反后，showAddPWAIfNeeded 为 true
  // 2.用户点击了安装 PWA
  // promptTriggered 被设置为 true，则 prompt 有值，并且 promptTriggered 为 true, 取反后，showAddPWAIfNeeded 为 false
  // 3.用户安装过 PWA
  // prompt 没有值，如果 promptTriggered 为 true, 取反后，showAddPWAIfNeeded 为 false
  // prompt 没有值，如果 promptTriggered 为 false, 取反后，showAddPWAIfNeeded 为 false
  return {
    showAddPWAIfNeeded: prompt !== null && !promptTriggered,
    promptToInstall,
  };
}
