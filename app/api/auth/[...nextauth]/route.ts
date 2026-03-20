import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const validUser = process.env.ADMIN_USERNAME || "admin";
        const validPass = process.env.ADMIN_PASSWORD || "bumdesa2025";

        if (
          credentials?.username === validUser &&
          credentials?.password === validPass
        ) {
          return {
            id: "1",
            name: "Admin BUMDesa",
            email: "admin@bumdesa.id",
          };
        }
        return null;
      },
    }),
  ],
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  secret: process.env.NEXTAUTH_SECRET,
});

export { handler as GET, handler as POST };