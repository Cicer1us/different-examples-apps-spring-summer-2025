import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  RawBodyRequest,
  Req,
  Res,
} from '@nestjs/common';
import { AppService } from './app.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { StripeService } from './stripe.service';
import { Request, Response } from 'express';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { CreatePaymentIntentOffSessionDto } from './dto/create-payment-intent-off-session';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly stripeService: StripeService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('users')
  async getUsers() {
    return this.appService.findAllUsers();
  }

  @Get('users/payment-intent-and-customer-session/:email')
  async createPaymentIntentAndCustomerSession(@Param('email') email: string) {
    return this.appService.createStripePaymentIntentAndCustomerSession(email);
  }

  @Get('users/setup-payment-intent/:email')
  async setupStripePaymentIntent(@Param('email') email: string) {
    return this.appService.setupStripePaymentIntent(email);
  }

  @Post('users/payment-intent-off-session')
  async createPaymentIntentOffSession(
    @Body() dto: CreatePaymentIntentOffSessionDto,
  ) {
    return this.appService.createStripePaymentIntentOffSession(
      dto.email,
      dto.paymentMethodId,
    );
  }

  @Post('users')
  async createUser(@Body() dto: CreateUserDto) {
    return this.appService.createUser(dto);
  }

  @Post('stripe-webhook')
  async stripeWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Res() res: Response,
  ) {
    const signature = req.headers['stripe-signature'];

    const endpointSecret = this.configService.get<string>(
      'STRIPE_WEBHOOK_SECRET',
    );

    if (!signature || !endpointSecret) {
      return;
    }

    const body = req.rawBody as Buffer;

    let event: Stripe.Event;

    try {
      event = this.stripeService.stripe.webhooks.constructEvent(
        body,
        signature,
        endpointSecret,
      );

      await this.appService.stripeWebhook(event);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      res.status(HttpStatus.BAD_REQUEST).send(`Webhook Error: ${message}`);
      return;
    }

    res.status(HttpStatus.OK).send('Webhook received');
  }

  @Patch('users')
  async updateUser(@Body() dto: UpdateUserDto) {
    return this.appService.updateUser(dto);
  }

  @Get('users/payment-methods/:email')
  async listUserPaymentMethods(@Param('email') email: string) {
    const result = await this.appService.findUserPaymentMethods(email);

    return result.data;
  }

  @Get('users/:email')
  async findUserByEmail(@Param('email') email: string) {
    return this.appService.findUserByEmail(email);
  }

  @Delete('users/:email')
  async deleteUser(@Param('email') email: string) {
    return this.appService.deleteUser(email);
  }
}
