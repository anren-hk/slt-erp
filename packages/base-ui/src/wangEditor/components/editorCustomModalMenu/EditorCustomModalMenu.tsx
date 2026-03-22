import { createRoot } from 'react-dom/client';
import type { IDomEditor } from '@wangeditor/editor';

/**
 * @name 编辑器自定义弹窗的menu类-本质为编辑器的buttonMenu
 * @description 自定义弹窗组件需继承此类
 */
export class EditorCustomModalMenu {
  id = `modal-${Math.random().toString(36).slice(2)}`;
  title?: string;
  iconSvg?: string;
  tag: string;
  $ele: HTMLDivElement;
  $root: any;
  // ifInit = false;
  controlShow: (i: boolean) => void = Function.prototype as any;

  constructor() {
    this.tag = 'button';
    this.$ele = document.createElement('div');
    this.$ele.id = this.id;
    document.body.appendChild(this.$ele);
    this.$root = createRoot(this.$ele!);
  }

  // 自定义弹窗组件渲染后执行此函数
  modalInit = (method: (value: boolean) => void) => {
    // 这里把控制react的方法透出
    this.controlShow = method;
  };

  // 菜单是否需要激活，用不到则返回 false
  isActive(editor: IDomEditor) {
    return false;
  }

  // 菜单是否需要禁用，用不到则返回 false
  isDisabled(editor: IDomEditor) {
    return false;
  }

  // 点击菜单项时触发的函数
  exec(editor: IDomEditor, value: React.ReactNode) {
    // 渲染弹窗节点, 弹窗渲染后执行modalInit
    this.$root.render(value);
    // setTimeout防止自定义弹窗组件未执行完modalInit时controlShow无内容

    setTimeout(() => {
      // 点击展示弹窗
      this.controlShow(true);
    }, 300);
  }
}
