import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["js/*.min.js", "js/jquery.*.js", "node_modules/**"] },
  js.configs.recommended,
  {
    files: ["js/main.js"],
    languageOptions: {
      ecmaVersion: 2015,
      sourceType: "script",
      globals: { ...globals.browser, $: "readonly", jQuery: "readonly" }
    },
    rules: {
      "no-unused-vars": "error",
      "eqeqeq": "error",
      "no-var": "off",
      "strict": ["error", "function"]
    }
  }
];
