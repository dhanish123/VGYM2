import crypto from 'crypto';
import { prisma } from '../../config/prisma';
import { env } from '../../config/env';
import { isRazorpayConfigured, razorpayClient } from '../../config/razorpay';
import {
  AppError,
  NotFoundError,
  ValidationError,
} from '../../utils/AppError';

function verifyHmacSha256(payload: string, signature: string, secret: string): boolean {
  const expected = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const sigBuf = Buffer.from(signature, 'utf8');
  if (expectedBuf.length !== sigBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, sigBuf);
}

export async function createRazorpayOrder(
  userId: string,
  input: {
    items: Array<{ serviceId: string; quantity: number }>;
    shippingAddress: Record<string, string>;
  }
) {
  const serviceIds = [...new Set(input.items.map((i) => i.serviceId))];
  const services = await prisma.gymService.findMany({
    where: { id: { in: serviceIds }, isActive: true },
  });

  const serviceMap = new Map(services.map((s) => [s.id, s]));

  let totalAmount = 0;
  const orderItemsData: Array<{
    serviceId: string;
    quantity: number;
    unitPrice: number;
  }> = [];

  for (const item of input.items) {
    const svc = serviceMap.get(item.serviceId);
    if (!svc) {
      throw new NotFoundError(`Service ${item.serviceId} not found`);
    }
    const unitPrice = Number(svc.price);
    totalAmount += unitPrice * item.quantity;
    orderItemsData.push({
      serviceId: svc.id,
      quantity: item.quantity,
      unitPrice,
    });
  }

  const amountInPaise = Math.round(totalAmount * 100);
  const orderNumber = `VGYM-${Date.now().toString(36).toUpperCase()}`;

  let razorpayOrderId: string;
  if (isRazorpayConfigured && razorpayClient) {
    const rpOrder = await razorpayClient.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: orderNumber,
    });
    razorpayOrderId = rpOrder.id;
  } else if (env.NODE_ENV === 'production') {
    throw new AppError('Razorpay gateway is not configured', 503, 'PAYMENT_UNAVAILABLE');
  } else {
    razorpayOrderId = `order_stub_${crypto.randomBytes(8).toString('hex')}`;
  }

  const createdOrder = await prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        orderNumber,
        userId,
        totalAmount,
        status: 'PENDING',
        shippingAddressJson: JSON.stringify(input.shippingAddress),
        items: {
          create: orderItemsData,
        },
      },
    });

    await tx.payment.create({
      data: {
        orderId: order.id,
        razorpayOrderId,
        amount: totalAmount,
        currency: 'INR',
        status: 'CREATED',
      },
    });

    return order;
  });

  return {
    orderId: createdOrder.id,
    orderNumber: createdOrder.orderNumber,
    razorpayOrderId,
    amount: amountInPaise,
    currency: 'INR',
    keyId: env.RAZORPAY_KEY_ID || 'rzp_test_stub',
  };
}

export async function verifyRazorpayPayment(
  userId: string,
  input: {
    orderId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }
) {
  const payment = await prisma.payment.findUnique({
    where: { razorpayOrderId: input.razorpayOrderId },
    include: { order: true },
  });

  if (!payment || payment.orderId !== input.orderId || payment.order.userId !== userId) {
    throw new NotFoundError('Payment record not found');
  }

  if (isRazorpayConfigured && env.RAZORPAY_KEY_SECRET) {
    const isValid = verifyHmacSha256(
      `${input.razorpayOrderId}|${input.razorpayPaymentId}`,
      input.razorpaySignature,
      env.RAZORPAY_KEY_SECRET
    );
    if (!isValid) {
      await prisma.$transaction([
        prisma.payment.update({
          where: { id: payment.id },
          data: { status: 'FAILED' },
        }),
        prisma.order.update({
          where: { id: payment.orderId },
          data: { status: 'FAILED' },
        }),
      ]);
      throw new ValidationError('Invalid payment signature');
    }
  }

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: {
        razorpayPaymentId: input.razorpayPaymentId,
        razorpaySignature: input.razorpaySignature,
        status: 'CAPTURED',
      },
    }),
    prisma.order.update({
      where: { id: payment.orderId },
      data: { status: 'PAID' },
    }),
  ]);

  return {
    orderId: payment.orderId,
    orderNumber: payment.order.orderNumber,
    status: 'PAID',
  };
}

export async function handleRazorpayWebhook(rawBody: string, signature: string) {
  if (!env.RAZORPAY_WEBHOOK_SECRET) {
    return { received: true, verified: false };
  }

  const isValid = verifyHmacSha256(rawBody, signature, env.RAZORPAY_WEBHOOK_SECRET);
  if (!isValid) {
    throw new ValidationError('Invalid Razorpay webhook signature');
  }

  const event = JSON.parse(rawBody);
  const rpOrderId: string | undefined = event?.payload?.payment?.entity?.order_id;
  const rpPaymentId: string | undefined = event?.payload?.payment?.entity?.id;

  if (event.event === 'payment.captured' && rpOrderId) {
    const payment = await prisma.payment.findUnique({
      where: { razorpayOrderId: rpOrderId },
    });
    if (payment && payment.status !== 'CAPTURED') {
      await prisma.$transaction([
        prisma.payment.update({
          where: { id: payment.id },
          data: {
            razorpayPaymentId: rpPaymentId,
            status: 'CAPTURED',
            rawPayloadJson: rawBody,
          },
        }),
        prisma.order.update({
          where: { id: payment.orderId },
          data: { status: 'PAID' },
        }),
      ]);
    }
  }

  return { received: true, verified: true };
}
