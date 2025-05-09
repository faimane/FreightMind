import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Download, Users, Car, Clock } from 'lucide-react';
import { useLanguage } from '@/lib/language-context';

// Define the form schema
const formSchema = z.object({
  driverId: z.string({
    required_error: "Please select a driver",
  }),
  vehicleId: z.string({
    required_error: "Please select a vehicle",
  }),
});

type FormValues = z.infer<typeof formSchema>;

interface Driver {
  id: number;
  username: string;
  email?: string;
}

interface Vehicle {
  id: number;
  license_plate: string;
  model: string;
  carrier_name?: string;
}

export function DriverLocationConfig() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>(null);

  // Define form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      driverId: '',
      vehicleId: '',
    },
  });

  // Fetch drivers
  const { data: drivers, isLoading: isLoadingDrivers } = useQuery<Driver[]>({
    queryKey: ['/api/users', { role: 'driver' }],
    queryFn: () => 
      fetch('/api/users?role=driver').then(res => {
        if (!res.ok) {
          if (res.status === 401) return null;
          throw new Error('Network response was not ok');
        }
        return res.json();
      }),
  });

  // Fetch vehicles
  const { data: vehicles, isLoading: isLoadingVehicles } = useQuery<Vehicle[]>({
    queryKey: ['/api/vehicles'],
    queryFn: () => 
      fetch('/api/vehicles').then(res => {
        if (!res.ok) {
          if (res.status === 401) return null;
          throw new Error('Network response was not ok');
        }
        return res.json();
      }),
  });

  // Mutation to generate driver config
  const generateConfigMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      const response = await fetch('/api/driver-location/generate-config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          driverId: parseInt(data.driverId),
          vehicleId: parseInt(data.vehicleId),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate configuration');
      }

      // This will be a file download, so we need to handle it specially
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = response.headers.get('Content-Disposition')?.split('filename=')[1].replace(/"/g, '') || 'driver-config.json';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: t('Configuration Generated'),
        description: t('The driver configuration file has been downloaded.'),
        variant: 'default',
      });
      form.reset();
    },
    onError: (error: Error) => {
      toast({
        title: t('Error'),
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Handle form submission
  const onSubmit = (data: FormValues) => {
    generateConfigMutation.mutate(data);
  };

  // Handle driver selection
  const handleDriverChange = (value: string) => {
    setSelectedDriverId(value);
    form.setValue('driverId', value);
  };

  return (
    <div>
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>{t('Generate Driver Location Configuration')}</CardTitle>
          <CardDescription>
            {t('Create a configuration file for a driver to enable automatic location tracking.')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="driverId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('Driver')}</FormLabel>
                    <Select
                      onValueChange={handleDriverChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t('Select a driver')} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {drivers?.map((driver: Driver) => (
                          <SelectItem key={driver.id} value={driver.id.toString()}>
                            {driver.username} {driver.email ? `(${driver.email})` : ''}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      {t('The driver who will use this configuration file.')}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="vehicleId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('Vehicle')}</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t('Select a vehicle')} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {vehicles?.map((vehicle: Vehicle) => (
                          <SelectItem key={vehicle.id} value={vehicle.id.toString()}>
                            {vehicle.license_plate} - {vehicle.model}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      {t('The vehicle that the driver will be tracking.')}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full"
                disabled={generateConfigMutation.isPending || !form.formState.isValid}
              >
                {generateConfigMutation.isPending ? (
                  t('Generating...')
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" />
                    {t('Generate Configuration File')}
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex-col space-y-4">
          <div className="rounded-md bg-muted p-4">
            <div className="flex items-start space-x-2">
              <Clock className="mt-0.5 h-5 w-5 text-blue-600" />
              <div className="flex-1">
                <h4 className="text-sm font-medium">{t('Location Update Interval')}</h4>
                <p className="text-sm text-muted-foreground">
                  {t('Locations will be updated every 2 minutes to minimize battery usage.')}
                </p>
              </div>
            </div>
          </div>
          <div className="text-sm text-muted-foreground">
            {t('Send this configuration file to the driver. When they upload it in the Driver App, their location will be automatically tracked and shown on the map.')}
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}