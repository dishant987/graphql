import { gql } from "apollo-server";

export const typeDefs = gql`
  type Post {
    id: ID!
    title: String!
    content: String!
    author: String!
  }

  type PaginatedPosts {
    currentPage: Int!
    totalPages: Int!
    pageSize: Int!
    totalCount: Int!
    data: [Post!]!
  }

  type Query {
    posts(search: String, page: Int, pageSize: Int): PaginatedPosts!
    post(id: ID!): Post
  }

  type Mutation {
    createPost(title: String!, content: String!, author: String!): Post!
    updatePost(id: ID!, title: String, content: String, author: String): Post
    deletePost(id: ID!): Boolean!
  }
`;
