# 概要
NextJS + GraphQLでoneofの動作確認を行うためのサンプルを作成します。

## アプリケーション仕様

@application-spec.md を参照


## Project構成
- package manager: pnpm
- Monorepo構成

### frontend
- NextJS
- graphql-codegenを用いた型生成


### backend
- NestJS + GraphQL
- SchemaFirstアプローチを採用
- oneofの実装にあたってはhttps://github.com/nestjs/graphql/pull/3688 を参考
- jestを用いたunit/e2eテストの実装

## 参考資料
- https://github.com/nestjs/graphql/pull/3688