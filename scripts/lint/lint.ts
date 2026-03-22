import { ESLint } from 'eslint';
import { readFileSync } from 'node:fs';
import { YAML } from 'zx';
import { teamMember } from '../mr/constants';
import { getGitLabApi, getGitLabProject } from '../mr/utils';

const groupWebhookUrl = `https://open.feishu.cn/open-apis/bot/v2/hook/e99942e3-fc32-4e67-9401-dd50121c79d3`;

/** 获取当前merge request提交者 */
const getMergeRequestAuthor = async () => {
  const gitlabApi = await getGitLabApi();
  const project = await getGitLabProject(gitlabApi);
  const mergeInfo = await gitlabApi.MergeRequests.show(
    project.id,
    +process.argv[2],
  );
  return mergeInfo.author;
};

/** 获取当前merge request变更的文件 */
const getMergeRequestDiffFiles = async () => {
  const gitlabApi = await getGitLabApi();
  const project = await getGitLabProject(gitlabApi);
  const mergeDiffs = await gitlabApi.MergeRequests.allDiffs(
    project.id,
    +process.argv[2],
  );
  // 仅检测pnpm-workspace包路径下的文件
  const filterArr = YAML.parse(
    readFileSync('./pnpm-workspace.yaml', 'utf-8'),
  ).packages.map((pkg) => pkg.replace('/**', ''));
  // console.log(
  //   '🐞🐞🐞 ==situ==> mergeDiffs',
  //   mergeDiffs.map((diff) => ({
  //     // diff: diff.diff,
  //     new_path: diff.new_path,
  //     old_path: diff.old_path,
  //     a_mode: diff.a_mode,
  //     b_mode: diff.b_mode,
  //     new_file: diff.new_file,
  //     renamed_file: diff.renamed_file,
  //     deleted_file: diff.deleted_file,
  //     generated_file: diff.generated_file,
  //   })),
  // );
  return mergeDiffs
    .filter((diff) => !diff.deleted_file) // 过滤掉删除的文件
    .map((diff) => diff.new_path)
    .filter((filePath) => filterArr.includes(filePath.split('/')[0]));
};

/** 创建eslint实例 */
function createESLintInstance() {
  /**
   * @see https://eslint.org/docs/latest/integrate/nodejs-api#-new-eslintoptions
   */
  // return new ESLint({
  //   overrideConfigFile: true,
  //   overrideConfig: eslintConfig,
  //   // fix: true,
  // });
  return new ESLint();
}

/** eslint检查特定文件，并生成检查结果 */
async function lintAndFix(eslint: ESLint, filePaths: string[]) {
  try {
    const results = await eslint.lintFiles(filePaths);
    return results;
  } catch (err) {
    // eslint执行报错了，发消息到群里面
    fetch(groupWebhookUrl, {
      method: 'POST',
      body: JSON.stringify({
        msg_type: 'text',
        content: {
          // 艾特司图
          text: `<at user_id=\"7296396590766587932\"></at>，当前合并(https://sltgitlab.yuntim.com/web/erp/-/merge_requests/${process.argv[2]}) eslint校验执行报错了`,
        },
      }),
    })
      .catch((er) => {
        console.log(er);
      })
      .finally(() => {
        throw new Error(err);
      });
  }
}

async function handleLintResults(results: ESLint.LintResult[]) {
  // 暂时仅统计errorCount
  const problems = results.reduce((acc, result) => acc + result.errorCount, 0);
  if (problems > 0) {
    const authorId = (await getMergeRequestAuthor()).id;
    const member = teamMember.find((m) => m.gitlabId === authorId);
    // 发飞书通知，艾特对应的人，输出报错的文件及位置等
    // 文件名
    // 第几行几列报错
    // 第几行几列报错
    const resStringArr = results.reduce<string[]>((acc, item) => {
      if (item?.errorCount > 0) {
        // 先输出文件路径
        acc.push(`❌ ${item.filePath}`);
        // https://eslint.org/docs/latest/integrate/nodejs-api#-lintmessage-type
        // 1 means warning and 2 means error.
        item.messages
          .filter((mm) => mm.severity === 2) // 仅保留报错的
          .map((msg) => {
            // 再输出对应的行数列数及具体报错
            acc.push(
              `-  ${msg.ruleId}: ${msg.message} ${msg.line}:${msg.column}`,
            );
          });
      }
      return acc;
    }, []);
    if (member?.feishuId) {
      fetch(groupWebhookUrl, {
        method: 'POST',
        body: JSON.stringify({
          msg_type: 'text',
          content: {
            text: `<at user_id=\"${member.feishuId}\"></at>，当前合并(https://sltgitlab.yuntim.com/web/erp/-/merge_requests/${process.argv[2]}) eslint校验未通过，共${problems}处报错，请检查\n${resStringArr.join('\n')}`,
          },
        }),
        // body: JSON.stringify({
        //   msg_type: 'post',
        //   content: {
        //     post: {
        //       zh_cn: {
        //         title: '',
        //         content: [
        //           [
        //             {
        //               tag: 'text',
        //               text: '',
        //             },
        //             {
        //               tag: 'a',
        //               text: '链接',
        //               href: '',
        //             },
        //           ],
        //         ],
        //       },
        //     },
        //   },
        // }),
      })
        .catch((err) => {
          //
          console.log(err);
        })
        .finally(() => {
          throw new Error('有eslint报错，请检查');
        });
    } else {
      console.log(resStringArr);
      throw new Error('有eslint报错，请检查');
    }
  } else {
    console.log('✅✅✅ eslint 校验通过。');
    fetch(groupWebhookUrl, {
      method: 'POST',
      body: JSON.stringify({
        msg_type: 'text',
        content: {
          text: `✅✅✅ 当前合并(https://sltgitlab.yuntim.com/web/erp/-/merge_requests/${process.argv[2]}) eslint校验通过。`,
        },
      }),
    }).catch((err) => {
      //
      console.log(err);
    });
  }
  return results;
}

async function lintFiles(filePaths: string[]) {
  const eslint = createESLintInstance();
  const results = await lintAndFix(eslint, filePaths);
  if (results) {
    handleLintResults(results);
  }
}

/** 获取merge request变更文件并用eslint检查 */
const main = async () => {
  const files = await getMergeRequestDiffFiles();
  console.log('当前需要校验的文件：', files);
  if (Array.isArray(files) && files.length > 0) {
    lintFiles(files);
  } else {
    console.log('✅ 暂无需要检测的文件');
  }
};

main();
