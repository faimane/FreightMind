import { Helmet } from "react-helmet";
import MessagingLayout from "@/components/messaging/MessagingLayout";
import { useLanguage } from "@/lib/language-context";

const MessagingPage = () => {
  const { t } = useLanguage();

  return (
    <>
      <Helmet>
        <title>{t('messaging.title')} | FreightMind</title>
      </Helmet>
      <div className="container mx-auto px-4 py-6 h-[calc(100vh-4rem)]">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">{t('messaging.title')}</h1>
        </div>
        
        <div className="bg-card border rounded-lg shadow-sm h-[calc(100%-3.5rem)] overflow-hidden">
          <MessagingLayout />
        </div>
      </div>
    </>
  );
};

export default MessagingPage;