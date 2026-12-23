import { getIssue, getIssueComments } from "./github-octokit/issue";
const res = await getIssue("octocat/Spoon-Knife", 1);
console.log(res.comments);


