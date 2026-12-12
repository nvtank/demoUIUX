import ts from 'typescript-eslint';
export default [
  {ignores:['**/dist/**','**/.expo/**','**/node_modules/**']},
  {files:['**/*.{ts,tsx,mjs}'],languageOptions:{parser:ts.parser,parserOptions:{ecmaFeatures:{jsx:true}}},
   plugins:{'@typescript-eslint':ts.plugin},
   rules:{'no-debugger':'error','no-dupe-keys':'error','no-dupe-args':'error','no-cond-assign':'error','no-unreachable':'error','no-async-promise-executor':'error','@typescript-eslint/no-non-null-asserted-optional-chain':'error'}}
];
