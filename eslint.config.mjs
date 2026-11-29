// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import js from "@eslint/js";
import prettier from "eslint-config-prettier/flat";
import reactHooks from "eslint-plugin-react-hooks";
import storybook from "eslint-plugin-storybook";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores(["dist/", "artifacts/", "storybook-static/"]),
  {
    files: ["**/*.{js,cjs,mjs,ts,cts,mts,tsx}"],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    rules: {
      "no-var": "error",
      "prefer-const": "error",
      "no-restricted-syntax": [
        "error",
        {
          selector: "VariableDeclaration[kind='let']",
          message: "変数の宣言には const を使ってください。",
        },
        {
          selector: [
            "FunctionDeclaration",
            "TSDeclareFunction",
            "FunctionExpression:not(MethodDefinition > *, Property[method=true] > *, Property[kind!='init'] > *)",
          ].join(", "),
          message: "アロー関数を使い、名前付きの関数は const に代入してください。",
        },
      ],
    },
  },
  {
    files: ["ui/**/*.{ts,tsx}"],
    extends: [reactHooks.configs.flat.recommended],
  },
  storybook.configs["flat/recommended"],
  prettier,
);
