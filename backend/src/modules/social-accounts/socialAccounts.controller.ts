import { Request, Response, NextFunction } from 'express';
import { ConnectionStatus, PlatformType } from '@prisma/client';
import { sendSuccess } from '../../utils/response';
import { BadRequestError } from '../../utils/errors';
import * as service from './socialAccounts.service';

export async function getPlatforms(_req: Request, res: Response, next: NextFunction) {
  try {
    sendSuccess(res, service.getPlatformsMetadata());
  } catch (err) {
    next(err);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const accounts = await service.listSocialAccounts(req.user!, {
      clientId: typeof req.query.clientId === 'string' ? req.query.clientId : undefined,
      platformType:
        typeof req.query.platformType === 'string'
          ? (req.query.platformType.toUpperCase() as PlatformType)
          : undefined,
      connectionStatus:
        typeof req.query.connectionStatus === 'string'
          ? (req.query.connectionStatus.toUpperCase() as ConnectionStatus)
          : undefined,
    });
    sendSuccess(res, accounts);
  } catch (err) {
    next(err);
  }
}

export async function initOAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const platform = service.parsePlatformParam(String(req.params.platform));
    const result = await service.initiateOAuthFlow(
      req.user!,
      platform,
      req.body.clientId,
      req.body.redirectUrl
    );
    sendSuccess(res, result, 'OAuth authorization URL generated');
  } catch (err) {
    next(err);
  }
}

export async function oauthCallback(req: Request, res: Response, next: NextFunction) {
  try {
    const platform = service.parsePlatformParam(String(req.params.platform));
    const code = typeof req.query.code === 'string' ? req.query.code : '';
    const state = typeof req.query.state === 'string' ? req.query.state : '';
    const oauthError = typeof req.query.error === 'string' ? req.query.error : '';

    if (oauthError) {
      throw new BadRequestError(
        `OAuth provider returned error: ${oauthError} (${req.query.error_description || ''})`
      );
    }
    if (!code || !state) {
      throw new BadRequestError('Missing OAuth code or state parameter');
    }

    const result = await service.completeOAuthCallback({ platform, code, state });

    if (result.redirectUrl) {
      const target = new URL(result.redirectUrl);
      target.searchParams.set('status', 'connected');
      target.searchParams.set('platform', platform);
      target.searchParams.set('count', String(result.connectedAccounts.length));
      res.redirect(target.toString());
      return;
    }

    sendSuccess(res, result, `Connected ${result.connectedAccounts.length} account(s)`);
  } catch (err) {
    next(err);
  }
}

export async function refreshToken(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await service.refreshSocialAccountToken(
      req.user!,
      String(req.params.accountId)
    );
    sendSuccess(res, updated, 'Token refreshed successfully');
  } catch (err) {
    next(err);
  }
}

export async function disconnect(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await service.disconnectSocialAccount(
      req.user!,
      String(req.params.accountId)
    );
    sendSuccess(res, updated, 'Social account disconnected');
  } catch (err) {
    next(err);
  }
}
<<<<<<< HEAD

export async function syncMetaEnvToken(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.syncMetaAccountsFromEnvToken(req.user!, req.body.clientId);
    sendSuccess(
      res,
      result,
      `Connected ${result.connectedAccounts.length} Meta account(s) from backend token`
    );
  } catch (err) {
    next(err);
  }
}
=======
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
