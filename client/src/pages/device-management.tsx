import { useAuth } from "@/hooks/use-auth";
import { Helmet } from "react-helmet";
import DeviceManager from "@/components/devices/DeviceManager";
import { Redirect } from "wouter";
import { Loader2 } from "lucide-react";

export default function DeviceManagementPage() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/auth" />;
  }

  return (
    <>
      <Helmet>
        <title>Device Management | LogisticsTracker</title>
      </Helmet>
      <div className="container py-8 max-w-6xl">
        <h1 className="text-3xl font-bold mb-6">Device Management</h1>
        <p className="text-muted-foreground mb-8">
          Manage the devices that have access to your account. For security reasons, we track all devices
          that log into your account. Any unrecognized device will require verification via email.
        </p>
        <DeviceManager />
      </div>
    </>
  );
}