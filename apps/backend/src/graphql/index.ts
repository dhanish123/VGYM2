import { ApolloServer, ApolloServerPlugin } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express4';
import { Express, Request } from 'express';
import { typeDefs } from './typeDefs';
import { resolvers, GraphQLContext } from './resolvers';
import { verifyAccessToken } from '../utils/jwt';

function extractUserFromRequest(req: Request): GraphQLContext['user'] {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  try {
    const payload = verifyAccessToken(token);
    return {
      id: payload.sub,
      role: payload.role,
      email: payload.email,
    };
  } catch {
    return null;
  }
}

export async function mountGraphQL(app: Express) {
  const disableCacheControlPlugin = {
    __internal_plugin_id__: 'CacheControl',
    __is_disabled_plugin__: true,
  } as unknown as ApolloServerPlugin<GraphQLContext>;

  const server = new ApolloServer<GraphQLContext>({
    typeDefs,
    resolvers,
    plugins: [disableCacheControlPlugin],
  });

  await server.start();

  app.use(
    '/graphql',
    expressMiddleware(server, {
      context: async ({ req }) => ({
        user: extractUserFromRequest(req),
      }),
    })
  );
}
