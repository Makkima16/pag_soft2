export interface User {
  id: string; // Assuming your backend provides an ID for each user
  fullName: string;
  email: string;
  role: 'admin' | 'manager' | 'dispatcher' | 'deliver' | string;
  phoneNumber?: string;
}