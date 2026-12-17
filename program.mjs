import { readFileSync } from "node:fs";
const calls = readFileSync("course/samples.txt", "utf8").trim().split(/\r?\n/);
export function program(l, index, solved = false) {
  let test = calls[index],
    p = test.lastIndexOf(";") + 1;
  let list = [206, 21, 141, 19, 160, 142, 234, 24, 23].includes(+l.no),
    tree = [94, 104, 226, 102, 98, 236, 101, 543, 199, 230].includes(+l.no);
  let method = solved
    ? l.answer
    : {
        155: "void push(int x) { /* 写入 */ }\nvoid pop() { /* 弹出 */ }\nint top() { throw new UnsupportedOperationException(); }\nint getMin() { throw new UnsupportedOperationException(); }",
        146: "void init(int capacity) { /* 初始化 */ }\nint get(int key) { throw new UnsupportedOperationException(); }\nvoid put(int key,int value) { /* 写入 */ }",
      }[l.no] ||
      l.starter.replace(
        "// 独立实现",
        "// 独立实现，替换下方语句\n    throw new UnsupportedOperationException();",
      );
  return `import java.util.*;

class Solution {
    ${method.replaceAll("\n", "\n    ")}
${
  list
    ? `
    static class ListNode {
        int val; ListNode next;
        ListNode(int x) { val=x; }
    }
    static ListNode chain(int... a) {
        ListNode n=null;
        for (int i=a.length-1;i>=0;i--) {
            var t=new ListNode(a[i]); t.next=n; n=t;
        }
        return n;
    }
`
    : tree
      ? `
    static class TreeNode {
        int val; TreeNode left,right;
    }
    static TreeNode t(int x,TreeNode... children) {
        var node=new TreeNode();
        node.val=x;
        if(children.length>0) {
            node.left=children[0]; node.right=children[1];
        }
        return node;
    }
`
      : ""
}
    public static void main(String[] args) {
        var s=new Solution();
        ${test.slice(0, p).replaceAll(";", ";\n        ")}if (!(${test.slice(p)}))
            throw new AssertionError("样例不符，比较手推过程与实际变量");
        System.out.println("示例符合预期，请另测边界");
    }
}`;
}
