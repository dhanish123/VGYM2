import { Request, Response } from 'express';
import { env } from '../../config/env';
import { UnauthorizedError } from '../../utils/AppError';
import { parseDurationToMs } from '../../utils/jwt';
import * as authService from './auth.service';

const REFRESH_COOKIE_NAME = 'vgym_refresh_token';

function setRefreshCookie(res: Response, token: string) {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'strict' : 'lax',
    maxAge: parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN),
    path: '/api/v1/auth',
  });
}

function clearRefreshCookie(res: Response) {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'strict' : 'lax',
    path: '/api/v1/auth',
  });
}

export async function register(req: Request, res: Response) {
  const result = await authService.registerUser(req.body, req.headers['user-agent']);
  setRefreshCookie(res, result.refreshToken);
  res.status(201).json({
    success: true,
    data: {
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    },
  });
}

export async function login(req: Request, res: Response) {
  const result = await authService.loginUser(req.body, req.headers['user-agent']);
  setRefreshCookie(res, result.refreshToken);
  res.status(200).json({
    success: true,
    data: {
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    },
  });
}

export async function refreshToken(req: Request, res: Response) {
  const token = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
  if (!token) {
    throw new UnauthorizedError('Refresh token is required');
  }

  const result = await authService.refreshUserToken(token, req.headers['user-agent']);
  setRefreshCookie(res, result.refreshToken);
  res.status(200).json({
    success: true,
    data: {
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    },
  });
}

export async function logout(req: Request, res: Response) {
  const token = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
  await authService.logoutUser(token);
  clearRefreshCookie(res);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
}

export async function forgotPassword(req: Request, res: Response) {
  const result = await authService.requestPasswordReset(req.body.email);
  res.status(200).json({
    success: true,
    ...result,
  });
}

export async function resetPassword(req: Request, res: Response) {
  const result = await authService.resetUserPassword(req.body);
  res.status(200).json({
    success: true,
    ...result,
  });
}
