import { GraphQLClient } from 'graphql-request';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:3001/api';
export const GRAPHQL_URL =
  process.env.NEXT_PUBLIC_GRAPHQL_URL ?? API_URL.replace(/\/api\/?$/, '') + '/graphql';

export const gqlClient = new GraphQLClient(GRAPHQL_URL, {
  credentials: 'include',
});
