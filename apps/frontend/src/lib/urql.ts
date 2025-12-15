import { cacheExchange, createClient, fetchExchange } from "@urql/core";
import { registerUrql } from "@urql/next/rsc";

const getGraphqlEndpoint = (): string => {
  const graphqlEndpoint = process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT;
  if (!graphqlEndpoint) {
    throw new Error(
      "NEXT_PUBLIC_GRAPHQL_ENDPOINT environment variable is required"
    );
  }
  return graphqlEndpoint;
};

const makeClient = () => {
  return createClient({
    url: getGraphqlEndpoint(),
    exchanges: [cacheExchange, fetchExchange],
  });
};

export const { getClient } = registerUrql(makeClient);
