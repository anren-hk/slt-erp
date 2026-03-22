/**业务强关联utils */
import katex from 'katex';
import { province, city, area } from './region';

enum FontOperatorType {
  Super = 'super',
  Sub = 'sub',
}

export type SourceAnswerValue = Partial<{
  insert: string;
  attributes: {
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    script?: FontOperatorType;
  };
}>;

/**
 * @description 转换特殊字体格式-包含下划线、斜体、加粗和上下标
 * @param values 特殊字符对象
 * @returns 解析后的innerHTML字符串
 * @example
 * getDomFromAttributes({insert: 'test', attributes: {bold: true}})--> `<strong><span>test</span></strong>`
 * getDomFromAttributes({insert: 'test', attributes: {italic: true}})--> `<em><span>test</span></em>`
 * getDomFromAttributes({insert: 'test', attributes: {underline: true}})--> `<u><span>test</span></u>`
 * getDomFromAttributes({insert: 'test', attributes: {script: 'super'}})--> `<sup><span>test</span></sup>`
 * getDomFromAttributes({insert: 'test', attributes: {script: 'sub'}})--> `<sub><span>test</span></sub>`
 */
export const getDomFromAttributes = (values: SourceAnswerValue) => {
  const { attributes, insert = '' } = values;
  let result = `<span>${insert}</span>`;
  if (attributes?.underline) {
    result = `<u>${result}</u>`; // 下划线
  }
  if (attributes?.italic) {
    // 斜体文本
    result = `<em>${result}</em>`; // 斜体
  }
  if (attributes?.bold) {
    // 加粗文本
    result = `<strong>${result}</strong>`;
  }
  if (attributes?.script === FontOperatorType.Super) {
    result = `<sup>${result}</sup>`; // 上标
  }
  if (attributes?.script === FontOperatorType.Sub) {
    result = `<sub>${result}</sub>`; // 上标
  }
  return result;
};

/**
 * @description 解析quill编辑器保存内容(sourceAnswer结构)为HTML字符串，用于H5或页面展示
 * @param sourceAnswer JSON.stringify转换过后的quill数据保存结构，具体数据结构可参考quill的DeltaStatic类型
 * @returns 解析过后的HTML字符串，可直接设置为dangerouslySetInnerHTML直接使用
 */
export const parseSourceAnswer = (sourceAnswer = '[]') => {
  try {
    const answer = JSON.parse(sourceAnswer);
    const sourceCoords = answer.length ? answer : [answer];
    const sourceAnswerHTML = sourceCoords.reduce((acc: any, coord: any) => {
      const { ops = [] } = coord;
      ops.forEach((value: any) => {
        if (typeof value.insert === 'string' && value.insert !== '\n') {
          value.insert = value.insert.replace(/[\n]/g, '<br/>');
          acc.push(getDomFromAttributes(value));
        } else if (value.insert === '\n') {
          acc.push(`<br/>`);
        } else if (typeof value.insert !== 'string') {
          const { insert } = value;
          if (insert.KatexFormulaBlot) {
            acc.push(
              katex.renderToString(insert.KatexFormulaBlot.data.metaData, {
                output: 'html',
              }),
            );
          } else if (insert.image) {
            acc.push(
              `<img class='max-w-full' src="${insert.image?.src}" width=${
                insert.image?.width || 'auto'
              } alt="加载失败">`,
            );
          }
        }
      });
      return acc;
    }, []);
    return sourceAnswerHTML.join('');
  } catch {
    return sourceAnswer;
  }
};

/**
 * 格式化省市区/县
 * @param level  层级
 */
export const formatProvinceCityArea = (level = 3) => {
  const getChildren = (arr: any, callback?: (item: any) => void) => {
    const options = [];
    for (const item of arr) {
      const o = {
        value: item.name,
        label: item.name,
        code: item.id,
      };
      callback && callback(o);
      options.push(o);
    }
    return options;
  };

  const options = getChildren(province, (o) => {
    for (const cCode in city) {
      if (cCode === o.code) {
        o.children = getChildren(city[cCode as keyof typeof city], (c) => {
          if (level === 3) {
            for (const aCode in area) {
              if (aCode === c.code) {
                c.children = getChildren(area[aCode as keyof typeof area]);
              }
            }
          }
        });
      }
    }
  });
  return options;
};
