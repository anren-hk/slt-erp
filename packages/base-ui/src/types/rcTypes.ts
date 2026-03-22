/* 该文件存放antd底层组件`react-component`的各种类型定义（直接从仓库copy而来，避免安装rc库） */

export type ScrollPos = {
  left?: number;
  top?: number;
};

export type ScrollAlign = 'top' | 'bottom' | 'auto';

export type ScrollTarget =
  | {
      index: number;
      align?: ScrollAlign;
      offset?: number;
    }
  | {
      key: React.Key;
      align?: ScrollAlign;
      offset?: number;
    };

export type ScrollConfig = ScrollTarget | ScrollPos;

export type ScrollTo = (arg: number | ScrollConfig) => void;

/** 基础Select组件ref */
export type BaseSelectRef = {
  focus: (options?: FocusOptions) => void;
  blur: () => void;
  scrollTo: ScrollTo;
  nativeElement: HTMLElement;
};

export type RcTableReference = {
  nativeElement: HTMLDivElement;
  scrollTo: (config: ScrollConfig) => void;
};
