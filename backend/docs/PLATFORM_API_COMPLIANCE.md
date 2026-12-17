# Official Social Media Platform API Compliance Guide

This backend strictly uses **official OAuth 2.0 flows and official platform REST/Graph APIs**. It never collects social media passwords and never simulates publishing responses.

---

## 1. Facebook Pages (Meta Graph API)

- **Eligible Accounts**: Facebook **Pages** only. Personal Facebook profiles are not supported by Meta for third-party publishing.
- **Required User Page Task**: The authenticating user must hold `CREATE_CONTENT` or `MANAGE` task on the Page.
- **Required OAuth Scopes**:
  - `pages_show_list` — Enumerate managed Pages via `/me/accounts`.
  - `pages_read_engagement` — Read Page engagement and content metadata.
  - `pages_manage_posts` — Publish text, link, photo, multi-photo, and video posts.
  - `read_insights` — Read Page Insights (`page_impressions`, `page_impressions_unique`, `page_post_engagements`).
- **Token Lifecycle**:
  1. Short-lived User Access Token → exchanged via `fb_exchange_token` for ~60-day Long-Lived User Access Token.
  2. `GET /me/accounts` returns a **Page Access Token** per Page. Page Access Tokens derived from long-lived user tokens do not expire on a timer unless revoked, password changed, or Page role removed.
- **Supported Formats**: Text, Link, Single Photo (`/{page-id}/photos`), Multi-Photo (unpublished photos + `attached_media` on `/{page-id}/feed`), Video (`/{page-id}/videos`). Max caption: 63,206 chars.
- **App Review**: Development Mode works for App Admins/Developers/Testers. Publishing for external agency clients requires **Meta App Review (Advanced Access)** for `pages_manage_posts`, `pages_read_engagement`, and `read_insights`.
- **Rate Limits**: Meta Business Use Case (BUC) dynamic limits (`X-Business-Use-Case-Usage` header; error codes `4`, `17`, `32`, `613`, `80002`). Handled as retryable `RATE_LIMITED` in BullMQ.

---

## 2. Instagram Professional Accounts (Instagram Content Publishing API)

- **Eligible Accounts**: Instagram **Business** or **Creator** (Professional) accounts **linked to a Facebook Page**. Personal Instagram accounts are rejected by Meta.
- **Required OAuth Scopes**:
  - `pages_show_list`
  - `pages_read_engagement`
  - `instagram_basic`
  - `instagram_content_publish`
  - `instagram_manage_insights`
- **Supported Formats**:
  - **Text-only posts are NOT supported** by Instagram's API. Every post requires at least one publicly reachable HTTPS media URL (`STORAGE_PROVIDER=s3` with public/CDN URL is required in production).
  - Single Image (JPEG/PNG, max 8MB), Reels Video (MP4/MOV, max 100MB), and Carousels (up to 10 items). Max caption: 2,200 chars, max 30 hashtags.
- **Publishing Flow Implemented**:
  1. Pre-check dynamic rolling 24h quota: `GET /{ig-user-id}/content_publishing_limit?fields=config,quota_usage`.
  2. Create container(s): `POST /{ig-user-id}/media`.
  3. Poll container readiness: `GET /{container-id}?fields=status_code` until `FINISHED`.
  4. Publish container: `POST /{ig-user-id}/media_publish`.
- **App Review**: Requires Meta App Review for Advanced Access on `instagram_content_publish` and `instagram_manage_insights`.
- **Rate Limits**: Rolling 24-hour publishing cap (checked dynamically; error code `9`, subcode `2207042`) + Meta BUC headers.

---

## 3. LinkedIn Organization Pages (LinkedIn Community Management API)

- **Eligible Accounts**: LinkedIn **Organization (Company) Pages** (`urn:li:organization:{id}`). Authenticating user must hold `ADMINISTRATOR`, `CONTENT_ADMIN`, or `DIRECT_SPONSORED_CONTENT_POSTER` approved role on the Organization Page.
- **Required API Product**: **Community Management API** (restricted product; must be requested and approved in the LinkedIn Developer Portal).
- **Required OAuth Scopes**:
  - `w_organization_social` — Publish posts as the organization.
  - `r_organization_social` — Read organization posts and share statistics.
  - `rw_organization_admin` — Discover administered organizations via `/rest/organizationAcls`.
- **Required Headers**:
  - `Linkedin-Version: YYYYMM` (configurable via `LINKEDIN_API_VERSION`; LinkedIn sunsets monthly versions after ~12 months).
  - `X-Restli-Protocol-Version: 2.0.0`.
- **Token Lifecycle**: Access tokens expire (~60 days) and support OAuth `grant_type=refresh_token` refresh (implemented in `LinkedInPlatformService.refreshToken` and triggered automatically by the publishing worker when expiring soon).
- **Supported Formats**: Text posts, Single Image, Multi-Image (up to 9), Video (initialized & finalized via `/rest/videos`). Images and videos cannot be mixed in one post. Max caption: 3,000 chars.
- **Analytics**: Uses `/rest/organizationalEntityShareStatistics` and `/rest/networkSizes`. Any metric omitted or restricted by LinkedIn (such as `saves`) is stored as `null` and surfaced in `unavailableMetrics`.
