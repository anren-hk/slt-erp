import { describe, expect, test } from '@jest/globals';
import { parseSourceAnswer } from '../src/biz';

/**最普通的quill编辑器保存内容 */
const sourceAnswer = JSON.stringify({
  ops: [{ insert: 'sample' }],
});

/**带有图片的quill编辑器保存数据 */
const sourceAnswerWithImg = JSON.stringify({
  ops: [
    {
      attributes: { width: '321' },
      insert: {
        image: {
          src: 'https://cdn12.bookln.cn/camera_correct/daily/1502113_1707188259628_1_321_261.jpg',
          width: '321',
        },
      },
    },
    { insert: '\n' },
  ],
});

/**带有加粗文本的quill编辑器保存数据 */
const sourceAnswerWithBold = JSON.stringify({
  ops: [
    {
      attributes: { bold: true },
      insert: 'bold',
    },
  ],
});

/**带有斜体文本的quill编辑器保存数据 */
const sourceAnswerWithItalic = JSON.stringify({
  ops: [
    {
      attributes: { italic: true },
      insert: 'italic',
    },
  ],
});

/**带有下划线文本的quill编辑器保存数据 */
const sourceAnswerWithUnderline = JSON.stringify({
  ops: [
    {
      attributes: { underline: true },
      insert: 'underline',
    },
  ],
});

/**带有上标文本的quill编辑器保存数据 */
const sourceAnswerWithSuper = JSON.stringify({
  ops: [
    {
      attributes: { script: 'super' },
      insert: 'super',
    },
  ],
});

/**带有下标文本的quill编辑器保存数据 */
const sourceAnswerWithSub = JSON.stringify({
  ops: [
    {
      attributes: { script: 'sub' },
      insert: 'sub',
    },
  ],
});

/**带有混合文本的quill编辑器保存数据 */
const sourceAnswerWithMix = JSON.stringify({
  ops: [
    {
      attributes: { script: 'sub', bold: true, italic: true, underline: true },
      insert: 'mixSub',
    },
  ],
});

/**带latex表达式的quill编辑器保存数据 */
const sourceAnswerWithLatex = JSON.stringify({
  ops: [
    {
      insert: {
        KatexFormulaBlot: {
          id: 'blot-717c2b10-c4bd-11ee-ac77-5b61b2f62890',
          data: { metaData: '\\frac{2}{3}' },
        },
      },
    },
    { insert: '\n' },
  ],
});

describe('判断传入值内容，返回转换后的HTML字符串: parseSourceAnswer', () => {
  test('传入最普通的sourceAnswer', () => {
    expect(parseSourceAnswer(sourceAnswer)).toBe(`<span>sample</span>`);
  });

  test('传入带图片的sourceAnswer', () => {
    expect(parseSourceAnswer(sourceAnswerWithImg)).toBe(
      `<img class='max-w-full' src="https://cdn12.bookln.cn/camera_correct/daily/1502113_1707188259628_1_321_261.jpg" width=321 alt="加载失败"><br/>`,
    );
  });

  test('传入带加粗文本的sourceAnswer', () => {
    expect(parseSourceAnswer(sourceAnswerWithBold)).toBe(
      `<strong><span>bold</span></strong>`,
    );
  });

  test('传入带斜体文本的sourceAnswer', () => {
    expect(parseSourceAnswer(sourceAnswerWithItalic)).toBe(
      `<em><span>italic</span></em>`,
    );
  });

  test('传入带下划线文本的sourceAnswer', () => {
    expect(parseSourceAnswer(sourceAnswerWithUnderline)).toBe(
      `<u><span>underline</span></u>`,
    );
  });

  test('传入带上标文本的sourceAnswer', () => {
    expect(parseSourceAnswer(sourceAnswerWithSuper)).toBe(
      `<sup><span>super</span></sup>`,
    );
  });

  test('传入带下标文本的sourceAnswer', () => {
    expect(parseSourceAnswer(sourceAnswerWithSub)).toBe(
      `<sub><span>sub</span></sub>`,
    );
  });

  test('传入带混合文本的sourceAnswer', () => {
    expect(parseSourceAnswer(sourceAnswerWithMix)).toBe(
      `<sub><strong><em><u><span>mixSub</span></u></em></strong></sub>`,
    );
  });

  test('传入带latex文本的sourceAnswer', () => {
    expect(parseSourceAnswer(sourceAnswerWithLatex)).toBe(
      `<span class="katex"><span class="katex-html" aria-hidden="true"><span class="base"><span class="strut" style="height:1.1901em;vertical-align:-0.345em;"></span><span class="mord"><span class="mopen nulldelimiter"></span><span class="mfrac"><span class="vlist-t vlist-t2"><span class="vlist-r"><span class="vlist" style="height:0.8451em;"><span style="top:-2.655em;"><span class="pstrut" style="height:3em;"></span><span class="sizing reset-size6 size3 mtight"><span class="mord mtight"><span class="mord mtight">3</span></span></span></span><span style="top:-3.23em;"><span class="pstrut" style="height:3em;"></span><span class="frac-line" style="border-bottom-width:0.04em;"></span></span><span style="top:-3.394em;"><span class="pstrut" style="height:3em;"></span><span class="sizing reset-size6 size3 mtight"><span class="mord mtight"><span class="mord mtight">2</span></span></span></span></span><span class="vlist-s">​</span></span><span class="vlist-r"><span class="vlist" style="height:0.345em;"><span></span></span></span></span></span><span class="mclose nulldelimiter"></span></span></span></span></span><br/>`,
    );
  });
});
