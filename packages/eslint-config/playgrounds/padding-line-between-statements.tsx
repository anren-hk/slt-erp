// 安装ESLint插件后，配置fixOnSave
// 修改想要测试的表达式，在表达式之间随意加减空白行，随后保存，查看效果

/* 测试import和export前后的表达式  */
/// <reference types="react" />
import { createRef, useCallback, useEffect } from 'react';

interface ITest {}

export { ITest };
/* end */

/* 测试cjs-import, cjs-export */
const express = require('express');
const app = express();
const fs = require('fs');
app.use(express.static('public'));

app.use(express.static('public'));

module.exports = 0;

app.use(express.static('public'));

/* end */

/* 测试函数之间的换行 */
const aArrow = () => {};

const bArrow = () => {};

function aFunc() {}

function bFunc() {}

function myFunc(record: Record<string, unknown>) {
  /* 测试block-like表达式之间的换行 */
  const { status } = record;
  if (status === undefined) {
    return undefined;
  }

  const curStatus = Number('0');
  let statusText = '';

  const { interactiveType, code, id } = record;
  const actionProps = {
    id,
    interactiveType,
    typeCode: code,
    reload: 1,
  };

  switch (curStatus) {
    case 0: {
      statusText = '正常';
      break;
    }
    case 1: {
      statusText = '停用';
      break;
    }
    default: {
      return undefined;
    }
  }

  const inlineArrow = () => {};

  let imgWidth, imgHeight: number;
  try {
    const { width, height } = await getImageSize(item.url);
  } catch {
    // default dimension
    imgWidth = 30;
    imgHeight = 30;
  }

  const hello = 'hello';
  const world = 'world';

  const dataflow = promise
    .then(() => console.log('HelloWorld'))
    .then(() => console.log('HelloWorld'))
    .then(() => console.log('HelloWorld'));
  /* end */
  return statusText;
}
/* end */

const PaddingTest = () => {
  /* 无声明keyword且不为}结尾的hook，暂时没办法 */
  useEffect(() => {}, []);
  useEffect(() => {}, []);
  /* end */

  /* 测试有声明keyword（一般为const）的多行hook（单行暂时也没办法） */
  const aCallback = useCallback(() => {
    console.log('123');
    console.log('456');
  }, []);

  const ref = createRef();

  const bCallback = useCallback(() => {
    console.log('123');
    console.log('456');
  }, []);

  const aOneLineCallback = useCallback(() => {}, []);
  const bOneLineCallback = useCallback(() => {}, []);
  /* end */
};
