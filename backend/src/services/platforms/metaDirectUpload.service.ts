import { env } from '../../config/env';
import { BadRequestError, ServiceUnavailableError } from '../../utils/errors';

export interface MetaDirectUploadInput {
  caption?: string;
  linkUrl?: string;
  imageUrl?: string;
  videoUrl?: string;
  pageId?: string;
  file?: Express.Multer.File;
}

export interface MetaDirectUploadResult {
  platform: 'FACEBOOK';
  pageId: string;
  pageName: string;
  mediaType: 'TEXT' | 'IMAGE' | 'VIDEO';
  externalPostId: string;
  externalPostUrl: string;
  rawResponse: Record<string, any>;
}

interface MetaPageRecord {
  id: string;
  name: string;
  access_token?: string;
  tasks?: string[];
}

function getGraphBase(): string {
  return `https://graph.facebook.com/${env.META_GRAPH_API_VERSION}`;
}

async function resolveTargetPage(requestedPageId?: string): Promise<{
  pageId: string;
  pageName: string;
  pageAccessToken: string;
}> {
  const userToken = env.META_ACCESS_TOKEN?.trim();
  if (!userToken) {
    throw new ServiceUnavailableError(
      'META_ACCESS_TOKEN is not configured in backend/.env',
      undefined,
      'META_TOKEN_NOT_CONFIGURED'
    );
  }

  const accountsUrl = new URL(`${getGraphBase()}/me/accounts`);
  accountsUrl.searchParams.set('fields', 'id,name,access_token,tasks');
  accountsUrl.searchParams.set('access_token', userToken);

  const res = await fetch(accountsUrl.toString());
  const json = (await res.json().catch(() => ({}))) as {
    data?: MetaPageRecord[];
    error?: { message?: string; code?: number };
  };

  if (!res.ok || json.error) {
    throw new BadRequestError(
      json.error?.message || `Failed to load Meta Pages (HTTP ${res.status})`
    );
  }

  const pages = (json.data || []).filter((page) => {
    const tasks = Array.isArray(page.tasks) ? page.tasks : [];
    return (
      Boolean(page.access_token) &&
      (tasks.length === 0 || tasks.includes('CREATE_CONTENT') || tasks.includes('MANAGE'))
    );
  });

  if (pages.length === 0) {
    throw new BadRequestError(
      'No eligible Facebook Pages with publishing access were found for META_ACCESS_TOKEN.'
    );
  }

  const target = requestedPageId
    ? pages.find((p) => String(p.id) === String(requestedPageId))
    : pages[0];

  if (!target || !target.access_token) {
    throw new BadRequestError(
      `Requested Facebook Page ID "${requestedPageId}" was not found or lacks publishing permission.`
    );
  }

  return {
    pageId: String(target.id),
    pageName: String(target.name),
    pageAccessToken: String(target.access_token),
  };
}

async function parseGraphResponse(res: Response): Promise<Record<string, any>> {
  const text = await res.text();
  let json: Record<string, any> = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { rawText: text };
  }
  if (!res.ok || json.error) {
    const msg = json.error?.message || `Meta Graph API returned HTTP ${res.status}`;
    throw new BadRequestError(msg, json.error ? [{ code: json.error.code, type: json.error.type }] : undefined);
  }
  return json;
}

