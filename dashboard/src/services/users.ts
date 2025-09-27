
import { User } from "@/types/users.type"; // Assuming User type is defined

const API_BASE = process.env.NEXT_PUBLIC_API_AUTH!;


export interface ErrorResponse {
  message: string;

}

export interface SuccessResponse {
  message: string;
}

export interface AuthResponse extends SuccessResponse {
  user?: User; 
  token?: string; 
}

type RegisterUserResponse = User;


type HTTPMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

async function apiRequest<T>(
  endpoint: string,
  method: HTTPMethod,
  
  body?: Record<string, unknown> | Array<unknown>,
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const options: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(url, options);

  if (!res.ok) {
    let errorData: ErrorResponse = { message: `Request to ${method} ${endpoint} failed with status ${res.status}` };
    try {
      const parsedError = await res.json();
      if (parsedError && typeof parsedError === 'object' && parsedError !== null && 'message' in parsedError && typeof parsedError.message === 'string') {
        errorData = parsedError as ErrorResponse;
      } else if (res.statusText) {
        errorData.message = res.statusText;
      }
    } catch (e) {
      console.warn(`Could not parse error JSON from API response for ${method} ${endpoint}`, e);
    }
    const message = errorData.message || `API request failed with status ${res.status}`;
    console.error("API Request Error:", message, "URL:", url, "Status:", res.status, "Options:", options, "Error Data received:", errorData);
    throw new Error(message);
  }

  if (res.status === 204) { 

    return undefined as T;
  }
  return res.json() as Promise<T>; // Ensure the parsed JSON matches type T
}


// Assumes the API returns the created User object upon successful registration
export async function registerUser(firstName: string, lastName: string, email: string, phoneNumber: string, password: string): Promise<RegisterUserResponse> {
  return apiRequest<RegisterUserResponse>('/users/register', 'POST', { firstName, lastName, email, phoneNumber, password });
}

// Assumes the API returns a simple success message
export async function requestCode(email: string): Promise<SuccessResponse> {
  return apiRequest<SuccessResponse>('/users/request-code', 'POST', { email });
}

// Assumes the API returns user details and/or a token upon successful verification
export async function verify(email: string, code: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/users/verify', 'POST', { email, code });
}

// Assumes the API returns a simple success message
export async function changePassword(email: string, oldPassword: string, newPassword: string): Promise<SuccessResponse> {
  return apiRequest<SuccessResponse>('/users/change-password', 'POST', { email, oldPassword, newPassword });
}

// Assumes the API returns a simple success message
export async function requestPasswordReset(email: string): Promise<SuccessResponse> {
  return apiRequest<SuccessResponse>('/users/request-password-reset', 'POST', { email });
}

// Assumes the API returns a simple success message
export async function resetPassword(email: string, code: string, newPassword: string): Promise<SuccessResponse> {
  return apiRequest<SuccessResponse>('/users/reset-password', 'POST', { email, code, newPassword });
}

// This was already correctly typed assuming 'User' is the response type
export async function getUserDetails(email: string): Promise<User> {
  return apiRequest<User>('/users/details', 'POST', { email });
}

// This was already correctly typed
export async function getAllUsers(): Promise<User[]> {
  return apiRequest<User[]>('/users', 'GET');
}
