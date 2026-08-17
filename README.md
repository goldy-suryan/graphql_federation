# GraphQL Federation Project

This project demonstrates a simple Apollo Federation setup with three parts:

- a user subgraph
- a product subgraph
- an Apollo Gateway that combines both subgraphs into one GraphQL API

The goal is to show how multiple independent GraphQL services can be merged into a single supergraph and then queried from one endpoint.

---

## Project Structure

The project has these main files:

- `user.service.ts` — User microservice/subgraph
- `product.service.ts` — Product microservice/subgraph
- `gateway.ts` — Gateway that exposes the combined schema
- `package.json` — project scripts and dependencies

---

## 1) User Service

File: `user.service.ts`

This file creates the first GraphQL subgraph.

### What it does

1. Imports Apollo Server and the standalone server helper.
2. Imports `gql` from `graphql-tag` to define the GraphQL schema.
3. Creates an in-memory array of users:
   - each user has an `id`, `name`, and `email`
4. Defines a `User` type and a `Query.user(id: ID!): User` field.
5. Adds a resolver for the `user` query to fetch a user by id.
6. Adds a federation resolver using `__resolveReference`, which allows other services to reference a user by its id.
7. Uses `buildSubgraphSchema` so Apollo recognizes federation directives like `@key`.
8. Starts an HTTP server on port `4001`.

### Why this matters

This service owns the user data. It exposes the user information but does not know anything about products.

### Schema example

```graphql
type User @key(fields: "id") {
  id: ID!
  name: String!
  email: String!
}
```

The `@key(fields: "id")` directive tells Apollo Federation that the `id` is the unique identifier for a user entity.

---

## 2) Product Service

File: `product.service.ts`

This file creates the second GraphQL subgraph.

### What it does

1. Imports Apollo Server, the standalone server helper, and `buildSubgraphSchema`.
2. Creates an in-memory list of products.
3. Defines a `Product` type with:
   - `id`
   - `name`
   - `price`
   - `owner`
4. Extends the `User` type from the user service using federation syntax:
   - `extend type User @key(fields: "id")`
   - `id: ID! @external`
5. Adds a `Query.product(id: ID!): Product` field.
6. Creates a resolver for the `product` query to fetch a product by its id.
7. Adds a `Product.owner` resolver that returns a reference to a `User` using its `id`.
8. Starts the subgraph on port `4002`.

### Why this matters

This service owns product data, but it also needs to connect to users. It does not duplicate the full user schema; instead, it references the user type by id.

### Federation concept

This part is important:

```graphql
extend type User @key(fields: "id") {
  id: ID! @external
}
```

This tells Apollo:

- the product service is extending the `User` entity
- `User.id` is an external field
- a product can connect to the user service by user id

---

## 3) Gateway

File: `gateway.ts`

This file implements the Apollo Gateway.

### What it does

1. Imports `ApolloGateway` and `IntrospectAndCompose` from `@apollo/gateway`.
2. Creates a gateway that knows the locations of both subgraphs:
   - user service at `http://localhost:4001`
   - product service at `http://localhost:4002`
3. Uses `IntrospectAndCompose` to fetch the subgraph schemas and compose them into one supergraph.
4. Creates an Apollo Server using the gateway.
5. Starts the gateway on port `4000`.
6. Logs the final GraphQL endpoint URL.

### Why this matters

The gateway is the single entry point for clients. Instead of calling each subgraph individually, the client sends one GraphQL query to the gateway, and Apollo resolves the fields across the different services.

### Example flow

If a client queries:

```graphql
query {
  product(id: "p101") {
    name
    owner {
      name
      email
    }
  }
}
```

Apollo will:

- fetch product data from the product service
- resolve the `owner` field by calling the user service using the `user id`
- combine both results into one response

---

## How the project works together

This project follows the Apollo Federation pattern:

1. Each service owns its own data and schema.
2. Each subgraph exposes specific entities and resolvers.
3. The gateway combines all subgraph schemas.
4. Clients query the gateway as if it were one GraphQL API.

This pattern helps with:

- independent service ownership
- smaller service-specific schemas
- easier scaling and deployment
- cross-service joins without creating a monolithic server

---

## Ports used

- Gateway: `4000`
- User service: `4001`
- Product service: `4002`

---

## Running the project

In the project root, use:

```bash
npm start
```

This should start all the services together via the script configured in `package.json`.

---

## Important Federation concepts used in this project

### `@key`

This marks a field that uniquely identifies an entity across subgraphs.

Example:

```graphql
User @key(fields: "id")
```

### `extend`

This means one subgraph is adding fields to an entity defined in another subgraph.

Example:

```graphql
extend type User @key(fields: "id") { ... }
```

### `@external`

This marks a field that is defined in another subgraph and is not owned by the current one.

Example:

```graphql
id: ID! @external
```

### `__resolveReference`

This allows a subgraph to resolve an entity reference sent from another service by using the key field.

---

## Final Idea

This project is a small example of how Apollo Federation works in practice:

- users live in the user service
- products live in the product service
- the gateway merges them for a single client-facing GraphQL API

This is exactly the kind of setup used in large microservice-based GraphQL applications.
