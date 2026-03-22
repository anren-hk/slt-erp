import React, { cloneElement, memo, useRef } from 'react';
import { Input, EllipsisOutlined } from '@slt/base-ui';
import { useStyles } from './styles';
import type { InputMoreProps } from './interface';
/***
 * @module 输入框附带弹窗组件
 * @description 输入框附带弹窗组件，可以用于输入框后面跟着...这种，传入modal即可，内部自动重写trigger， 输入框enter弹出弹窗等事件
 * @param {InputMoreProps} props
 * @param {InputProps} props.inputProps - 输入框的props
 * @param {string[]} props.value - 输入框的值
 * @param {React.ReactNode} props.modalContent - 弹窗内容
 * @param {Function} props.onMoreClick - 点击更多按钮的回调
 * @param {Function} props.onEnter - 输入框enter的回调
 * @param {boolean} props.showConfig - 是否显示配置
 */

export const InputMore: React.FC<InputMoreProps> = (props) => {
  const {
    inputProps,
    value,
    modalContent,
    onMoreClick,
    onEnter,
    showConfig = true,
  } = props;

  const { styles } = useStyles();
  const suffixRef = useRef<HTMLDivElement>(null);

  // 处理触发器点击事件
  const handleTriggerClick = () => {
    onMoreClick?.();
  };

  // 处理回车事件
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      // 通过DOM操作触发trigger的点击事件
      /***TODO: 这里是不是有问题？暂时还没发现 */
      const triggerDom = suffixRef.current
        ?.firstElementChild as HTMLElement | null;
      triggerDom?.click();
      onEnter?.();
    }
  };

  // 克隆并重写一下这个trigger
  const triggerElement = modalContent ? (
    cloneElement(modalContent() as React.ReactElement, {
      ...(modalContent() as React.ReactElement).props,
      /***TODO: 这里如果有props还没测试 */
      trigger: <EllipsisOutlined className={styles.suffix} />,
    })
  ) : (
    /***TODO: 这里还没实现 */
    <EllipsisOutlined onClick={handleTriggerClick} />
  );
  return (
    <Input
      placeholder={inputProps?.placeholder || '请选择'}
      value={value}
      type="text"
      className={styles.input}
      onKeyDown={handleKeyDown}
      addonAfter={
        showConfig ? <div ref={suffixRef}>{triggerElement}</div> : null
      }
      {...inputProps}
    />
  );
};

export default memo(InputMore);
