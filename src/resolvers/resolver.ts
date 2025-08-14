import { Op } from "sequelize";
import { Post } from "../models/Post.ts";
import { GraphQLError } from "graphql";

export const resolvers = {
  Query: {
    posts: async (
      _: any,
      {
        search,
        page = 1,
        pageSize = 10,
      }: { search?: string; page?: number; pageSize?: number }
    ) => {
      const where: any = {};

      if (search) {
        where[Op.or] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { author: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const offset = (page - 1) * pageSize;

      const { rows, count } = await Post.findAndCountAll({
        where,
        limit: pageSize,
        offset,
        order: [["createdAt", "DESC"]],
      });

      if (!rows.length) {
        throw new GraphQLError("No posts found", {
          extensions: { code: "NOT_FOUND" },
        });
      }

      const totalPages = Math.ceil(count / pageSize);

      return {
        currentPage: page,
        totalPages,
        pageSize,
        totalCount: count,
        data: rows.map((post) => post.toJSON()),
      };
    },

    post: async (_: any, { id }: { id: string }) => {
      if (!id?.trim()) {
        throw new GraphQLError("Invalid post ID", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
      const post = await Post.findByPk(id);
      if (!post) {
        throw new GraphQLError(`Post with ID ${id} not found`, {
          extensions: { code: "NOT_FOUND" },
        });
      }
      console.log("post", post);
      return post.get({ plain: true });
    },
  },

  Mutation: {
    createPost: async (
      parent: any, // The parent/root object from the previous resolver in the chain
      args: { title: string; content: string; author: string }, // Arguments passed in the GraphQL query/mutation
      context: any, // Shared object across all resolvers in a request (useful for auth, DB access, etc.)
      info: any // GraphQLResolveInfo object with execution state and query details
    ) => {
      const { title, content, author } = args;
      if (!title?.trim()) {
        throw new GraphQLError("Title is required", {
          extensions: { code: "BAD_USER_INPUT", http: { status: 400 } },
        });
      }
      if (!content?.trim()) {
        throw new GraphQLError("Content is required", {
          extensions: { code: "BAD_USER_INPUT", http: { status: 400 } },
        });
      }
      if (!author?.trim()) {
        throw new GraphQLError("Author is required", {
          extensions: { code: "BAD_USER_INPUT", http: { status: 400 } },
        });
      }

      const post = await Post.create({ title, content, author });
      return post.get({ plain: true });
    },

    updatePost: async (
      _: any,
      {
        id,
        title,
        content,
        author,
      }: { id: string; title?: string; content?: string; author?: string }
    ) => {
      if (!id?.trim()) {
        throw new GraphQLError("Invalid post ID", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      const post = await Post.findByPk(id);
      if (!post) {
        throw new GraphQLError(`Post with ID ${id} not found`, {
          extensions: { code: "NOT_FOUND" },
        });
      }

      // Build dynamic update object only for provided fields
      const updates: Partial<{
        title: string;
        content: string;
        author: string;
      }> = {};

      if (title !== undefined) {
        if (!title.trim()) {
          throw new GraphQLError("Title cannot be empty", {
            extensions: { code: "BAD_USER_INPUT" },
          });
        }
        updates.title = title;
      }

      if (content !== undefined) {
        if (!content.trim()) {
          throw new GraphQLError("Content cannot be empty", {
            extensions: { code: "BAD_USER_INPUT" },
          });
        }
        updates.content = content;
      }

      if (author !== undefined) {
        if (!author.trim()) {
          throw new GraphQLError("Author cannot be empty", {
            extensions: { code: "BAD_USER_INPUT" },
          });
        }
        updates.author = author;
      }

      // If user sent no fields at all
      if (Object.keys(updates).length === 0) {
        throw new GraphQLError("No fields provided for update", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      // Update only provided fields
      await post.update(updates);

      return post.get({ plain: true });
    },

    deletePost: async (_: any, { id }: { id: string }) => {
      if (!id?.trim()) {
        throw new GraphQLError("Invalid post ID", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
      const deleted = await Post.destroy({ where: { id } });
      if (!deleted) {
        throw new GraphQLError(`Post with ID ${id} not found`, {
          extensions: { code: "NOT_FOUND" },
        });
      }
      return true;
    },
  },
};
