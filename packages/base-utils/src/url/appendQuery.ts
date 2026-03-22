/**
 * 在 url 上拼接 query
 * @example
 * 1.正常情况
 * ```typescript
 * appendQuery('https://www.baidu.com', { a: 1, b: 2 }) // https://www.baidu.com?a=1&b=2
 * ```
 * 2.url 上已有 query
 * ```typescript
 * appendQuery('https://www.baidu.com?a=1', { b: 2 }) // https://www.baidu.com?a=1&b=2
 * ```
 * 3.url 上已有 query，且 searchParams 中的 key 和 url 上 query 的 key 同名，默认 searchParams 中的 value 会覆盖 url 上 query 的 value
 * ```typescript
 * appendQuery('https://www.baidu.com?a=1', { a: 2 }) // https://www.baidu.com?a=2
 * ```
 * 4.searchParams 中有 value 为 undefined，则会被忽略
 * ```typescript
 * appendQuery('https://www.baidu.com', { a: 1, b: undefined }) // https://www.baidu.com?a=1
 * ```
 * 5.如果 url 上有 filename，但是没有 download:true,则会自动添加上
 * ```typescript
 * appendQuery('https://www.baidu.com/123.png', { filename: 456 }) // https://www.baidu.com/123.png?filename=456.png&download=true
 * ```
 * @param url 原始 url
 * @param searchParams searchParams 对象，键值对形式
 * @returns
 */
// export const appendQuery = (
//   /**
//    * 原始 url
//    */
//   url: string,
//   /**
//    * query 对象，键值对形式
//    */
//   searchParams: Record<string, string | number | undefined>,
// ): string => {
//   // Suggestion 3: Use a guard clause to return early if 'filename' is not in 'searchParams'
//   if (!('filename' in searchParams)) {
//     return innerAppendQuery(url, searchParams);
//   }

//   let filenameValue = searchParams['filename'];
//   // Suggestion 2: Check the type of 'searchParams['filename']' directly
//   if (filenameValue == undefined) {
//     // 即使 filenameValue 为 undefined，也走 innerAppendQuery，因为 innerAppendQuery 内部会过滤掉 filename 为 undefined
//     return innerAppendQuery(url, searchParams);
//   }

//   filenameValue = filenameValue.toString();

//   const fileExtension = getFileExtensionFromUrl(url);
//   if (fileExtension) {
//     const fileExtensionInFileName = getFileExtensionFromFileName(filenameValue);
//     // 如果 filename 上有后缀，则应该以资源的后缀为准？
//     if (fileExtensionInFileName) {
//       const fileNameExcludeExtension = filenameValue.replace(
//         `.${fileExtensionInFileName}`,
//         '',
//       );
//       searchParams['filename'] = `${fileNameExcludeExtension}.${fileExtension}`;
//     } else {
//       searchParams['filename'] = `${filenameValue}.${fileExtension}`;
//     }
//   }

//   // 如果有 filename，但是没有 download，则手动设置一下
//   const downloadValue = searchParams['download'];
//   if (!('download' in searchParams) || downloadValue === undefined) {
//     searchParams['download'] = 'true';
//   }

//   // Suggestion 4: Use a regular expression to check for the presence of a comma
//   const commaRegex = /,/;
//   if (commaRegex.test(filenameValue?.toString() ?? '')) {
//     return innerAppendQuery(url, searchParams);
//   }

//   // Suggestion 1: Use 'Object.entries(searchParams)' to iterate over the object
//   const queryString = Object.entries(searchParams)
//     .filter(([key, value]) => value !== undefined)
//     .map(([key, value]) => `${key}=${value}`)
//     .join('&');
//   return `${url}?${queryString}`;
// };

/**
 * 在 url 上拼接 query
 * @example
 * 1.正常情况
 * ```typescript
 * appendQuery('https://www.baidu.com', { a: 1, b: 2 }) // https://www.baidu.com?a=1&b=2
 * ```
 * 2.url 上已有 query
 * ```typescript
 * appendQuery('https://www.baidu.com?a=1', { b: 2 }) // https://www.baidu.com?a=1&b=2
 * ```
 * 3.url 上已有 query，且 searchParams 中的 key 和 url 上 query 的 key 同名，默认 searchParams 中的 value 会覆盖 url 上 query 的 value
 * ```typescript
 * appendQuery('https://www.baidu.com?a=1', { a: 2 }) // https://www.baidu.com?a=2
 * ```
 * 4.searchParams 中有 value 为 undefined，则会被忽略
 * ```typescript
 * appendQuery('https://www.baidu.com', { a: 1, b: undefined }) // https://www.baidu.com?a=1
 * ```
 * @param url 原始 url
 * @param searchParams searchParams 对象，键值对形式
 * @param urlEncode 是否需要对 searchParams 中键值进行 urlEncode，默认不开启
 * @returns
 */
export const appendQuery = (
  url: string,
  searchParams: Record<string, string | number | undefined>,
  urlEncode = false,
): string | undefined => {
  try {
    const urlObj = new URL(url);
    Object.entries(searchParams).forEach(([key, value]) => {
      if (value !== undefined) {
        if (urlEncode) {
          urlObj.searchParams.set(key, encodeURIComponent(value.toString()));
        } else {
          urlObj.searchParams.set(key, value.toString());
        }
      }
    });
    return urlObj.toString();
  } catch (error) {
    console.error('Invalid URL:', error);
    return undefined;
  }
};
