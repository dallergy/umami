'use client';
import { Loading } from '@umami/react-zen';
import Script from 'next/script';
import { useEffect } from 'react';
import {
  useConfig,
  useLoginQuery,
  useNavigation,
  useSubscription,
  useTeamQuery,
  useTwoFactorStatusQuery,
} from '@/components/hooks';
import { PasswordChangeRequiredModal } from '@/components/modals/PasswordChangeRequiredModal';
import { TwoFactorSetupModal } from '@/components/modals/TwoFactorSetupModal';
import { AppHeader } from '@/components/nav/AppHeader';
import { LAST_TEAM_CONFIG } from '@/lib/constants';
import { removeItem, setItem } from '@/lib/storage';
import { UpdateNotice } from './UpdateNotice';

export function App({ children }) {
  const { user, isLoading, error } = useLoginQuery();
  const config = useConfig();
  const { pathname, router, teamId } = useNavigation();
  const { billingStatus, isOwner, isLoading: isSubscriptionLoading } = useSubscription(teamId);
  const isBillingPastDue = config.cloudMode && billingStatus === 'past_due';
  const isBlockedTeam = !!teamId && isBillingPastDue;
  const { isLoading: isTeamLoading, error: teamError } = useTeamQuery(teamId, {
    enabled: !!teamId && (!config.cloudMode || (!isSubscriptionLoading && !isBlockedTeam)),
  });
  const { data: twoFactorStatus } = useTwoFactorStatusQuery(!!user && !config.cloudMode);
  const needsTwoFactorSetup = !!(twoFactorStatus?.isRequired && !twoFactorStatus?.isEnabled);
  const passwordChangeRequired = !!user?.passwordChangeRequired && !config.cloudMode;
  const accessBlocked = needsTwoFactorSetup || passwordChangeRequired;

  useEffect(() => {
    if (teamId) {
      setItem(LAST_TEAM_CONFIG, teamId);
    } else {
      removeItem(LAST_TEAM_CONFIG);
    }
  }, [teamId]);

  useEffect(() => {
    if (teamId && teamError) {
      removeItem(LAST_TEAM_CONFIG);
      router.replace('/');
    }
  }, [teamId, teamError, router]);

  useEffect(() => {
    if (isBillingPastDue && (!teamId || isOwner)) {
      window.location.href = `${process.env.cloudUrl}/settings/billing`;
    }
  }, [isBillingPastDue, isOwner, teamId]);

  if (isLoading || (config.cloudMode && isSubscriptionLoading) || (teamId && isTeamLoading)) {
    return <Loading placement="absolute" />;
  }

  if (error) {
    window.location.href = config.cloudMode
      ? `${process.env.cloudUrl}/login`
      : `${process.env.basePath || ''}/login`;
    return null;
  }

  if (!user) {
    return null;
  }

  if (teamId && teamError) {
    return null;
  }

  if (isBlockedTeam) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <AppHeader />
        <main className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
          <p className="text-lg font-semibold">This team is temporarily unavailable.</p>
          <p className="text-muted-foreground">
            This team&apos;s subscription payment is overdue. Please contact the team owner to
            restore access.
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AppHeader />
      <main
        className="min-w-0 flex-1 overflow-x-clip"
        aria-hidden={accessBlocked || undefined}
        style={accessBlocked ? { pointerEvents: 'none' } : undefined}
      >
        {children}
      </main>
      {needsTwoFactorSetup && <TwoFactorSetupModal required={true} />}
      {passwordChangeRequired && !needsTwoFactorSetup && <PasswordChangeRequiredModal />}
      <UpdateNotice user={user} config={config} />
      {process.env.NODE_ENV === 'production' && !pathname.includes('/share/') && (
        <Script src={`${process.env.basePath || ''}/telemetry.js`} />
      )}
      {process.env.selfTrack && (
        <Script
          async
          data-website-id={process.env.selfTrack}
          src={`${process.env.basePath || ''}/script.js`}
          data-cache="true"
          data-performance="true"
          data-errors="true"
        />
      )}
      {process.env.selfRecord && (
        <Script
          async
          data-website-id={process.env.selfRecord}
          data-sample-rate="1"
          src={`${process.env.basePath || ''}/recorder.js`}
        />
      )}
    </div>
  );
}
