import {
  ApprovalDecision,
  ApprovalStage,
  ApprovalStatus,
  DestinationStatus,
  NotificationType,
  PostStatus,
  Prisma,
  RoleCode,
} from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AuthenticatedUser } from '../../types/express';
import { assertClientAccess, getAccessibleClientIds } from '../../middleware/clientScope.middleware';
import { BadRequestError, ForbiddenError, NotFoundError } from '../../utils/errors';
import { recordAuditLog } from '../../services/audit.service';
import { enqueueNotification } from '../../queues';

export async function listApprovals(
  user: AuthenticatedUser,
  filters: {
    clientId?: string;
    decision?: ApprovalDecision;
    skip: number;
    limit: number;
  }
) {
  if (filters.clientId) {
    await assertClientAccess(user, filters.clientId);
  }
  const accessibleIds = await getAccessibleClientIds(user);

  const where: Prisma.ApprovalWhereInput = {
    client: { agencyId: user.agencyId },
    ...(filters.clientId
      ? { clientId: filters.clientId }
      : accessibleIds !== null
        ? { clientId: { in: accessibleIds } }
        : {}),
    ...(filters.decision ? { decision: filters.decision } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.approval.findMany({
      where,
      skip: filters.skip,
      take: filters.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        post: {
          select: {
            id: true,
            title: true,
            baseCaption: true,
            status: true,
            approvalStatus: true,
            scheduledAt: true,
          },
        },
        client: { select: { id: true, clientCode: true, name: true } },
        requestedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        reviewer: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    }),
    prisma.approval.count({ where }),
  ]);

  return { items, total };
}

export async function submitPostForApproval(user: AuthenticatedUser, postId: string) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: { client: true },
  });
  if (!post) throw new NotFoundError('Post not found');
  await assertClientAccess(user, post.clientId);

  if (post.status !== PostStatus.DRAFT && post.approvalStatus !== ApprovalStatus.REJECTED) {
    throw new BadRequestError('Only DRAFT or REJECTED posts can be submitted for approval');
  }

  const stage = post.client.requiresClientApproval
    ? ApprovalStage.CLIENT
    : ApprovalStage.INTERNAL;

  const [approval] = await prisma.$transaction([
    prisma.approval.create({
      data: {
        postId: post.id,
        clientId: post.clientId,
        requestedById: user.id,
        stage,
        decision: ApprovalDecision.PENDING,
      },
    }),
    prisma.post.update({
      where: { id: post.id },
      data: {
        status: PostStatus.PENDING_APPROVAL,
        requiresApproval: true,
        approvalStatus: ApprovalStatus.PENDING,
      },
    }),
    prisma.postDestination.updateMany({
      where: { postId: post.id, status: DestinationStatus.DRAFT },
      data: { status: DestinationStatus.PENDING_APPROVAL },
    }),
  ]);

  await recordAuditLog({
    userId: user.id,
    clientId: post.clientId,
    action: 'approval.submitted',
    resourceType: 'approval',
    resourceId: approval.id,
    newData: { postId: post.id, stage },
  });

  await enqueueNotification({
    mode: 'client_stakeholders',
    clientId: post.clientId,
    type: NotificationType.APPROVAL_REQUESTED,
    title: 'Post awaiting approval',
    message: `${user.firstName} ${user.lastName} submitted "${post.title || post.id}" for ${stage.toLowerCase()} approval.`,
    entityType: 'post',
    entityId: post.id,
    includeRoles:
      stage === ApprovalStage.CLIENT
        ? [RoleCode.CLIENT, RoleCode.SOCIAL_MEDIA_MANAGER, RoleCode.AGENCY_ADMIN, RoleCode.SUPER_ADMIN]
        : [RoleCode.SOCIAL_MEDIA_MANAGER, RoleCode.AGENCY_ADMIN, RoleCode.SUPER_ADMIN],
    excludeUserIds: [user.id],
  });

  return approval;
}

export async function decideApproval(
  user: AuthenticatedUser,
  approvalId: string,
  decision: 'APPROVED' | 'REJECTED',
  comments?: string
) {
  const approval = await prisma.approval.findUnique({
    where: { id: approvalId },
    include: { post: true, client: true },
  });
  if (!approval) throw new NotFoundError('Approval request not found');
  await assertClientAccess(user, approval.clientId);

  if (approval.decision !== ApprovalDecision.PENDING) {
    throw new BadRequestError('This approval request has already been decided');
  }

  // Client role can only review CLIENT-stage approvals
  if (user.roleCode === RoleCode.CLIENT && !approval.client.requiresClientApproval) {
    throw new ForbiddenError('Client approval is not enabled for this client');
  }

  const isApproved = decision === 'APPROVED';

  const [updated] = await prisma.$transaction([
    prisma.approval.update({
      where: { id: approvalId },
      data: {
        decision: isApproved ? ApprovalDecision.APPROVED : ApprovalDecision.REJECTED,
        reviewerId: user.id,
        comments: comments ?? null,
        decidedAt: new Date(),
      },
    }),
    prisma.post.update({
      where: { id: approval.postId },
      data: {
        approvalStatus: isApproved ? ApprovalStatus.APPROVED : ApprovalStatus.REJECTED,
        status: PostStatus.DRAFT,
      },
    }),
    prisma.postDestination.updateMany({
      where: { postId: approval.postId, status: DestinationStatus.PENDING_APPROVAL },
      data: { status: DestinationStatus.DRAFT },
    }),
  ]);

  await recordAuditLog({
    userId: user.id,
    clientId: approval.clientId,
    action: isApproved ? 'approval.approved' : 'approval.rejected',
    resourceType: 'approval',
    resourceId: approvalId,
    newData: { postId: approval.postId, comments },
  });

  await enqueueNotification({
    mode: 'single',
    userId: approval.requestedById,
    clientId: approval.clientId,
    type: isApproved ? NotificationType.POST_APPROVED : NotificationType.POST_REJECTED,
    title: isApproved ? 'Post approved' : 'Post rejected — edits requested',
    message: isApproved
      ? `Your post "${approval.post.title || approval.postId}" was approved and is ready to schedule.`
      : `Your post "${approval.post.title || approval.postId}" was rejected: ${comments || 'No comment provided.'}`,
    entityType: 'post',
    entityId: approval.postId,
  });

  return updated;
}

export async function getPostApprovalHistory(user: AuthenticatedUser, postId: string) {
  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) throw new NotFoundError('Post not found');
  await assertClientAccess(user, post.clientId);

  return prisma.approval.findMany({
    where: { postId },
    orderBy: { createdAt: 'desc' },
    include: {
      requestedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      reviewer: { select: { id: true, firstName: true, lastName: true, email: true } },
    },
  });
}
