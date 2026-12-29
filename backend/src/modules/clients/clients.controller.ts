import { Request, Response, NextFunction } from 'express';
import { parsePagination, sendPaginated, sendSuccess } from '../../utils/response';
import * as clientsService from './clients.service';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = parsePagination(req.query as Record<string, unknown>);
    const { items, total } = await clientsService.listClients(req.user!, {
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      isActive: typeof req.query.isActive === 'string' ? req.query.isActive : undefined,
      skip,
      limit,
    });
    sendPaginated(res, items, { page, limit, total });
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const client = await clientsService.createClient(req.user!, req.body);
<<<<<<< HEAD
    sendSuccess(res, client, 'Branch created', 201);
=======
    sendSuccess(res, client, 'Client created', 201);
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const client = await clientsService.getClientProfile(String(req.params.clientId));
    sendSuccess(res, client);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const client = await clientsService.updateClient(req.user!, String(req.params.clientId), req.body);
<<<<<<< HEAD
    sendSuccess(res, client, 'Branch updated');
=======
    sendSuccess(res, client, 'Client updated');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  } catch (err) {
    next(err);
  }
}

export async function deactivate(req: Request, res: Response, next: NextFunction) {
  try {
    const client = await clientsService.setClientActiveStatus(
      req.user!,
      String(req.params.clientId),
      false
    );
<<<<<<< HEAD
    sendSuccess(res, client, 'Branch deactivated');
=======
    sendSuccess(res, client, 'Client deactivated');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  } catch (err) {
    next(err);
  }
}

export async function activate(req: Request, res: Response, next: NextFunction) {
  try {
    const client = await clientsService.setClientActiveStatus(
      req.user!,
      String(req.params.clientId),
      true
    );
<<<<<<< HEAD
    sendSuccess(res, client, 'Branch activated');
=======
    sendSuccess(res, client, 'Client activated');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  } catch (err) {
    next(err);
  }
}

export async function listTeam(req: Request, res: Response, next: NextFunction) {
  try {
    const team = await clientsService.listClientTeam(String(req.params.clientId));
    sendSuccess(res, team);
  } catch (err) {
    next(err);
  }
}

export async function assignTeam(req: Request, res: Response, next: NextFunction) {
  try {
    const membership = await clientsService.assignTeamMember(
      req.user!,
      String(req.params.clientId),
      req.body.userId,
      req.body.accessLevel
    );
    sendSuccess(res, membership, 'Team member assigned', 201);
  } catch (err) {
    next(err);
  }
}

export async function removeTeam(req: Request, res: Response, next: NextFunction) {
  try {
    await clientsService.removeTeamMember(
      req.user!,
      String(req.params.clientId),
      String(req.params.userId)
    );
    sendSuccess(res, null, 'Team member removed');
  } catch (err) {
    next(err);
  }
}

export async function publishingHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = parsePagination(req.query as Record<string, unknown>);
    const { items, total } = await clientsService.getClientPublishingHistory(
      String(req.params.clientId),
      { skip, limit }
    );
    sendPaginated(res, items, { page, limit, total });
  } catch (err) {
    next(err);
  }
}
