export interface User {
  id: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
  createdAt?: Date;
  updatedAt?: Date;
  driver?: Driver;
}

export interface Driver {
  id: number;
  userId: string;
  vehicleType?: string;
  vehicleNumber?: string;
  currentLocation?: any;
  isOnDuty?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}