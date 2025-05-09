import React, { useState } from "react";
import { Share2, Copy, Facebook, Twitter, Linkedin, Mail } from "lucide-react";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/lib/language-context";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";

interface ShipmentShareDialogProps {
  shipment: {
    id: number;
    trackingNumber: string;
    origin: string;
    destination: string;
    status: string;
    estimatedDelivery?: string;
    actualDelivery?: string;
  };
  milestone?: string;
  children?: React.ReactNode;
}

export default function ShipmentShareDialog({ 
  shipment, 
  milestone = "status_update",
  children 
}: ShipmentShareDialogProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [shareMessage, setShareMessage] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const [open, setOpen] = useState(false);

  // Generate default sharing templates when dialog opens
  React.useEffect(() => {
    if (open) {
      generateShareContent();
    }
  }, [open, milestone, shipment]);

  // Generate share content based on milestone type
  const generateShareContent = () => {
    const baseUrl = window.location.origin;
    const shipmentUrl = `${baseUrl}/shipments/${shipment.id}`;
    setShareUrl(shipmentUrl);

    let message = "";
    switch (milestone) {
      case "shipped":
        message = t('social.shipped_template', {
          trackingNumber: shipment.trackingNumber,
          origin: shipment.origin,
          destination: shipment.destination
        });
        break;
      case "in_transit":
        message = t('social.in_transit_template', {
          trackingNumber: shipment.trackingNumber,
          origin: shipment.origin,
          destination: shipment.destination
        });
        break;
      case "delivered":
        message = t('social.delivered_template', {
          trackingNumber: shipment.trackingNumber,
          destination: shipment.destination
        });
        break;
      case "delayed":
        message = t('social.delayed_template', {
          trackingNumber: shipment.trackingNumber,
          destination: shipment.destination
        });
        break;
      default:
        message = t('social.status_update_template', {
          trackingNumber: shipment.trackingNumber,
          status: shipment.status.replace('_', ' ')
        });
    }
    setShareMessage(message);
  };

  // Handle share actions
  const handleShare = (platform: string) => {
    const encodedText = encodeURIComponent(shareMessage);
    const encodedUrl = encodeURIComponent(shareUrl);
    
    let shareLink = "";
    
    switch (platform) {
      case "facebook":
        shareLink = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`;
        break;
      case "twitter":
        shareLink = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`;
        break;
      case "linkedin":
        shareLink = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
        break;
      case "email":
        shareLink = `mailto:?subject=${encodeURIComponent(t('social.email_subject'))}&body=${encodedText}%0A%0A${encodedUrl}`;
        break;
      default:
        return;
    }
    
    // Open share link in a new window
    window.open(shareLink, "_blank", "width=600,height=400");
    
    toast({
      title: t('social.shared_title'),
      description: t('social.shared_on', { platform: platform }),
    });
    
    // Close dialog
    setOpen(false);
  };

  // Handle copy to clipboard
  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    toast({
      title: t('social.link_copied'),
      description: t('social.link_copied_description'),
    });
  };

  // Handle copy text and link
  const handleCopyTextAndLink = () => {
    const textToShare = `${shareMessage}\n\n${shareUrl}`;
    navigator.clipboard.writeText(textToShare);
    toast({
      title: t('social.text_copied'),
      description: t('social.text_copied_description'),
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" size="sm" className="gap-1">
            <Share2 className="h-4 w-4" />
            <span>{t('social.share')}</span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('social.share_shipment')}</DialogTitle>
          <DialogDescription>
            {t('social.share_description')}
          </DialogDescription>
        </DialogHeader>
        
        <Tabs defaultValue="social" className="mt-2">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="social">{t('social.social_media')}</TabsTrigger>
            <TabsTrigger value="customize">{t('social.customize')}</TabsTrigger>
          </TabsList>
          
          <TabsContent value="social" className="space-y-4 py-4">
            <div className="flex flex-col space-y-2">
              <Label htmlFor="sharePreview">{t('social.share_preview')}</Label>
              <div className="rounded-md border p-4 text-sm">
                {shareMessage}
                <div className="mt-2 text-muted-foreground text-xs truncate">
                  {shareUrl}
                </div>
              </div>
            </div>
            
            <div className="flex justify-center space-x-2 pt-2">
              <Button 
                onClick={() => handleShare("facebook")} 
                variant="outline" 
                size="icon"
                className="rounded-full bg-[#1877F2] hover:bg-[#1877F2]/90 text-white border-none"
              >
                <Facebook className="h-5 w-5" />
                <span className="sr-only">Facebook</span>
              </Button>
              <Button 
                onClick={() => handleShare("twitter")} 
                variant="outline" 
                size="icon"
                className="rounded-full bg-[#1DA1F2] hover:bg-[#1DA1F2]/90 text-white border-none"
              >
                <Twitter className="h-5 w-5" />
                <span className="sr-only">Twitter</span>
              </Button>
              <Button 
                onClick={() => handleShare("linkedin")} 
                variant="outline" 
                size="icon"
                className="rounded-full bg-[#0A66C2] hover:bg-[#0A66C2]/90 text-white border-none"
              >
                <Linkedin className="h-5 w-5" />
                <span className="sr-only">LinkedIn</span>
              </Button>
              <Button 
                onClick={() => handleShare("email")} 
                variant="outline" 
                size="icon"
                className="rounded-full bg-gray-600 hover:bg-gray-700 text-white border-none"
              >
                <Mail className="h-5 w-5" />
                <span className="sr-only">Email</span>
              </Button>
            </div>
            
            <div className="flex items-center pt-4">
              <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
              <span className="flex-shrink mx-4 text-muted-foreground text-sm">{t('common.or')}</span>
              <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
            </div>
            
            <div className="flex space-x-2">
              <Button variant="outline" className="flex-1" onClick={handleCopyLink}>
                <Copy className="h-4 w-4 mr-2" />
                {t('social.copy_link')}
              </Button>
              <Button variant="outline" className="flex-1" onClick={handleCopyTextAndLink}>
                <Copy className="h-4 w-4 mr-2" />
                {t('social.copy_text_and_link')}
              </Button>
            </div>
          </TabsContent>
          
          <TabsContent value="customize" className="space-y-4 py-4">
            <div className="flex flex-col space-y-2">
              <Label htmlFor="customMessage">{t('social.customize_message')}</Label>
              <Textarea 
                id="customMessage" 
                value={shareMessage} 
                onChange={(e) => setShareMessage(e.target.value)}
                className="resize-none" 
                rows={4}
              />
            </div>
            
            <div className="flex flex-col space-y-2">
              <Label htmlFor="shareLink">{t('social.share_link')}</Label>
              <div className="flex space-x-2">
                <Input 
                  id="shareLink" 
                  value={shareUrl} 
                  onChange={(e) => setShareUrl(e.target.value)}
                  className="flex-1"
                />
                <Button variant="outline" size="icon" onClick={handleCopyLink}>
                  <Copy className="h-4 w-4" />
                  <span className="sr-only">{t('social.copy')}</span>
                </Button>
              </div>
            </div>
            
            <div className="pt-4">
              <Button className="w-full" onClick={handleCopyTextAndLink}>
                <Copy className="h-4 w-4 mr-2" />
                {t('social.copy_to_clipboard')}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
        
        <DialogFooter className="flex items-center justify-between sm:justify-between">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            {t('common.cancel')}
          </Button>
          <div className="text-xs text-muted-foreground italic">
            {t('social.privacy_note')}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}