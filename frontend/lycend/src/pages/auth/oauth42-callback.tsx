import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@providers/AuthContext';

export default function OAuth42Callback() {
  const [, navigate] = useLocation();
  const { setAuthToken } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get URL search params
        const params = new URLSearchParams(window.location.search);
        const token = params.get('token');
        const userId = params.get('user_id');
        const errorParam = params.get('error');
        const errorDescription = params.get('error_description');

        console.log('OAuth callback page loaded');
        console.log('URL params:', { token: token ? '***' : null, userId, errorParam, errorDescription });

        if (errorParam) {
          throw new Error(errorDescription || `OAuth error: ${errorParam}`);
        }

        if (!token || !userId) {
          throw new Error('No authentication token received from server');
        }

        console.log('Processing OAuth callback with token from backend');
        // Set the auth token directly from the response
        setAuthToken(token, userId);

        console.log('OAuth callback successful, redirecting to home');
        // Redirect to home on success
        navigate('/', { replace: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Authentication failed';
        console.error('OAuth callback error:', err);
        console.error('Error message:', message);
        setError(message);
        setIsLoading(false);

        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/login', { replace: true });
        }, 3000);
      }
    };

    handleCallback();
  }, [navigate, setAuthToken]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-red-100 p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Authentication Error</h1>
          <p className="text-gray-700 mb-6">{error}</p>
          <p className="text-sm text-gray-500">Redirecting to login in 3 seconds...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
        <div className="mb-6">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto" />
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Authenticating...</h1>
        <p className="text-gray-600">Please wait while we complete your login with 42.</p>
      </div>
    </div>
  );
}
