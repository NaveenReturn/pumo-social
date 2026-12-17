import { Request, Response, NextFunction } from 'express';
import { sendSuccess } from '../../utils/response';
import { extractRequestAuditMeta } from '../../services/audit.service';
import * as authService from './auth.service';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const meta = extractRequestAuditMeta(req);
    const result = await authService.registerUser({ ...req.body, ...meta });
    sendSuccess(res, result, 'Registration successful', 201);
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const meta = extractRequestAuditMeta(req);
    const result = await authService.loginUser({ ...req.body, ...meta });
    sendSuccess(res, result, 'Login successful');
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const meta = extractRequestAuditMeta(req);
    const result = await authService.refreshAuthToken({
      refreshToken: req.body.refreshToken,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });
    sendSuccess(res, result, 'Token refreshed');
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    await authService.logoutUser(req.user!.id, req.body?.refreshToken);
    sendSuccess(res, null, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.initiateForgotPassword(req.body.email);
    sendSuccess(res, result, result.message);
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req: Request, res: Response, next: NextFunction) {
  try {
    await authService.resetPassword(req.body.token, req.body.newPassword);
    sendSuccess(res, null, 'Password has been reset successfully');
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await authService.getCurrentUserProfile(req.user!.id);
    sendSuccess(res, profile);
  } catch (err) {
    next(err);
  }
}

export async function updateMe(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await authService.updateCurrentUserProfile(req.user!.id, req.body);
    sendSuccess(res, updated, 'Profile updated');
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req: Request, res: Response, next: NextFunction) {
  try {
    await authService.changeUserPassword(
      req.user!.id,
      req.body.currentPassword,
      req.body.newPassword
    );
    sendSuccess(res, null, 'Password updated successfully');
  } catch (err) {
    next(err);
  }
}
