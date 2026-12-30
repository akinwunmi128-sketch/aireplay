import {FlatCompat} from "@eslint/eslintrc";
const c=new FlatCompat({baseDirectory:import.meta.dirname});
const config=c.extends("next/core-web-vitals","next/typescript");
export default config;
