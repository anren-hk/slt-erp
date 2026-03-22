/**
 * 生成 tab 容器的 id，用于 Modal 挂载
 * @param pageId
 * @returns tabId | undefined
 */
export function genTabContainerId(pageId: string | number | undefined) {
  return pageId ? `tab-container-${pageId}` : undefined;
}
