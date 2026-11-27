import React, { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';

export const AuthModal: React.FC = () => {
  const {
    t,
    openAuthModal,
    authModalMode,
    authModalRoleHint,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    sendPasswordReset,
  } = useStore();

  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPhone, setAuthPhone] = useState('+255 ');
  const [authPassword, setAuthPassword] = useState('');
  const [signupRole, setSignupRole] = useState<'CUSTOMER' | 'RESTAURANT_OWNER' | 'ADMIN'>(
    authModalRoleHint
  );
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    setSignupRole(authModalRoleHint);
    setAuthError(null);
  }, [authModalRoleHint, authModalMode]);

  if (!authModalMode) return null;

  const isAdminFlow = authModalRoleHint === 'ADMIN';

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      if (authModalMode === 'login') {
        await signInWithEmail(authEmail, authPassword);
      } else if (authModalMode === 'signup') {
        await signUpWithEmail({
          fullName: authName,
          email: authEmail,
          phone: authPhone,
          password: authPassword,
          role: isAdminFlow ? 'ADMIN' : signupRole,
        });
      } else if (authModalMode === 'reset') {
        await sendPasswordReset(authEmail);
        openAuthModal('login', authModalRoleHint);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication error');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleAuth = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithGoogle(
        isAdminFlow ? 'ADMIN' : authModalMode === 'signup' ? signupRole : 'CUSTOMER'
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed');
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-dark-charcoal/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant shadow-xl max-w-md w-full p-gutter-xl flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-0.5">
            {isAdminFlow && (
              <span className="font-label text-label-sm uppercase tracking-wider text-light-primary">
                {t.auth.adminBadge}
              </span>
            )}
            <h2 id="auth-modal-title" className="font-headline text-headline-sm text-light-on-surface">
              {isAdminFlow
                ? authModalMode === 'login'
                  ? t.auth.adminSignInTitle
                  : authModalMode === 'signup'
                  ? t.auth.adminSignUpTitle
                  : t.auth.adminResetTitle
                : authModalMode === 'login'
                ? t.auth.signInTitle
                : authModalMode === 'signup'
                ? t.auth.signUpTitle
                : t.auth.resetTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => openAuthModal(null)}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {isAdminFlow && authModalMode !== 'reset' && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => openAuthModal('login', 'ADMIN')}
              className={`py-2 px-3 rounded-md border font-label text-label-md transition-colors ${
                authModalMode === 'login'
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
              }`}
            >
              {t.auth.adminSignInTitle}
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('signup', 'ADMIN')}
              className={`py-2 px-3 rounded-md border font-label text-label-md transition-colors ${
                authModalMode === 'signup'
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
              }`}
            >
              {t.auth.signUpAsAdmin}
            </button>
          </div>
        )}

        {isAdminFlow && authModalMode === 'signup' && (
          <div className="p-3 rounded-lg bg-light-primary-container/30 border border-light-primary/20 font-body text-body-sm text-light-on-surface">
            {t.auth.adminNotice}
          </div>
        )}

        {authError && (
          <div className="p-3 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm">
            {authError}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="flex flex-col gap-gutter-md">
          {authModalMode === 'signup' && (
            <>
              {!isAdminFlow && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSignupRole('CUSTOMER')}
                    className={`py-2 px-3 rounded-md border font-label text-label-md transition-colors ${
                      signupRole === 'CUSTOMER'
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    {t.auth.customer}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSignupRole('RESTAURANT_OWNER')}
                    className={`py-2 px-3 rounded-md border font-label text-label-md transition-colors ${
                      signupRole === 'RESTAURANT_OWNER'
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    {t.auth.restaurantOwner}
                  </button>
                </div>
              )}

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  {t.auth.fullName}
                </span>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder={isAdminFlow ? 'e.g. Nathy Admin' : 'e.g. Amina Mwinyi'}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                />
              </label>
            </>
          )}

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">{t.auth.email}</span>
            <input
              type="email"
              required
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder="you@example.co.tz"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
            />
          </label>

          {authModalMode === 'signup' && (
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">{t.auth.phone}</span>
              <input
                type="tel"
                required
                value={authPhone}
                onChange={(e) => setAuthPhone(e.target.value)}
                placeholder="+255 714 555 019"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md tabular-nums focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
            </label>
          )}

          {authModalMode !== 'reset' && (
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                {t.auth.password}
              </span>
              <input
                type="password"
                required
                minLength={6}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder={t.auth.passwordPlaceholder}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
            </label>
          )}

          <button
            type="submit"
            disabled={authBusy}
            className="w-full py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary transition-colors disabled:opacity-50"
          >
            {authBusy
              ? t.auth.pleaseWait
              : authModalMode === 'login'
              ? t.auth.signIn
              : authModalMode === 'signup'
              ? isAdminFlow
                ? t.auth.createAdminAccount
                : t.auth.createAccount
              : t.auth.sendResetLink}
          </button>
        </form>

        {authModalMode !== 'reset' && (
          <>
            <div className="flex items-center gap-3 text-light-on-surface-variant text-body-sm">
              <span className="h-px flex-1 bg-light-outline-variant" />
              <span>{t.auth.or}</span>
              <span className="h-px flex-1 bg-light-outline-variant" />
            </div>
            <button
              type="button"
              disabled={authBusy}
              onClick={handleGoogleAuth}
              className="w-full py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-lg text-light-on-surface hover:bg-light-surface-container transition-colors"
            >
              {t.auth.continueGoogle}
            </button>
          </>
        )}

        <div className="flex items-center justify-between text-body-sm text-light-on-surface-variant pt-1">
          {authModalMode === 'login' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  openAuthModal('reset', authModalRoleHint);
                }}
                className="hover:text-light-primary"
              >
                {t.auth.forgotPassword}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  openAuthModal('signup', authModalRoleHint);
                }}
                className="text-light-primary font-medium hover:underline"
              >
                {isAdminFlow ? t.auth.signUpAsAdmin : t.auth.createAccount}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAuthError(null);
                openAuthModal('login', authModalRoleHint);
              }}
              className="text-light-primary font-medium hover:underline"
            >
              {t.auth.alreadyHaveAccount}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
