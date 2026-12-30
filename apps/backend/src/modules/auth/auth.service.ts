import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { User } from '@prisma/client';
import { UserDTO, UserRole } from '@vgym/shared';
import { prisma } from '../../config/prisma';
import { env } from '../../config/env';
import {
  ConflictError,
  UnauthorizedError,
  ValidationError,
} from '../../utils/AppError';
import {
  hashToken,
  parseDurationToMs,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../../utils/jwt';
import {
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from './auth.schema';

const BCRYPT_ROUNDS = 12;

export function toUserDTO(user: User): UserDTO {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    role: user.role as UserRole,
    membershipType: user.membershipType,
    avatarUrl: user.avatarUrl,
    isActive: user.isActive,
    createdAt: user.createdAt.toISOString(),
  };
}

async function issueTokenPair(user: User, deviceInfo?: string) {
  const accessToken = signAccessToken({
    sub: user.id,
    role: user.role as UserRole,
    email: user.email,
  });

  const jti = crypto.randomUUID();
  const refreshToken = signRefreshToken({ sub: user.id, jti });
  const expiresAt = new Date(Date.now() + parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN));

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      deviceInfo: deviceInfo?.slice(0, 255),
      expiresAt,
    },
  });

  return { accessToken, refreshToken };
}

export async function registerUser(input: RegisterInput, deviceInfo?: string) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new ConflictError('Email is already registered');
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      passwordHash,
      phone: input.phone,
      membershipType: input.membershipType ?? 'basic',
      role: 'USER',
    },
  });

  const tokens = await issueTokenPair(user, deviceInfo);

  return {
    user: toUserDTO(user),
    ...tokens,
  };
}

export async function loginUser(input: LoginInput, deviceInfo?: string) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !user.isActive) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!isPasswordValid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const tokens = await issueTokenPair(user, deviceInfo);

  return {
    user: toUserDTO(user),
    ...tokens,
  };
}

export async function refreshUserToken(rawRefreshToken: string, deviceInfo?: string) {
  let payload: { sub: string; jti: string };
  try {
    payload = verifyRefreshToken(rawRefreshToken);
  } catch {
    throw new UnauthorizedError('Invalid or expired refresh token');
  }

  const tokenHash = hashToken(rawRefreshToken);
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!stored || stored.revokedAt || stored.expiresAt < new Date() || !stored.user.isActive) {
    if (stored && !stored.revokedAt) {
      await prisma.refreshToken.updateMany({
        where: { userId: payload.sub, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    throw new UnauthorizedError('Refresh token is invalid or revoked');
  }

  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() },
  });

  const tokens = await issueTokenPair(stored.user, deviceInfo);

  return {
    user: toUserDTO(stored.user),
    ...tokens,
  };
}

export async function logoutUser(rawRefreshToken?: string) {
  if (!rawRefreshToken) return;
  const tokenHash = hashToken(rawRefreshToken);
  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function requestPasswordReset(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) {
    return { message: 'If an account with that email exists, a reset link has been sent.' };
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt,
    },
  });

  return {
    message: 'If an account with that email exists, a reset link has been sent.',
    ...(env.NODE_ENV !== 'production' ? { devResetToken: rawToken } : {}),
  };
}

export async function resetUserPassword(input: ResetPasswordInput) {
  const tokenHash = hashToken(input.token);
  const resetRecord = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
  });

  if (!resetRecord || resetRecord.usedAt || resetRecord.expiresAt < new Date()) {
    throw new ValidationError('Invalid or expired password reset token');
  }

  const passwordHash = await bcrypt.hash(input.newPassword, BCRYPT_ROUNDS);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetRecord.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: resetRecord.id },
      data: { usedAt: new Date() },
    }),
    prisma.refreshToken.updateMany({
      where: { userId: resetRecord.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  return { message: 'Password reset successfully' };
}
