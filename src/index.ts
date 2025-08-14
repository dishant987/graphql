import "dotenv/config";
import { ApolloServer } from "apollo-server";
import { typeDefs } from "./schema/typeDef.ts"; // ESM requires .js
import { resolvers } from "./resolvers/resolver.ts";
import { sequelize } from "./db/sequelize.ts";

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

async function startServer() {
  try {
    await sequelize.sync();
    const { url } = await server.listen({ port: process.env.PORT || 4000 });
    console.log(`🚀 Server ready at ${url}`);
  } catch (error) {
    console.error("❌ Failed to start server:", error);
  }
}

startServer();
