import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export type PublicRider = {
  id: string;
  riderCode: string;
  name: string;
  phone?: string;
  email?: string;
  availability: string;
  verificationStatus: string;
};

export const CurrentRider = createParamDecorator(
  (_data: unknown, context: ExecutionContext): PublicRider => {
    const request = context.switchToHttp().getRequest<{ user: PublicRider }>();
    return request.user;
  },
);
