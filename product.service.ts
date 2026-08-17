import { gql } from 'graphql-tag';
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { buildSubgraphSchema } from '@apollo/subgraph';

const products = [
  { id: 'p101', name: 'Mechanical Keyboard', price: 2999, ownerId: '1' },
  { id: 'p102', name: 'Wireless Mouse', price: 1299, ownerId: '2' },
];

const typeDef = gql`
  type Product @key(fields: "id") {
    id: ID!
    name: String!
    price: Float!
    owner: User!
  }

  extend type User @key(fields: "id") {
    id: ID! @external
  }

  type Query {
    product(id: ID!): Product
  }
`;

const resolvers = {
  Query: {
    product: (_: any, { id }: { id: string }) => {
      return products.find((product) => product.id === id);
    },
  },
  Product: {
    owner: (product: { ownerId: string }) => {
      return { __typename: 'User', id: product.ownerId };
    },
  },
};

const schema = buildSubgraphSchema({ typeDefs: typeDef, resolvers });
const server = new ApolloServer({ schema });

const { url } = await startStandaloneServer(server, {
  listen: { port: 4002 },
});

console.log(`Product service running at ${url}`);
