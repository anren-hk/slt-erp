import { createMergeRequest } from './utils';

export const runMR = async (p?: {
  targetBranch?: string;
  removeBranch?: boolean;
}) => {
  const { targetBranch = 'main', removeBranch = false } = p ?? {};
  await createMergeRequest(targetBranch, removeBranch);
};

runMR({
  targetBranch: process.argv[3],
  removeBranch: true,
});
