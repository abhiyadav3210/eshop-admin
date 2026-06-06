"use client";
import { Grommet, grommet } from "grommet";
import { ApolloProvider } from "@apollo/client/react";
import { SessionProvider } from "next-auth/react";
import { client } from "@/lib/apollo-client";
import "./globals.css";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SessionProvider>
          <Grommet theme={grommet} full>
            <ApolloProvider client={client}>{children}</ApolloProvider>
          </Grommet>
        </SessionProvider>
      </body>
    </html>
  );
}
