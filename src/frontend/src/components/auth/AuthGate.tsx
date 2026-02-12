import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { login, clear, loginStatus, identity, isInitializing } = useInternetIdentity();
  const queryClient = useQueryClient();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Initializing...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="glass-card p-8 rounded-lg max-w-md w-full mx-4 space-y-6">
          <div className="text-center space-y-2">
            <img 
              src="/assets/generated/pixelpanel-mega-logo.dim_1024x1024.png" 
              alt="PixelPanel MEGA" 
              className="w-24 h-24 mx-auto neon-glow rounded-lg"
            />
            <h1 className="text-3xl font-bold gradient-text">PixelPanel MEGA</h1>
            <p className="text-muted-foreground">
              Minecraft Server Control Panel
            </p>
          </div>
          
          <Button
            onClick={handleAuth}
            disabled={isLoggingIn}
            className="w-full btn-press"
            size="lg"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Logging in...
              </>
            ) : (
              'Login with Internet Identity'
            )}
          </Button>
          
          <p className="text-xs text-center text-muted-foreground">
            Secure authentication powered by Internet Computer
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
