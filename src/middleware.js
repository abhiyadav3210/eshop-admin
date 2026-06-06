import { withAuth } from "next-auth/middleware";

export default withAuth({
  // Middleware options
});

export const config = {
  // Protects the home page, forcing redirect to login if not authenticated
  matcher: ["/"],
};
