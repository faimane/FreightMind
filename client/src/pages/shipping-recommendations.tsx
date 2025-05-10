import { Helmet } from "react-helmet";
import ShippingRecommendations from "@/components/shipping/ShippingRecommendations";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { HomeIcon } from "lucide-react";

export default function ShippingRecommendationsPage() {
  return (
    <>
      <Helmet>
        <title>AI Shipping Recommendations | FreightMind</title>
        <meta name="description" content="Get intelligent shipping recommendations based on your package details, route, and current weather conditions" />
      </Helmet>
      
      <div className="p-4 md:p-6 space-y-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">
                <HomeIcon className="h-4 w-4 mr-1" />
                Home
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Shipping Recommendations</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">AI Shipping Recommendations</h1>
        </div>
        
        <p className="text-muted-foreground">
          Our AI-powered system analyzes package details, route conditions, and weather data to provide optimized shipping recommendations.
        </p>
        
        <ShippingRecommendations />
      </div>
    </>
  );
}