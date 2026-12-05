import { auth, googleAuthEnabled } from '@/auth';
import { LearningApp } from '@/components/LearningApp';

export default async function Home({ searchParams }: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const [query, session] = await Promise.all([searchParams, googleAuthEnabled ? auth() : null]);
  const user = session?.user;

  return <LearningApp
    googleAuthEnabled={googleAuthEnabled}
    account={user ? { name: user.name, email: user.email } : null}
    signInFailed={googleAuthEnabled && Boolean(query.error)}
  />;
}
