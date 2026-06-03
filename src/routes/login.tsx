import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { ArrowLeft, Dices } from 'lucide-react';
import { useEffect } from 'react';

import { AuthForm } from '@/components/auth';
import { useAuth } from '@/components/providers';
import { Skeleton } from '@/components/ui/skeleton';

export const Route = createFileRoute('/login')({
  component: LoginPage,
});

function LoginPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate({ to: '/' });
    }
  }, [isAuthenticated, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          {/* Logo skeleton */}
          <div className="flex flex-col items-center gap-4">
            <Skeleton className="size-12 rounded-xl" />
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          {/* Form skeleton */}
          <div className="space-y-4 rounded-xl border p-6 shadow-sm">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden p-4">
      {/* Subtle background orbs */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="from-primary/15 via-primary/5 absolute top-1/4 left-1/4 h-[400px] w-[400px] -translate-x-1/2 rounded-full bg-radial to-transparent blur-3xl" />
        <div className="absolute right-1/4 bottom-1/4 h-[350px] w-[350px] translate-x-1/2 rounded-full bg-radial from-violet-500/15 via-purple-500/5 to-transparent blur-3xl" />
        <div className="absolute top-1/2 left-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial from-amber-500/10 to-transparent blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Back link */}
        <div className="mb-6">
          <Link
            to="/"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to home
          </Link>
        </div>

        <AuthForm defaultMode="login" onSuccess={() => navigate({ to: '/' })} />

        {/* Footer trust signals */}
        <div className="text-muted-foreground mt-6 flex items-center justify-center gap-2 text-xs">
          <Dices className="size-3.5" />
          <span>Free • Fan-made • Open Source</span>
        </div>
      </div>
    </div>
  );
}
