import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Link } from "wouter";
import { Check, Truck, Clock, AlertTriangle, XCircle } from "lucide-react";
import { useLanguage } from "@/lib/language-context";

interface ShipmentCardProps {
  shipment: {
    id: number;
    trackingNumber: string;
    origin: string;
    destination: string;
    status: string;
    estimatedDelivery: string;
    actualDelivery?: string;
    createdAt: string;
    shipmentType: string;
  };
}

export default function ShipmentCard({ shipment }: ShipmentCardProps) {
  const { t } = useLanguage();
  
  // Format date for display
  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return t('common.not_available');
    try {
      return format(new Date(dateString), "MMM dd, yyyy");
    } catch (e) {
      return t('common.invalid_date');
    }
  };
  
  // Status indicator logic
  const getStatusIcon = () => {
    switch (shipment.status) {
      case "delivered":
        return <Check className="h-4 w-4" />;
      case "in_transit":
        return <Truck className="h-4 w-4" />;
      case "pending":
        return <Clock className="h-4 w-4" />;
      case "delayed":
        return <AlertTriangle className="h-4 w-4" />;
      case "cancelled":
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };
  
  const getStatusClass = () => {
    switch (shipment.status) {
      case "delivered":
        return "bg-green-100 text-green-800 hover:bg-green-200";
      case "in_transit":
        return "bg-blue-100 text-blue-800 hover:bg-blue-200";
      case "pending":
        return "bg-gray-100 text-gray-800 hover:bg-gray-200";
      case "delayed":
        return "bg-yellow-100 text-yellow-800 hover:bg-yellow-200";
      case "cancelled":
        return "bg-red-100 text-red-800 hover:bg-red-200";
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-200";
    }
  };
  
  const getStatusLabel = () => {
    switch (shipment.status) {
      case "in_transit":
        return t('shipment.shipment_status.in_transit');
      case "pending":
        return t('shipment.shipment_status.pending');
      case "delivered":
        return t('shipment.shipment_status.delivered');
      case "delayed":
        return t('shipment.shipment_status.delayed');
      case "cancelled":
        return t('shipment.shipment_status.cancelled');
      default:
        return shipment.status.charAt(0).toUpperCase() + shipment.status.slice(1).replace(/_/g, ' ');
    }
  };
  
  const getShipmentTypeLabel = () => {
    switch (shipment.shipmentType) {
      case "standard":
        return t('shipment.shipment_type.standard');
      case "express":
        return t('shipment.shipment_type.express');
      case "priority":
        return t('shipment.shipment_type.priority');
      case "maritime":
        return t('shipment.shipment_type.maritime');
      case "airfreight":
        return t('shipment.shipment_type.airfreight');
      default:
        return shipment.shipmentType.charAt(0).toUpperCase() + shipment.shipmentType.slice(1);
    }
  };
  
  return (
    <Card className="hover:shadow-lg transition-all border-gray-100 dark:border-gray-800 overflow-hidden group rounded-lg">
      <div className={`h-1.5 ${
        shipment.status === "delivered" ? "bg-gradient-to-r from-green-400 to-green-600" :
        shipment.status === "in_transit" ? "bg-gradient-to-r from-blue-400 to-blue-600" :
        shipment.status === "delayed" ? "bg-gradient-to-r from-yellow-400 to-yellow-600" :
        shipment.status === "cancelled" ? "bg-gradient-to-r from-red-400 to-red-600" :
        "bg-gradient-to-r from-gray-300 to-gray-400"
      }`} />
      <CardContent className="p-5">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold bg-gradient-to-br from-primary to-blue-600 bg-clip-text text-transparent group-hover:scale-105 transition-transform">
                #{shipment.trackingNumber}
              </h3>
              <Badge variant="outline" className={`text-[10px] font-medium px-2 py-0.5 whitespace-nowrap ${
                shipment.shipmentType === "express" ? "border-amber-300 text-amber-600 bg-amber-50 dark:border-amber-700 dark:text-amber-400 dark:bg-amber-900/30" :
                shipment.shipmentType === "priority" ? "border-purple-300 text-purple-600 bg-purple-50 dark:border-purple-700 dark:text-purple-400 dark:bg-purple-900/30" :
                shipment.shipmentType === "maritime" ? "border-blue-300 text-blue-600 bg-blue-50 dark:border-blue-700 dark:text-blue-400 dark:bg-blue-900/30" :
                shipment.shipmentType === "airfreight" ? "border-sky-300 text-sky-600 bg-sky-50 dark:border-sky-700 dark:text-sky-400 dark:bg-sky-900/30" :
                "border-gray-300 text-gray-600 bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:bg-gray-900/30"
              }`}>
                {getShipmentTypeLabel()}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {t('common.created')}: {formatDate(shipment.createdAt)}
            </p>
          </div>
          <Badge className={`text-xs flex items-center gap-1.5 px-2 py-1 ${getStatusClass()}`}>
            {getStatusIcon()}
            <span>{getStatusLabel()}</span>
          </Badge>
        </div>
        
        <div className="mt-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="grid grid-cols-2 gap-6 relative">
            <div className="relative">
              <p className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-primary"></div>
                {t('shipment.origin')}
              </p>
              <p className="font-medium text-sm truncate">{shipment.origin}</p>
            </div>
            
            {/* Path connecting origin to destination */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
              <div className="relative flex items-center justify-center">
                <div className={`w-16 h-0.5 ${
                  shipment.status === "in_transit" ? "bg-blue-400 animate-pulse" : "bg-gray-200 dark:bg-gray-700"
                }`}></div>
                <div className={`absolute -top-1 left-0 right-0 flex justify-center ${
                  shipment.status === "in_transit" ? "text-blue-500" : "text-gray-400"
                }`}>
                  <Truck className="h-4 w-4 animate-bounce" />
                </div>
              </div>
            </div>
            
            <div className="relative">
              <p className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                {t('shipment.destination')}
              </p>
              <p className="font-medium text-sm truncate">{shipment.destination}</p>
            </div>
          </div>
        </div>
        
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="bg-blue-50/80 dark:bg-blue-900/20 rounded-lg p-3 border border-blue-100 dark:border-blue-900/30 shadow-sm relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-100/50 to-transparent dark:from-blue-900/20 dark:to-transparent"></div>
            <div className="relative">
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-1 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {t('shipment.estimated_delivery')}
              </p>
              <p className="font-semibold text-blue-700 dark:text-blue-300">{formatDate(shipment.estimatedDelivery)}</p>
            </div>
          </div>
          
          <div className={`rounded-lg p-3 border shadow-sm relative overflow-hidden ${
            shipment.status === "delivered"
              ? "bg-green-50/80 dark:bg-green-900/20 border-green-100 dark:border-green-900/30"
              : "bg-gray-50/80 dark:bg-gray-800/50 border-gray-100 dark:border-gray-800"
          }`}>
            <div className={`absolute inset-0 ${
              shipment.status === "delivered"
                ? "bg-gradient-to-br from-green-100/50 to-transparent dark:from-green-900/20 dark:to-transparent"
                : "bg-gradient-to-br from-gray-100/50 to-transparent dark:from-gray-900/10 dark:to-transparent"
            }`}></div>
            <div className="relative">
              <p className={`text-xs font-medium mb-1 flex items-center gap-1 ${
                shipment.status === "delivered"
                  ? "text-green-600 dark:text-green-400"
                  : "text-muted-foreground"
              }`}>
                {shipment.status === "delivered" ? <Check className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                {t('shipment.actual_delivery')}
              </p>
              <p className={`font-semibold ${
                shipment.status === "delivered"
                  ? "text-green-700 dark:text-green-300"
                  : "text-gray-500 dark:text-gray-400"
              }`}>
                {shipment.status === "delivered" 
                  ? formatDate(shipment.actualDelivery) 
                  : t('shipment.shipment_status.pending')}
              </p>
            </div>
          </div>
        </div>
        
        <div className="mt-5 flex justify-end">
          <Link href={`/shipments/${shipment.id}`}>
            <Button 
              size="sm" 
              className="bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 text-white shadow-sm hover:shadow group-hover:scale-105 transition-all"
            >
              {t('common.view_details')}
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
