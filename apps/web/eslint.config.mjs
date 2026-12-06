import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "public/sql-wasm/**",
      "next-env.d.ts",
    ],
  },
  {
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "cn",
              message:
                "Use `cn` from `@/lib/utils` (clsx + tailwind-merge), not the `cn` package.",
            },
          ],
        },
      ],
      "@next/next/no-html-link-for-pages": "error",
    },
  },
  {
    files: ["src/lib/db/**/*.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "ExportNamedDeclaration > FunctionDeclaration[id.name=/^use[A-Z]/]",
          message:
            "Do not export `use*` functions from lib/db — they are not React hooks.",
        },
        {
          selector:
            "ExportNamedDeclaration > VariableDeclaration > VariableDeclarator[id.name=/^use[A-Z]/] > ArrowFunctionExpression",
          message:
            "Do not export `use*` arrow functions from lib/db — they are not React hooks.",
        },
      ],
    },
  },
];

export default eslintConfig;