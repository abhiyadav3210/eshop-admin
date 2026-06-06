import { createYoga } from "graphql-yoga";
import { makeExecutableSchema } from "@graphql-tools/schema";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { typeDefs } from "@/graphql/schema";
import { resolvers } from "@/graphql/resolvers";

const schema = makeExecutableSchema({ typeDefs, resolvers });

const { handleRequest } = createYoga({
  schema,
  graphqlEndpoint: "/api/graphql",
  fetchAPI: { Response, Request }, 
  context: async () => {
    const session = await getServerSession(authOptions);
    return { session };
  },
});

const getCorsHeaders = (request) => {
  const origin = request.headers.get("origin") || "";
  const isAllowed = 
    origin.startsWith("http://localhost:") || 
    origin.endsWith(".vercel.app") || 
    origin === "http://localhost:3000" || 
    origin === "http://localhost:4000";
  const corsOrigin = isAllowed ? origin : "http://localhost:3000";

  return {
    "Access-Control-Allow-Origin": corsOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Credentials": "true",
  };
};

async function handle(request) {
  const response = await handleRequest(request);
  const newResponse = new Response(response.body, response);
  const headers = getCorsHeaders(request);
  Object.entries(headers).forEach(([key, value]) => {
    newResponse.headers.set(key, value);
  });
  return newResponse;
}

export async function OPTIONS(request) {
  return new Response(null, {
    status: 200,
    headers: getCorsHeaders(request),
  });
}

export { handle as GET, handle as POST };

