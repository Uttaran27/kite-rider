import { apiClient, getErrorMessage } from '../../services/api/client';
import { Rider } from '../../types/rider';
import { RegisterFormValues } from './authSchemas';
import { LoginFormValues } from './loginSchema';

type LoginResponse = {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    tokenType: string;
    expiresIn: string;
    rider: Rider;
  };
};

type MeResponse = {
  success: boolean;
  message: string;
  data: {
    rider: Rider;
  };
};

type RegisterResponse = {
  success: boolean;
  message: string;
  data: { rider: Rider };
};

type ForgotPasswordResponse = {
  success: boolean;
  message: string;
  /** Only present outside production, because no email provider is configured. */
  data: { devResetCode?: string };
};

type MessageResponse = {
  success: boolean;
  message: string;
};

export async function loginRequest(values: LoginFormValues): Promise<LoginResponse['data']> {
  try {
    const { data } = await apiClient.post<LoginResponse>('/auth/login', {
      identifier: values.identifier.trim(),
      password: values.password,
    });
    return data.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Incorrect email or password.'));
  }
}

export async function registerRequest(values: RegisterFormValues): Promise<Rider> {
  try {
    const { data } = await apiClient.post<RegisterResponse>('/auth/register', {
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
    });
    return data.data.rider;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Could not create your account.'));
  }
}

export async function forgotPasswordRequest(
  email: string,
): Promise<{ message: string; devResetCode?: string }> {
  try {
    const { data } = await apiClient.post<ForgotPasswordResponse>('/auth/forgot-password', {
      identifier: email.trim(),
    });
    return { message: data.message, devResetCode: data.data.devResetCode };
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Could not request a reset code.'));
  }
}

export async function resetPasswordRequest(input: {
  email: string;
  code: string;
  newPassword: string;
}): Promise<string> {
  try {
    const { data } = await apiClient.post<MessageResponse>('/auth/reset-password', {
      identifier: input.email.trim(),
      code: input.code.trim(),
      newPassword: input.newPassword,
    });
    return data.message;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Could not reset your password.'));
  }
}

export async function fetchCurrentRider(): Promise<Rider> {
  try {
    const { data } = await apiClient.get<MeResponse>('/auth/me');
    return data.data.rider;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Session expired. Please log in again.'));
  }
}
