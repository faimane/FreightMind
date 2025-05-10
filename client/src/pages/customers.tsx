import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/lib/language-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Search,
  Plus,
  UserPlus,
  Filter,
  Mail,
  Phone,
  MapPin,
  Building,
  Package,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

// Customer type definition
interface Customer {
  id: number;
  customerId: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  status: 'active' | 'inactive' | 'new';
  shipmentCount: number;
}

export default function CustomersPage() {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch customers data (replace with proper API endpoint when available)
  const { data: customers = [], isLoading } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
    retry: false,
    initialData: []
  });

  return (
    <div className="container mx-auto p-4 sm:p-6">
      <div className="flex flex-col lg:flex-row justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{t('pages.customers.title')}</h1>
          <p className="text-muted-foreground mt-1">{t('pages.customers.subtitle')}</p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder={t('common.search_customers')}
              className="w-full pl-9 bg-background border-border"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon" className="shrink-0">
            <Filter className="h-4 w-4" />
          </Button>
          <Button className="shrink-0 gap-1 sm:gap-2">
            <UserPlus className="h-4 w-4" />
            <span className="hidden sm:inline">{t('actions.add_customer')}</span>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="all" className="mt-6">
        <TabsList>
          <TabsTrigger value="all">{t('common.all_customers')}</TabsTrigger>
          <TabsTrigger value="active">{t('common.active')}</TabsTrigger>
          <TabsTrigger value="new">{t('common.new')}</TabsTrigger>
          <TabsTrigger value="inactive">{t('common.inactive')}</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-4">
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-lg">{t('common.all_customers')}</CardTitle>
              <CardDescription>{t('pages.customers.description')}</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-360px)]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('common.customer')}</TableHead>
                      <TableHead className="hidden md:table-cell">{t('common.email')}</TableHead>
                      <TableHead className="hidden lg:table-cell">{t('common.phone')}</TableHead>
                      <TableHead className="hidden xl:table-cell">{t('common.location')}</TableHead>
                      <TableHead>{t('common.status')}</TableHead>
                      <TableHead>{t('common.shipments')}</TableHead>
                      <TableHead className="text-right">{t('common.actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                          {t('common.loading')}
                        </TableCell>
                      </TableRow>
                    ) : customers && customers.length > 0 ? (
                      customers.map((customer) => (
                        <TableRow key={customer.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8 rounded-full">
                                <AvatarFallback className="bg-primary text-primary-foreground">
                                  {customer.name.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">{customer.name}</p>
                                <p className="text-xs text-muted-foreground">ID: {customer.customerId}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                            <div className="flex items-center gap-1.5">
                              <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                              <span>{customer.email}</span>
                            </div>
                          </TableCell>
                          <TableCell className="hidden lg:table-cell">
                            <div className="flex items-center gap-1.5">
                              <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                              <span>{customer.phone}</span>
                            </div>
                          </TableCell>
                          <TableCell className="hidden xl:table-cell">
                            <div className="flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                              <span>{customer.city}, {customer.country}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                customer.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100' : 
                                customer.status === 'inactive' ? 'bg-secondary text-secondary-foreground' : 
                                'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100'
                              }`}
                            >
                              {customer.status}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <Package className="h-3.5 w-3.5 text-muted-foreground" />
                              <span>{customer.shipmentCount}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm">
                              {t('actions.view')}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                          {t('common.no_customers')}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="active" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('common.active_customers')}</CardTitle>
              <CardDescription>{t('pages.customers.active_description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-center py-8 text-muted-foreground">
                {t('common.placeholder_content')}
              </p>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="new" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('common.new_customers')}</CardTitle>
              <CardDescription>{t('pages.customers.new_description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-center py-8 text-muted-foreground">
                {t('common.placeholder_content')}
              </p>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="inactive" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('common.inactive_customers')}</CardTitle>
              <CardDescription>{t('pages.customers.inactive_description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-center py-8 text-muted-foreground">
                {t('common.placeholder_content')}
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}