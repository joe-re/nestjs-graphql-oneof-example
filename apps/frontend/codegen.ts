import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  overwrite: true,
  schema: process.env.GRAPHQL_SCHEMA_URL || "http://localhost:3001/graphql",
  documents: "src/**/*.tsx",
  generates: {
    "src/generated/": {
      preset: "client",
    },
  },
  ignoreNoDocuments: true,
};

export default config;
