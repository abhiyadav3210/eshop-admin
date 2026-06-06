"use client";
import { useSession, signOut } from "next-auth/react";
import { Box, Button, Heading, Text } from "grommet";
import AdminPanel from "@/components/AdminPanel";

export default function Home() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <Box p="medium" align="center"><Text>Loading Admin Panel...</Text></Box>;
  }

  const isAdmin = session?.user?.role === "ADMIN";

  const handleLogout = async () => {
    // Auth0 logout
    const auth0Domain = "https://dev-s5fby7cu2j2yguo8.us.auth0.com";
    const clientId = "DHWmByrjNPIuABtelJPBEg0hyHg9yqAR";
    const returnTo = window.location.origin;

    const logoutUrl = `${auth0Domain}/v2/logout?client_id=${clientId}&returnTo=${encodeURIComponent(returnTo)}`;

    await signOut({ redirect: false });
    window.location.href = logoutUrl;
  };

  // If the logged-in user is NOT an admin, block access
  if (!isAdmin) {
    return (
      <Box fill align="center" justify="center" pad="large" background="light-1">
        <Heading level={2} color="status-critical">Access Denied</Heading>
        <Text margin={{ bottom: "medium" }}>You do not have permission to access the E-Shop Admin Panel.</Text>
        <Text size="small" color="dark-4" margin={{ bottom: "medium" }}>
          Logged in as: {session?.user?.email} ({session?.user?.role})
        </Text>
        <Button label="Logout" onClick={handleLogout} primary color="status-critical" />
      </Box>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      {/* Header Area */}
      <Box
        direction="row"
        justify="between"
        align="center"
        margin={{ bottom: "large" }}
        background="white"
        pad="medium"
        round="small"
        elevation="xsmall"
      >
        <Box>
          <Heading level={2} margin="none">
            E-Shop Admin Panel
          </Heading>
          <Text size="small" color="dark-4">
            Logged in as: <strong>{session?.user?.email}</strong> ({session?.user?.role})
          </Text>
        </Box>
        <Button label="Logout" onClick={handleLogout} color="status-critical" secondary />
      </Box>

      {/* Main Admin Dashboard */}
      <Box fill>
        <AdminPanel />
      </Box>
    </main>
  );
}