export async function publishDirectToMetaFacebook(
  input: MetaDirectUploadInput
): Promise<MetaDirectUploadResult> {
  const caption = (input.caption || '').trim();
  const linkUrl = (input.linkUrl || '').trim();
  const imageUrl = (input.imageUrl || '').trim();
  const videoUrl = (input.videoUrl || '').trim();
  const file = input.file;

  if (!caption && !file && !imageUrl && !videoUrl && !linkUrl) {
    throw new BadRequestError(
      'Provide at least a caption/message, file, imageUrl, videoUrl, or linkUrl.'
    );
  }

  const { pageId, pageName, pageAccessToken } = await resolveTargetPage(input.pageId);
  const graphBase = getGraphBase();

  // 1. Uploaded Video File (multipart buffer -> works directly from localhost)
  if (file && file.mimetype.startsWith('video/')) {
    const form = new FormData();
    const blob = new Blob([new Uint8Array(file.buffer)], { type: file.mimetype });
    form.append('source', blob, file.originalname || 'video.mp4');
    if (caption) form.append('description', caption);
    form.append('access_token', pageAccessToken);

    const res = await fetch(`${graphBase}/${encodeURIComponent(pageId)}/videos`, {
      method: 'POST',
      body: form,
    });
    const json = await parseGraphResponse(res);
    const id = String(json.id);
    return {
      platform: 'FACEBOOK',
      pageId,
      pageName,
      mediaType: 'VIDEO',
      externalPostId: id,
      externalPostUrl: `https://www.facebook.com/${pageId}/videos/${id}`,
      rawResponse: json,
    };
  }

  // 2. Uploaded Image File (multipart buffer -> works directly from localhost)
  if (file && file.mimetype.startsWith('image/')) {
    const form = new FormData();
    const blob = new Blob([new Uint8Array(file.buffer)], { type: file.mimetype });
    form.append('source', blob, file.originalname || 'image.jpg');
    if (caption) form.append('caption', caption);
    form.append('published', 'true');
    form.append('access_token', pageAccessToken);

    const res = await fetch(`${graphBase}/${encodeURIComponent(pageId)}/photos`, {
      method: 'POST',
      body: form,
    });
    const json = await parseGraphResponse(res);
    const postId = String(json.post_id || json.id);
    return {
      platform: 'FACEBOOK',
      pageId,
      pageName,
      mediaType: 'IMAGE',
      externalPostId: postId,
      externalPostUrl: `https://www.facebook.com/${postId}`,
      rawResponse: json,
    };
  }

  // 3. Video URL
  if (videoUrl) {
    const body = new URLSearchParams({
      file_url: videoUrl,
      access_token: pageAccessToken,
    });
    if (caption) body.set('description', caption);

    const res = await fetch(`${graphBase}/${encodeURIComponent(pageId)}/videos`, {
      method: 'POST',
      body,
    });
    const json = await parseGraphResponse(res);
    const id = String(json.id);
    return {
      platform: 'FACEBOOK',
      pageId,
      pageName,
      mediaType: 'VIDEO',
      externalPostId: id,
      externalPostUrl: `https://www.facebook.com/${pageId}/videos/${id}`,
      rawResponse: json,
    };
  }

  // 4. Image URL
  if (imageUrl) {
    const body = new URLSearchParams({
      url: imageUrl,
      published: 'true',
      access_token: pageAccessToken,
    });
    if (caption) body.set('caption', caption);

    const res = await fetch(`${graphBase}/${encodeURIComponent(pageId)}/photos`, {
      method: 'POST',
      body,
    });
    const json = await parseGraphResponse(res);
    const postId = String(json.post_id || json.id);
    return {
      platform: 'FACEBOOK',
      pageId,
      pageName,
      mediaType: 'IMAGE',
      externalPostId: postId,
      externalPostUrl: `https://www.facebook.com/${postId}`,
      rawResponse: json,
    };
  }

  // 5. Text / Link Feed Post
  const body = new URLSearchParams({
    access_token: pageAccessToken,
  });
  if (caption) body.set('message', caption);
  if (linkUrl) body.set('link', linkUrl);

  const res = await fetch(`${graphBase}/${encodeURIComponent(pageId)}/feed`, {
    method: 'POST',
    body,
  });
  const json = await parseGraphResponse(res);
  const postId = String(json.id);
  return {
    platform: 'FACEBOOK',
    pageId,
    pageName,
    mediaType: 'TEXT',
    externalPostId: postId,
    externalPostUrl: `https://www.facebook.com/${postId}`,
    rawResponse: json,
  };
}
