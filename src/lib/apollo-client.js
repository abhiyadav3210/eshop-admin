import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";

const getApiUri = () => {
  if (typeof window !== "undefined") {
    // Relative path works correctly in the browser for whichever port/host the admin panel is served on
    return "/api/graphql";
  }
  return "http://localhost:4000/api/graphql";
};

export const client = new ApolloClient({
  link: new HttpLink({
    uri: getApiUri(),
    credentials: "include",
  }),
  cache: new InMemoryCache(),
});

