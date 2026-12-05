import { useState } from 'react';
import { UserCircleIcon } from '@heroicons/react/24/outline';
import { signIn, signOut } from 'next-auth/react';

export type GoogleAccount = { name?: string | null; email?: string | null };

export const signInError = 'Không thể đăng nhập bằng Google. Vui lòng thử lại.';
const signOutError = 'Không thể đăng xuất. Vui lòng thử lại.';

export function AccountControl({ account, onError }: {
  account: GoogleAccount | null;
  onError: (message: string) => void;
}) {
  const [pending, setPending] = useState(false);

  async function changeSession() {
    setPending(true);
    onError('');

    try {
      // The current lesson lives in the URL fragment, which the server cannot see.
      const redirectTo = window.location.pathname + window.location.hash;
      if (account) {
        const result = await signOut({ redirect: false, redirectTo });
        if (!result?.url || new URL(result.url, window.location.origin).searchParams.has('error')) {
          throw new Error(signOutError);
        }
        window.location.reload();
        return;
      }

      const result = await signIn('google', { redirect: false, redirectTo });
      if (!result?.ok || !result.url) throw new Error(signInError);
      window.location.assign(result.url);
    } catch {
      onError(account ? signOutError : signInError);
      setPending(false);
    }
  }

  if (!account) {
    return <button className="button google-sign-in" type="button" disabled={pending} onClick={changeSession} aria-label="Đăng nhập bằng Google">
      <img src="/google-g.png" width="18" height="18" alt="" />
      <span>{pending ? 'Đang kết nối…' : 'Đăng nhập bằng Google'}</span>
    </button>;
  }

  return <details className="account-menu" name="topbar-menu" onKeyDown={(event) => {
    if (event.key === 'Escape' && event.currentTarget.open) {
      event.currentTarget.open = false;
      event.currentTarget.querySelector('summary')?.focus();
    }
  }}>
    <summary className="button button-outline" aria-label="Tài khoản"><UserCircleIcon aria-hidden="true" /><span>Tài khoản</span></summary>
    <div className="account-panel">
      <strong>{account.name || account.email || 'Tài khoản Google'}</strong>
      {account.name && account.email && <p>{account.email}</p>}
      <p>Tiến độ và tài liệu học được lưu trong trình duyệt này.</p>
      <button className="button button-outline" type="button" disabled={pending} onClick={changeSession}>
        {pending ? 'Đang đăng xuất…' : 'Đăng xuất'}
      </button>
    </div>
  </details>;
}
