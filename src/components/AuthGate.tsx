import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MailCheck,
  MessageCircle,
  Phone,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  hasLegacyLocalDatabaseRecords,
  useSchool,
} from '../context/SchoolContext';
import { ROLE_META, SubscriptionPlan } from '../types/erp';
import {
  AcademicBrandCrest,
  GLOBAL_APP_TITLE,
  GLOBAL_CONTACT_EMAIL,
  GLOBAL_CONTACT_PHONE,
  TopBrandContactBar,
} from './TopBrandContactBar';

type AuthPathwayTab = 'main-admin' | 'staff-login';
type InviteAuthTab = 'set-password' | 'signin';

const GoogleMark: React.FC = () => (
  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

export const AuthGate: React.FC = () => {
  const {
    authReady,
    firebaseUserEmail,
    firebaseUserDisplayName,
    needsEmailVerification,
    needsSchoolOnboarding,
    cloudSyncStatus,
    firebaseProjectId,
    firestoreDatabaseId,
    googleRedirectPending,
    googleAuthError,
    clearGoogleAuthError,
    pendingInviteParams,
    pendingInviteDoc,
    pendingInviteStatus,
    claimPendingInvite,
    dismissPendingInvite,
    registerSchoolWorkspace,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    resendVerificationEmail,
    refreshEmailVerificationStatus,
    retryCloudConnection,
    signOutStaff,
  } = useSchool();

  const legacyInfo = useMemo(() => hasLegacyLocalDatabaseRecords(), []);

  const isMasterAdminEmail =
    Boolean(firebaseUserEmail) &&
    firebaseUserEmail?.trim().toLowerCase() === GLOBAL_CONTACT_EMAIL.toLowerCase();

  const [authPathway, setAuthPathway] = useState<AuthPathwayTab>('main-admin');
  const [inviteAuthTab, setInviteAuthTab] = useState<InviteAuthTab>('set-password');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  // Staff Credentials inputs
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [staffFullName, setStaffFullName] = useState('');

  // Master Admin School Setup inputs
  const [regSchoolName, setRegSchoolName] = useState(
    legacyInfo.hasRecords ? legacyInfo.schoolName : GLOBAL_APP_TITLE
  );
  const [regOwnerName, setRegOwnerName] = useState(
    firebaseUserDisplayName || 'Nitesh Kumar'
  );
  const [regPhone, setRegPhone] = useState(GLOBAL_CONTACT_PHONE);
  const [regAddress, setRegAddress] = useState('');
  const [regTagline, setRegTagline] = useState(
    'Recognized Institutional ERP & Academic Management'
  );
  const [regPlan, setRegPlan] = useState<SubscriptionPlan>('Enterprise');
  const [importLegacy, setImportLegacy] = useState<boolean>(legacyInfo.hasRecords);

  const isInitializing =
    !authReady ||
    googleRedirectPending ||
    cloudSyncStatus === 'initializing' ||
    cloudSyncStatus === 'syncing';
  const isSyncFailed =
    authReady &&
    !googleRedirectPending &&
    (cloudSyncStatus === 'error' || cloudSyncStatus === 'quota-exceeded') &&
    Boolean(firebaseUserEmail);

  const visibleError = errorMsg || googleAuthError || '';

  const handleMainAdminGoogleAuth = async () => {
    setErrorMsg('');
    setInfoMsg('');
    clearGoogleAuthError();
    setBusy(true);
    try {
      const res = await signInWithGoogle('main_admin');
      if (!res.ok && res.error) {
        setErrorMsg(res.error);
        setBusy(false);
      }
    } catch {
      setBusy(false);
    }
  };

  const handleInviteGoogleAuth = async () => {
    setErrorMsg('');
    setInfoMsg('');
    clearGoogleAuthError();
    setBusy(true);
    try {
      const res = await signInWithGoogle('invite');
      if (!res.ok && res.error) {
        setErrorMsg(res.error);
        setBusy(false);
      }
    } catch {
      setBusy(false);
    }
  };

  const handleStaffEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    clearGoogleAuthError();
    setBusy(true);
    try {
      const res = await signInWithEmail(loginEmail, loginPassword);
      if (!res.ok && res.error) {
        setErrorMsg(res.error);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleInvitePasswordCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    clearGoogleAuthError();
    setBusy(true);
    try {
      const res = await registerWithEmail(loginEmail, loginPassword, staffFullName);
      if (!res.ok && res.error) {
        setErrorMsg(res.error);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleVerifiedSchoolSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!regSchoolName.trim()) {
      setErrorMsg('Please enter your official School Name.');
      return;
    }
    setBusy(true);
    try {
      const res = await registerSchoolWorkspace({
        schoolName: regSchoolName.trim(),
        tagline: regTagline.trim(),
        address: regAddress.trim(),
        phone: regPhone.trim(),
        adminDisplayName: (
          regOwnerName ||
          firebaseUserDisplayName ||
          'Super Admin Nitesh Kumar'
        ).trim(),
        subscriptionPlan: regPlan,
        importLegacyLocal: importLegacy,
        cloudBinding: {
          provider: 'managed',
          apiUrl: '',
          publicKey: '',
        },
      });
      if (!res.ok && res.error) {
        setErrorMsg(res.error);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCheckVerification = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setBusy(true);
    try {
      const res = await refreshEmailVerificationStatus();
      if (!res.verified) {
        setErrorMsg(
          res.error ||
            'Email is not verified yet. Click the verification link sent to your inbox, then try again.'
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setBusy(true);
    try {
      const res = await resendVerificationEmail();
      if (res.ok) {
        setInfoMsg('A fresh verification link has been sent to your email inbox.');
      } else if (res.error) {
        setErrorMsg(res.error);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleAcceptInvite = async () => {
    setErrorMsg('');
    setBusy(true);
    try {
      const res = await claimPendingInvite();
      if (!res.ok && res.error) {
        setErrorMsg(res.error);
      }
    } finally {
      setBusy(false);
    }
  };

  const portalContextLabel = pendingInviteParams
    ? 'Staff Invitation Portal · Role Verification'
    : needsSchoolOnboarding
    ? isMasterAdminEmail
      ? 'Main Admin Onboarding · Initialize Workspace'
      : 'Restricted Portal · Authorization Required'
    : 'Dual-Pathway Institutional Access · Central Cloud';

  return (
    <div className="flex min-h-screen flex-col bg-slate-100/80">
      <TopBrandContactBar fullWidthContainer={false} />

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white lg:grid-cols-12">
          {/* Left Architectural Institutional Column */}
          <aside className="flex flex-col justify-between bg-slate-950 p-7 text-slate-200 sm:p-8 lg:col-span-5">
            <div>
              <div className="flex items-center gap-3.5">
                <AcademicBrandCrest size="md" variant="indigo" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-indigo-300">
                    Institutional Cloud ERP
                  </p>
                  <h1
                    className="font-display text-base font-bold tracking-tight text-white sm:text-lg"
                    style={{ textWrap: 'balance' }}
                  >
                    {GLOBAL_APP_TITLE}
                  </h1>
                </div>
              </div>

              <div className="mt-7 border-t border-slate-800/90 pt-6">
                <h2
                  className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl"
                  style={{ textWrap: 'balance' }}
                >
                  Unified Campus Operations with Isolated School Security
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  Manage admissions, automated fee ledgers, faculty HR, daily attendance, report cards, and cloud backups inside one encrypted multi-tenant workspace.
                </p>
              </div>

              <div className="mt-7 space-y-4 border-t border-slate-800/90 pt-6 text-xs">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <div>
                    <p className="font-semibold text-white">Main Admin Google Redirect</p>
                    <p className="mt-0.5 leading-relaxed text-slate-400">
                      Zero popup blockers on desktop and mobile browsers via encrypted OAuth redirect verification.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
                  <div>
                    <p className="font-semibold text-white">Role-Scoped Staff Credentials</p>
                    <p className="mt-0.5 leading-relaxed text-slate-400">
                      Teachers, Accountants, and Directors sign in using Email/ID &amp; Password generated strictly by the Main Admin.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                  <div>
                    <p className="font-semibold text-white">Strict Tenant Row-Level Isolation</p>
                    <p className="mt-0.5 leading-relaxed text-slate-400">
                      Every student, fee receipt, and staff document is scoped exclusively to its assigned school workspace ID.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-slate-800/90 pt-5 text-xs">
              <p className="font-semibold text-slate-300">
                Super Admin Support &amp; Workspace Provisioning
              </p>
              <div className="mt-2 flex flex-col gap-1.5 font-mono text-[11px] text-slate-300 tabular-nums">
                <a
                  href={`https://wa.me/918603219331?text=Hello%20Nitesh%20Kumar,%20I%20need%20help%20accessing%20NITESH%20SCHOOL%20MANAGEMENT%20SYSTEM.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-emerald-300 transition-colors hover:text-emerald-200"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  <span>{GLOBAL_CONTACT_PHONE}</span>
                </a>
                <a
                  href={`mailto:${GLOBAL_CONTACT_EMAIL}`}
                  className="inline-flex items-center gap-2 text-indigo-300 transition-colors hover:text-indigo-200"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span>{GLOBAL_CONTACT_EMAIL}</span>
                </a>
              </div>
            </div>
          </aside>

          {/* Right Interactive Authentication & Onboarding Column */}
          <section className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div>
              <div className="border-b border-slate-100 pb-4">
                <p className="text-xs font-medium text-slate-500">{portalContextLabel}</p>
                <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-slate-900">
                  {isInitializing
                    ? googleRedirectPending
                      ? 'Completing Google Sign-In...'
                      : 'Connecting to School Cloud...'
                    : isSyncFailed
                    ? 'Cloud Connection Attention Required'
                    : needsEmailVerification
                    ? 'Verify Your Email Address'
                    : pendingInviteParams
                    ? 'Staff Invitation Verification'
                    : needsSchoolOnboarding
                    ? isMasterAdminEmail
                      ? 'Initialize Master School Workspace'
                      : 'Account Not Linked to a School'
                    : 'Sign In to Your School Portal'}
                </h2>
              </div>

              {/* 1. Initializing / Google Redirect Returning Spinner */}
              {isInitializing ? (
                <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 px-6 py-12 text-center">
                  <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
                  <p className="mt-3.5 text-sm font-semibold text-slate-900">
                    {googleRedirectPending
                      ? 'Verifying Google OAuth Redirect Credentials...'
                      : 'Authenticating Session & Role Permissions...'}
                  </p>
                  <p className="mt-1 max-w-sm text-xs text-slate-500">
                    Please wait while your school workspace and multi-tenant security rules load automatically.
                  </p>
                </div>
              ) : isSyncFailed ? (
                /* 2. Cloud Connection / Quota Recovery */
                <div className="mt-6 space-y-4">
                  <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-950">
                    <div className="flex items-start gap-2.5">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <div>
                        <p className="font-bold text-amber-950">
                          {cloudSyncStatus === 'quota-exceeded'
                            ? 'Cloud Firestore Daily Quota Reached'
                            : 'Cloud Database Connection Interrupted'}
                        </p>
                        <p className="mt-1 text-amber-900">
                          Signed in as <strong className="font-mono">{firebaseUserEmail}</strong>.{' '}
                          {cloudSyncStatus === 'quota-exceeded'
                            ? `Free daily quota resets tomorrow (${firebaseProjectId} / ${firestoreDatabaseId}).`
                            : 'Click Retry Cloud Connection below to reconnect to your school workspace.'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <button
                      type="button"
                      onClick={retryCloudConnection}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0"
                    >
                      <RefreshCw className="h-4 w-4" />
                      <span>Retry Cloud Connection</span>
                    </button>
                    <button
                      type="button"
                      onClick={signOutStaff}
                      className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out &amp; Switch Account</span>
                    </button>
                  </div>
                </div>
              ) : needsEmailVerification ? (
                /* 3. Email Verification Step */
                <div className="mt-6 space-y-4">
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 text-xs leading-relaxed text-slate-800">
                    <div className="flex items-start gap-2.5">
                      <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
                      <div>
                        <p className="font-bold text-slate-900">
                          Verify Your Email Address to Activate Cloud Access
                        </p>
                        <p className="mt-1 text-slate-700">
                          We sent a verification link to{' '}
                          <strong className="font-mono text-slate-900">{firebaseUserEmail}</strong>.
                          Open your inbox, click the link, and then select{' '}
                          <strong>I’ve Verified My Email</strong> below.
                        </p>
                      </div>
                    </div>
                  </div>

                  {visibleError && (
                    <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{visibleError}</span>
                    </div>
                  )}
                  {infoMsg && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                      {infoMsg}
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleCheckVerification}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60 whitespace-nowrap"
                  >
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    <span>I’ve Verified My Email — Continue</span>
                  </button>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleResendVerification}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap"
                    >
                      Resend Verification Email
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={signOutStaff}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap"
                    >
                      Sign Out &amp; Switch Account
                    </button>
                  </div>
                </div>
              ) : pendingInviteParams && firebaseUserEmail ? (
                /* 4. Authenticated Staff Invite Claim Screen */
                <div className="mt-6 space-y-4">
                  {pendingInviteStatus === 'loading' ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 px-6 py-8 text-center">
                      <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
                      <p className="mt-3 text-sm font-semibold text-slate-900">
                        Validating Staff Invitation...
                      </p>
                    </div>
                  ) : pendingInviteStatus === 'ready' && pendingInviteDoc ? (
                    <>
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs leading-relaxed text-slate-800">
                        <div className="flex items-start gap-3">
                          <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-slate-900">
                              Invitation Verified for {pendingInviteDoc.schoolName}
                            </p>
                            <p className="text-slate-700">
                              Assigned System Role:{' '}
                              <strong className="text-slate-900">
                                {ROLE_META[pendingInviteDoc.role]?.label || pendingInviteDoc.role}
                              </strong>
                            </p>
                            <p className="text-slate-600">
                              Signed in as{' '}
                              <span className="font-mono font-semibold text-slate-900">
                                {firebaseUserEmail}
                              </span>
                            </p>
                          </div>
                        </div>
                      </div>

                      {visibleError && (
                        <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>{visibleError}</span>
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleAcceptInvite}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 whitespace-nowrap"
                      >
                        {busy ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        <span>
                          {busy ? 'Activating Role Access...' : 'Accept Invite & Open Dashboard'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={dismissPendingInvite}
                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Dismiss Invite Link
                      </button>
                    </>
                  ) : pendingInviteStatus === 'email_mismatch' ? (
                    <>
                      <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-950">
                        <p className="font-bold">Signed-In Email Does Not Match Invitation</p>
                        <p className="mt-1">
                          You are currently signed in as{' '}
                          <strong className="font-mono">{firebaseUserEmail}</strong>, which does
                          not match the email address this invite link was issued to. Sign out and
                          log in with your invited staff email address.
                        </p>
                      </div>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <button
                          type="button"
                          onClick={signOutStaff}
                          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                        >
                          <LogOut className="h-4 w-4" />
                          <span>Sign Out &amp; Use Invited Email</span>
                        </button>
                        <button
                          type="button"
                          onClick={dismissPendingInvite}
                          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                        >
                          Continue Without Invite
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-4 text-xs leading-relaxed text-rose-900">
                        <p className="font-bold">Invite Link Expired, Revoked, or Already Claimed</p>
                        <p className="mt-1">
                          Ask your School Main Admin to send a fresh invite link or generate direct login credentials if you still need access.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={dismissPendingInvite}
                        className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        Continue to Portal
                      </button>
                    </>
                  )}
                </div>
              ) : pendingInviteParams && !firebaseUserEmail ? (
                /* 5. Unauthenticated Staff Invite Onboarding */
                <div className="mt-6 space-y-4">
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 px-4 py-3 text-xs leading-relaxed text-slate-700">
                    <strong className="text-slate-900">Staff Onboarding Link Detected:</strong>{' '}
                    Continue with your invited Google account (redirect) or set your Staff Password below using the exact email address your Admin invited.
                  </div>

                  {visibleError && (
                    <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{visibleError}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleInviteGoogleAuth}
                    className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap"
                  >
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleMark />}
                    <span>Continue with Invited Google Account</span>
                  </button>

                  <div className="relative py-1 text-center">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-200" />
                    </div>
                    <span className="relative bg-white px-3 text-xs font-medium text-slate-400">
                      Or use Email &amp; Password
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setInviteAuthTab('set-password');
                        setErrorMsg('');
                      }}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        inviteAuthTab === 'set-password'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Set Staff Password
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setInviteAuthTab('signin');
                        setErrorMsg('');
                      }}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        inviteAuthTab === 'signin'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Existing Account Login
                    </button>
                  </div>

                  <form
                    onSubmit={
                      inviteAuthTab === 'set-password'
                        ? handleInvitePasswordCreate
                        : handleStaffEmailSignIn
                    }
                    className="space-y-3"
                  >
                    {inviteAuthTab === 'set-password' && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Your Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={staffFullName}
                          onChange={(e) => setStaffFullName(e.target.value)}
                          placeholder="e.g., Priya Sharma"
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Invited Staff Email
                      </label>
                      <input
                        type="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="invited.staff@gmail.com"
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {inviteAuthTab === 'set-password'
                          ? 'Create Password (min. 6 characters)'
                          : 'Password'}
                      </label>
                      <div className="relative mt-1">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-10 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((p) => !p)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 whitespace-nowrap"
                    >
                      <KeyRound className="h-4 w-4" />
                      <span>
                        {inviteAuthTab === 'set-password'
                          ? 'Set Password & Verify Invite'
                          : 'Sign In & Claim Invite'}
                      </span>
                    </button>
                  </form>

                  <button
                    type="button"
                    onClick={dismissPendingInvite}
                    className="w-full text-center text-xs font-medium text-slate-500 hover:text-slate-800"
                  >
                    Cancel invite &amp; return to login screen
                  </button>
                </div>
              ) : needsSchoolOnboarding && firebaseUserEmail ? (
                isMasterAdminEmail ? (
                  /* 6A. Master Admin First-Time Workspace Provisioning */
                  <form onSubmit={handleVerifiedSchoolSetup} className="mt-5 space-y-4">
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-xs text-slate-700">
                      Signed in as Super Admin{' '}
                      <strong className="font-mono text-slate-900">{firebaseUserEmail}</strong>.
                      Initialize your central school cloud workspace below.
                    </div>

                    {visibleError && (
                      <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{visibleError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700">
                          Official School Name <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={regSchoolName}
                          onChange={(e) => setRegSchoolName(e.target.value)}
                          placeholder={GLOBAL_APP_TITLE}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Super Admin / Owner Name
                        </label>
                        <input
                          type="text"
                          value={regOwnerName}
                          onChange={(e) => setRegOwnerName(e.target.value)}
                          placeholder="Nitesh Kumar"
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Contact Phone / WhatsApp
                        </label>
                        <input
                          type="tel"
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value)}
                          placeholder="+91 8603219331"
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700">
                          Campus Address / City
                        </label>
                        <input
                          type="text"
                          value={regAddress}
                          onChange={(e) => setRegAddress(e.target.value)}
                          placeholder="Main Campus, District, State"
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700">
                          Workspace Plan Tier
                        </label>
                        <select
                          value={regPlan}
                          onChange={(e) => setRegPlan(e.target.value as SubscriptionPlan)}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                        >
                          <option value="Enterprise">
                            Enterprise SaaS (1 Admin · Max 2 Accountants · 20+ Teachers · Unlimited Directors)
                          </option>
                          <option value="Standard">Standard Institutional Plan</option>
                          <option value="Starter">Starter Campus Plan</option>
                        </select>
                      </div>
                    </div>

                    {legacyInfo.hasRecords && (
                      <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-indigo-200 bg-indigo-50/50 p-3 text-xs text-slate-700">
                        <input
                          type="checkbox"
                          checked={importLegacy}
                          onChange={(e) => setImportLegacy(e.target.checked)}
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                        />
                        <span>
                          Import existing browser records ({legacyInfo.studentCount} students,{' '}
                          {legacyInfo.feeCount} fee receipts from{' '}
                          <strong>{legacyInfo.schoolName}</strong>) into this cloud workspace.
                        </span>
                      </label>
                    )}

                    <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                      <button
                        type="submit"
                        disabled={busy}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 whitespace-nowrap"
                      >
                        {busy ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Building2 className="h-4 w-4" />
                        )}
                        <span>
                          {busy ? 'Initializing School Cloud...' : 'Initialize School Workspace'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={signOutStaff}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  /* 6B. Restricted Unauthorized User Screen */
                  <div className="mt-6 space-y-4">
                    <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-5">
                      <div className="flex items-start gap-3.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-600 text-white">
                          <ShieldAlert className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">
                            School Access Restricted · Authorization Required
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-slate-700">
                            Signed in as{' '}
                            <strong className="font-mono text-slate-900">
                              {firebaseUserEmail}
                            </strong>
                            . Master Admin login via Google is restricted to authorized owner credentials (
                            <span className="font-mono font-semibold">{GLOBAL_CONTACT_EMAIL}</span> /{' '}
                            <span className="font-mono font-semibold">{GLOBAL_CONTACT_PHONE}</span>), and this email is not linked to an active school staff seat.
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2 rounded-lg border border-amber-200 bg-white p-3.5 text-xs text-slate-800">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-slate-500">Super Admin Owner</span>
                          <span className="font-bold text-slate-900">Nitesh Kumar</span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-slate-500">Authorized Phone / WhatsApp</span>
                          <span className="font-mono font-bold text-slate-900 tabular-nums">
                            {GLOBAL_CONTACT_PHONE}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-slate-500">Authorized Owner Email</span>
                          <span className="font-mono font-bold text-slate-900">
                            {GLOBAL_CONTACT_EMAIL}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                        <a
                          href={`https://wa.me/918603219331?text=Hello%20Nitesh%20Kumar,%20I%20would%20like%20to%20request%20school%20access%20for%20my%20account%20(${encodeURIComponent(firebaseUserEmail)})`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>Chat on WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={signOutStaff}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Sign Out &amp; Switch Account</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )
              ) : (
                /* 7. Main Dual-Pathway Login Screen */
                <div className="mt-5 space-y-5">
                  {/* Segmented Pathway Switcher: Main Admin Access vs Staff Credentials Access */}
                  <div
                    role="tablist"
                    aria-label="Authentication Pathway"
                    className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1.5"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={authPathway === 'main-admin'}
                      onClick={() => {
                        setAuthPathway('main-admin');
                        setErrorMsg('');
                        clearGoogleAuthError();
                      }}
                      className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition-all whitespace-nowrap ${
                        authPathway === 'main-admin'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <ShieldCheck
                        className={`h-4 w-4 shrink-0 ${
                          authPathway === 'main-admin' ? 'text-indigo-600' : 'text-slate-400'
                        }`}
                      />
                      <span>Main Admin Access</span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={authPathway === 'staff-login'}
                      onClick={() => {
                        setAuthPathway('staff-login');
                        setErrorMsg('');
                        clearGoogleAuthError();
                      }}
                      className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition-all whitespace-nowrap ${
                        authPathway === 'staff-login'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <KeyRound
                        className={`h-4 w-4 shrink-0 ${
                          authPathway === 'staff-login' ? 'text-indigo-600' : 'text-slate-400'
                        }`}
                      />
                      <span>Staff &amp; Internal User Login</span>
                    </button>
                  </div>

                  {visibleError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      <span>{visibleError}</span>
                    </div>
                  )}

                  {authPathway === 'main-admin' ? (
                    /* Pathway 1: Super Admin / Main Owner Login (Google Redirect Flow) */
                    <div className="space-y-4">
                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-bold text-slate-900">
                              Super Admin / Main Owner Login
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                              Sign in securely via full-page Google OAuth redirect. Automatically validates Master Admin authorization and opens the Admin Dashboard without popup blockers.
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={handleMainAdminGoogleAuth}
                          className="mt-4 flex w-full items-center justify-center gap-3 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-600 disabled:opacity-60 whitespace-nowrap"
                        >
                          {busy ? (
                            <Loader2 className="h-4 w-4 animate-spin text-white" />
                          ) : (
                            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white">
                              <GoogleMark />
                            </span>
                          )}
                          <span>
                            {busy
                              ? 'Redirecting to Google Sign-In...'
                              : 'Main Admin Sign In with Google'}
                          </span>
                          {!busy && <ArrowRight className="h-4 w-4 opacity-80" />}
                        </button>

                        <div className="mt-4 flex flex-col gap-1.5 border-t border-slate-200/80 pt-3.5 text-xs text-slate-600">
                          <p className="font-semibold text-slate-800">
                            Authorized Master Admin Scope
                          </p>
                          <p className="font-mono text-[11px] text-slate-700 tabular-nums">
                            {GLOBAL_CONTACT_EMAIL} · {GLOBAL_CONTACT_PHONE}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Other accounts cannot register schools unless pre-authorized as staff by the Main Admin.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
                        <span className="text-slate-600">
                          Are you a Teacher, Accountant, or Director?
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setAuthPathway('staff-login');
                            setErrorMsg('');
                            clearGoogleAuthError();
                          }}
                          className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap shrink-0"
                        >
                          <span>Use Staff Login</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Pathway 2: Staff & Internal User Login (ID / Password System) */
                    <div className="space-y-4">
                      <form
                        onSubmit={handleStaffEmailSignIn}
                        className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5"
                      >
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">
                            Staff Credentials Access
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            Enter the Email / Login ID and Password issued by your School Main Admin under <strong>05. Staff &amp; User Management</strong>.
                          </p>
                        </div>

                        <div>
                          <label
                            htmlFor="staff-login-email"
                            className="block text-xs font-semibold text-slate-700"
                          >
                            Staff Email / Login ID
                          </label>
                          <input
                            id="staff-login-email"
                            type="email"
                            required
                            autoComplete="username"
                            value={loginEmail}
                            onChange={(e) => setLoginEmail(e.target.value)}
                            placeholder="teacher.name@school.edu.in"
                            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/15"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="staff-login-password"
                            className="block text-xs font-semibold text-slate-700"
                          >
                            Password
                          </label>
                          <div className="relative mt-1.5">
                            <input
                              id="staff-login-password"
                              type={showPassword ? 'text' : 'password'}
                              required
                              autoComplete="current-password"
                              value={loginPassword}
                              onChange={(e) => setLoginPassword(e.target.value)}
                              placeholder="Enter staff password"
                              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/15"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 transition-colors hover:text-slate-700"
                            >
                              {showPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={busy}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60 whitespace-nowrap"
                        >
                          {busy ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <KeyRound className="h-4 w-4" />
                          )}
                          <span>
                            {busy ? 'Verifying Credentials...' : 'Sign In to Staff Workspace'}
                          </span>
                        </button>
                      </form>

                      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
                        <span className="text-slate-600">
                          School Owner or Super Admin?
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setAuthPathway('main-admin');
                            setErrorMsg('');
                            clearGoogleAuthError();
                          }}
                          className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap shrink-0"
                        >
                          <span>Main Admin Google Login</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Clean Footer Metadata */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
              <span>Multi-Tenant Cloud RLS · Isolated School IDs · Strict RBAC</span>
              <span className="font-mono text-[11px] tabular-nums">
                {GLOBAL_CONTACT_PHONE} · {GLOBAL_CONTACT_EMAIL}
              </span>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
