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
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-sm font-medium text-primary">
              #{shipment.trackingNumber}
            </h3>
            <div className="mt-1 space-y-1">
              <p className="text-xs text-gray-500">
                {t('common.created')}: {formatDate(shipment.createdAt)}
              </p>
              <div className="flex items-center space-x-2">
                <Badge variant="outline" className="text-xs">
                  {getShipmentTypeLabel()}
                </Badge>
                <Badge className={`text-xs flex items-center space-x-1 ${getStatusClass()}`}>
                  {getStatusIcon()}
                  <span>{getStatusLabel()}</span>
                </Badge>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-3 border-t border-gray-100 pt-3">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <p className="text-xs text-gray-500">{t('shipment.origin')}</p>
              <p className="font-medium">{shipment.origin}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">{t('shipment.destination')}</p>
              <p className="font-medium">{shipment.destination}</p>
            </div>
          </div>
        </div>
        
        <div className="mt-3 border-t border-gray-100 pt-3">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <p className="text-xs text-gray-500">{t('shipment.estimated_delivery')}</p>
              <p className="font-medium">{formatDate(shipment.estimatedDelivery)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">{t('shipment.actual_delivery')}</p>
              <p className="font-medium">
                {shipment.status === "delivered" 
                  ? formatDate(shipment.actualDelivery) 
                  : t('shipment.shipment_status.pending')}
              </p>
            </div>
          </div>
        </div>
        
        <div className="mt-4 flex justify-end">
          <Link href={`/shipments/${shipment.id}`}>
            <Button size="sm" variant="outline">{t('common.view_details')}</Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
