import { isMac, isWechat } from './device';

/**
 * 复制文本到剪切板 兼容web、iOS、安卓
 * @param text 待复制内容
 */
export async function copyToClipboard(text: string | null): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text || '');
      // 仅在执行成功时返回
      return;
    } catch (err) {
      console.error(
        err ??
          new DOMException('The request is not allowed', 'NotAllowedError'),
      );
    }
  }

  if (isWechat()) {
    // 企业微信 使用企业微信系统提供API进行复制
    // 注意⚠️ 使用以下企业微信API:
    // 需在window.wx?.agentConfig配置时，在【jsApiList】中注册`setClipboardData`
    try {
      window.wx?.setClipboardData({
        data: text,
        success: function (res: any) {
          console.log(`res===`, res);
        },
      });
    } catch (error) {
      console.error(
        error ?? new DOMException('window.wx?.setClipboardData fail'),
      );
    }
    return;
  }

  const span = document.createElement('span');
  span.textContent = text;

  span.style.whiteSpace = 'pre';

  document.body.appendChild(span);

  const selection = window.getSelection();
  const range = window.document.createRange();
  selection?.removeAllRanges();
  range.selectNode(span);
  selection?.addRange(range);

  let success = false;
  try {
    success = window.document.execCommand('copy');
  } catch (err) {
    // eslint-disable-next-line
    console.log('error', err);
  }

  selection?.removeAllRanges();
  window.document.body.removeChild(span);

  return success
    ? Promise.resolve()
    : Promise.reject(
        new DOMException('The request is not allowed', 'NotAllowedError'),
      );
}
