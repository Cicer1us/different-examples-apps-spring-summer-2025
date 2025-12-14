import { IsString } from 'class-validator';

export class CreatePaymentIntentOffSessionDto {
  @IsString()
  paymentMethodId: string;

  @IsString()
  email: string;
}
