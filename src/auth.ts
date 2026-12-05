import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';

export const googleAuthEnabled = Boolean(
  process.env.AUTH_SECRET?.trim() &&
  process.env.AUTH_GOOGLE_ID?.trim() &&
  process.env.AUTH_GOOGLE_SECRET?.trim(),
);

export const { auth, handlers } = NextAuth({
  providers: [Google({
    authorization: { params: { prompt: 'select_account' } },
    checks: ['pkce', 'state', 'nonce'],
  })],
  pages: { signIn: '/', error: '/' },
});
