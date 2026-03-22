// 检查JPG、PNG等字符串，必须全部大写
// png comment
const jpg = 'jpg';
const slash_jpg = '/jpg';
const cdr = '.cdr';
const with_png = 'This is a hh.png. hh file';
const png_file = 'This-is-a-file.png';
const hint = '支持上传 jpg、JPEG、PNG、TIF、BMP 格式的图片大小不超过2MB';
console.log('支持上传jpg、JPEG、PNG、TIF、BMP 格式的图片大小不超过2MB');

// 检查typo
const login = '我来我来我来我来我来我来我来登陆我来我来我来我来我我来一下~';
const snippet = '我是我是我是我是我是字符哈哈哈哈哈哈哈哈哈哈哈哈哈~';

// 限制中文感叹号
// 注释中的感叹号！
const exc1 = '吃了吗！';
const exc2 = '！吃了吗';
const exc3 = '没吃呢没吃呢没吃呢没吃呢没吃呢！没吃呢没吃呢没吃呢没吃呢没吃呢';
const exc4 = '吃了吗!';

// 限制中文模版错别字
export const template = () => {
  const textLiteral = `模板字符串中的${'模版'}错误字符`;
  const textTemplateElement = `${textLiteral}模版`;
  return (
    <div title={`${'模版'}模版错误字符串`}>
      <div title="模版">
        模版{textLiteral}
        模版
        {textTemplateElement}
      </div>
      <div>前后都带有模版的普通文案</div>
      模版
    </div>
  );
};
