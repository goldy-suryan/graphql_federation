import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { buildSubgraphSchema } from '@apollo/subgraph';
import { gql } from 'graphql-tag';

const users = [
  { id: '1', name: 'Rahul Sharma', email: 'rahul@example.com' },
  { id: '2', name: 'Priya Patel', email: 'priya@example.com' },
];

const typeDef = gql`
  type User @key(fields: "id") {
    id: ID!
    name: String!
    email: String!
  }

  type Query {
    user(id: ID!): User
  }
`;

const resolvers = {
  Query: {
    user: (_: any, { id }: { id: string }) => {
      return users.find((user) => user.id === id);
    },
  },
  User: {
    __resolveReference: (user: { id: string }) => {
      return users.find((u) => u.id === user.id);
    },
  },
};

const schema = buildSubgraphSchema({ typeDefs: typeDef, resolvers });
const server = new ApolloServer({ schema });

const { url } = await startStandaloneServer(server, { listen: { port: 4001 } });
console.log(`user subgraph listening on ${url}`);
