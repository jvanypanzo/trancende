import { Card, CardContent } from "@ui/card/CardBase";
import { useAuth } from "@providers/AuthContext";
import { getError } from '@lib/errors';
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  const { user, isLoading } = useAuth();
  const error = getError('NOT_FOUND');

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2">
            <AlertCircle className="h-8 w-8 text-red-500" />
            <h1 className="text-2xl font-bold text-gray-900">{error.title}</h1>
          </div>
          <p className="mt-4 text-sm text-gray-600">
            {error.message}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}