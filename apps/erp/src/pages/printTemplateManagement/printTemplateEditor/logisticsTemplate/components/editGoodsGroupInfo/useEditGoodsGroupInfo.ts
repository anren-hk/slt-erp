import { useCallback, useEffect, useRef, useState } from 'react';
import { Form, msgSuccess, msgWarn } from '@slt/base-ui';
import type { BasicFieldDTO } from '../../../types';
import { useLogisticsTemplateContext } from '../../context/PageContext';
import { controlTypeGroupName } from '../../../constants';
import { useMutation } from '@slt/net-query';
import { tmsLogisticsTemplatePrintConfigSave } from '@slt/services';

type FormValues = {
  /**相同规格编码的商品汇总打印 */
  summarySkuNum: boolean;
};

export const idValue = 'js_customAreaContent';

export const useEditGoodsGroupInfo = () => {
  const [visible, setVisible] = useState(false);
  const [currentText, setCurrentText] = useState<string | undefined>(undefined);

  const inputRef = useRef<HTMLDivElement | null>(null);

  const [form] = Form.useForm<FormValues>();

  /**更新商品明细配置项 */
  const { mutate: updateGoodsDetailPrintConfig, isMutating: loading } =
    useMutation(tmsLogisticsTemplatePrintConfigSave);

  const { templateFieldInfo, goodsGroupInfo, updateGoodsDetailInfo } =
    useLogisticsTemplateContext();
  const { goodsDetailInfo, goodsCustomField } = templateFieldInfo || {};

  /**获取当前光标处文本 */
  const getCursorText = (type: 'pre' | 'next') => {
    const selection = getSelection() as Selection;
    if (selection.rangeCount === 0) {
      return null;
    }

    const range = selection.getRangeAt(0);
    const startOffset =
      type === 'next' ? range.startOffset || 0 : range.startOffset - 1 || 0;

    const focusNode = selection.focusNode as Node;
    if (focusNode.nodeType === Node.TEXT_NODE) {
      const text = focusNode.textContent;
      return text?.charAt(startOffset);
    }

    return null;
  };

  // 查找光标附近的方括号对
  const findStartIdx = (text: string, cursorPos: number) => {
    let startPos = 0;
    // 向前查找起始方括号[
    for (let i = cursorPos; i >= 0; i--) {
      if (text[i] === '[') {
        startPos = i;
        break;
      }
    }
    return startPos;
  };

  /**光标位置插入文本 */
  const insertText = (text: string) => {
    if (text) {
      const selection = getSelection() as Selection;
      const range = selection.getRangeAt(0);
      range.deleteContents();
      const cursorPos = range.startOffset;
      const currentText = inputRef.current?.innerText || '';
      const newText = `${currentText.slice(0, cursorPos)}${text}${currentText.slice(cursorPos)}`;
      if (inputRef.current) {
        inputRef.current.textContent = newText;
        setCurrentText(newText);
      }

      //光标定位插入文本末尾
      inputRef.current?.focus();
      const newCursorPos = cursorPos + text?.length;
      const textNode = inputRef.current?.childNodes[0];
      if (textNode) {
        range.setStart(textNode, newCursorPos);
      }
    }
  };

  const handleAddItem = useCallback((isCover: boolean, obj: BasicFieldDTO) => {
    if (isCover) {
      /**推荐组合-直接覆盖 */
      if (inputRef.current) {
        inputRef.current.textContent = null;
        setCurrentText(undefined);
        inputRef.current?.focus();
        insertText(obj.label);
      }
    } else {
      /**商品明细-追加 */
      if (inputRef.current?.innerText?.indexOf(obj.label) !== -1) {
        msgWarn('该明细已存在');
        inputRef.current?.focus();
        return;
      }

      const selection = getSelection() as Selection;
      let focusNode = selection?.anchorNode;
      /**文本节点 */
      if (focusNode?.nodeType === Node.TEXT_NODE) {
        focusNode = focusNode?.parentElement;
      }

      const cursorText = getCursorText('next');
      /**光标定位至末尾:
       * 1、光标不在框内；
       * 2、光标没有定位在"["前面;
       */
      if (
        !(focusNode instanceof Element) ||
        focusNode?.getAttribute('id') !== idValue ||
        (cursorText && cursorText !== '[')
      ) {
        inputRef.current?.focus();
        const textNode = inputRef.current?.childNodes[0];
        if (textNode) {
          const textLen = inputRef.current?.innerText?.length;
          const range = selection.getRangeAt(0);
          range.setStart(textNode, textLen);
        }
      }

      insertText(obj.label);
    }
  }, []);

  /**删除 */
  const handleDeleteNode = useCallback(() => {
    const cursorText = getCursorText('pre');
    if (cursorText && cursorText === ']') {
      const selection = getSelection() as Selection;
      const range = selection.getRangeAt(0);
      const cursorPos = range.startOffset - 1;
      const textContent = inputRef.current?.innerText || '';
      // 查找光标附近方括号对的起始位置
      const startPos = findStartIdx(textContent, cursorPos);

      // 删除方括号及其内容
      const newText = `${textContent.slice(0, startPos)}${textContent.slice(cursorPos + 1)}`;
      if (inputRef.current) {
        inputRef.current.textContent = newText;
        setCurrentText(newText);
      }

      const textNode = inputRef.current?.childNodes[0];
      if (textNode) {
        const newCursorPos = cursorPos - (cursorPos - startPos);
        range.setStart(textNode, newCursorPos);
        // 光标开始和光标结束重叠
        range.collapse(true);
        // 清除选定对象的所有光标对象
        selection.removeAllRanges();
        // 插入新的光标对象
        selection.addRange(range);
      }
    }
  }, []);

  const onKeydown = useCallback(
    (e: KeyboardEvent) => {
      /**删除 */
      if (['Backspace', 'Delete'].includes(e.code)) {
        handleDeleteNode();
      }

      /**不允许录入任何字符，只允许方向键改变光标位置 */
      if (
        !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)
      ) {
        // e.returnValue = null;
        e.preventDefault();
      }
    },
    [handleDeleteNode],
  );

  const onInit = useCallback(() => {
    if (visible) {
      setTimeout(() => {
        inputRef?.current?.addEventListener('keydown', onKeydown);
      });
    } else {
      inputRef?.current?.removeEventListener('keydown', onKeydown);
    }
  }, [onKeydown, visible]);

  useEffect(() => {
    onInit();
  }, [onInit, visible]);

  const showModal = useCallback(() => {
    setVisible(true);
  }, []);

  const handleCancel = useCallback(() => {
    setVisible(false);
    setCurrentText(undefined);
    form.resetFields();
  }, [form]);

  const formatGoodsDetailInfo = useCallback(() => {
    const allFieldList = [
      ...(goodsDetailInfo?.fieldList || []),
      ...(goodsCustomField?.fieldList || []),
    ];
    const labelList = currentText?.split(/\[(.+?)\]/g).filter(Boolean);
    const fieldList = labelList?.map((label) => {
      return allFieldList?.find((item) => item.label === `[${label}]`);
    });

    return {
      label: currentText,
      value: controlTypeGroupName,
      fieldList,
    } as BasicFieldDTO;
  }, [currentText, goodsCustomField, goodsDetailInfo]);

  const handleOk = useCallback(() => {
    if (currentText) {
      void form.validateFields().then(async (values) => {
        const { summarySkuNum = false } = values;
        const currentGoodsDetailInfo = formatGoodsDetailInfo();
        const params = {
          printType: 1,
          configInfoDTO: {
            customAreaInfo: JSON.stringify(currentGoodsDetailInfo),
            summarySkuNum,
          },
        };
        const res = await updateGoodsDetailPrintConfig(params);
        if (res.success) {
          updateGoodsDetailInfo({
            ...currentGoodsDetailInfo,
            summarySkuNum,
          });
          void handleCancel();
          msgSuccess('保存成功');
        }
      });
    } else {
      msgWarn('请添加商品明细打印项');
    }
  }, [
    currentText,
    form,
    formatGoodsDetailInfo,
    handleCancel,
    updateGoodsDetailInfo,
    updateGoodsDetailPrintConfig,
  ]);

  /**判断商品明细是否已经添加 */
  const checkPrintItemIsAdded = useCallback((obj: BasicFieldDTO) => {
    const textContent = inputRef.current?.innerText || '';
    return textContent.indexOf(obj.label) !== -1;
  }, []);

  /**弹窗打开填充已设置的商品明细打印项 */
  const afterOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        form.setFieldsValue({
          summarySkuNum: goodsGroupInfo?.summarySkuNum || false,
        });

        if (inputRef.current && goodsGroupInfo?.label) {
          inputRef.current.textContent = goodsGroupInfo?.label;
          setCurrentText(goodsGroupInfo?.label);
        }
      }
    },
    [form, goodsGroupInfo?.label, goodsGroupInfo?.summarySkuNum],
  );

  /**中文输入法状态时限制录入 */
  const onInput = useCallback(() => {
    // const text = inputRef.current?.innerText || '';
    // const regex = /\[(.+?)\]/g;
    // const newText = text.match(regex)?.join('') || '';

    if (inputRef.current) {
      inputRef.current.textContent = currentText || '';
    }

    const selection = window.getSelection() as Selection;
    const range = selection.getRangeAt(0);
    const textNode = inputRef.current?.childNodes[0];
    if (textNode) {
      const textLen = currentText?.length || 0;
      range.setStart(textNode, textLen);
    }
  }, [currentText]);

  return {
    goodsDetailInfo,
    goodsCustomField,
    form,
    visible,
    inputRef,
    loading,
    showModal,
    handleOk,
    handleCancel,
    handleAddItem,
    onInput,
    checkPrintItemIsAdded,
    afterOpenChange,
  };
};
