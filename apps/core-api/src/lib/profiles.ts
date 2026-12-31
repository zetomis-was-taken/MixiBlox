import { randomUUID } from "node:crypto";
import {
  createClient,
  isAuthApiError,
  type AuthError,
} from "@supabase/supabase-js";
import {
  AVATAR_BUCKET,
  type CreateAvatarUploadUrlRequest,
  type CreateAvatarUploadUrlResponse,
  type Profile,
} from "@mixiblox/shared";
import { supabase } from "./supabase.js";
import { logger } from "./logger.js";

const MIME_TO_EXT: Record<
  CreateAvatarUploadUrlRequest["contentType"],
  string
> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

const AVATAR_FILENAME_REGEX = /^[a-zA-Z0-9_-]+\.(png|jpg|webp)$/;
const AVATAR_PUBLIC_PREFIX = `/storage/v1/object/public/${AVATAR_BUCKET}/`;
const AVATAR_LIST_PAGE_SIZE = 100;
const ORPHAN_AVATAR_GRACE_MS = 10 * 60 * 1000;
const DELETION_QUEUE_BATCH_SIZE = 50;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface ProfileRow {
  id: string;
  username: string;
  avatar_url: string | null;
  created_at: string;
}

export class ProfileConflictError extends Error {}
export class InvalidCurrentPasswordError extends Error {}
export class InvalidAvatarPathError extends Error {}
export class AvatarNotFoundError extends Error {}

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    username: row.username,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
  };
}

function isValidUserAvatarPath(userId: string, path: string): boolean {
  const segments = path.split("/");
  return (
    segments.length === 2 &&
    segments[0] === userId &&
    AVATAR_FILENAME_REGEX.test(segments[1])
  );
}

function extractAvatarStoragePath(avatarUrl: string): string | null {
  try {
    const url = new URL(avatarUrl);
    const idx = url.pathname.indexOf(AVATAR_PUBLIC_PREFIX);
    if (idx === -1) {
      return null;
    }
    return decodeURIComponent(
      url.pathname.slice(idx + AVATAR_PUBLIC_PREFIX.length),
    );
  } catch {
    return null;
  }
}

export async function getProfileById(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, avatar_url, created_at")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? mapProfile(data as ProfileRow) : null;
}

export async function updateUsername(
  userId: string,
  username: string,
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .update({ username })
    .eq("id", userId)
    .select("id, username, avatar_url, created_at")
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      throw new ProfileConflictError("Username is already taken");
    }
    throw new Error(error.message);
  }

  return data ? mapProfile(data as ProfileRow) : null;
}

function isInvalidCredentialsError(error: AuthError): boolean {
  if (!isAuthApiError(error)) {
    return false;
  }
  if (error.code === "invalid_credentials") {
    return true;
  }
  return (
    error.status === 400 &&
    !error.code &&
    error.message.toLowerCase() === "invalid login credentials"
  );
}

export async function updatePassword(
  userId: string,
  email: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const authClient = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  );

  const { data: signInData, error: signInError } =
    await authClient.auth.signInWithPassword({
      email,
      password: currentPassword,
    });

  if (signInError) {
    if (isInvalidCredentialsError(signInError)) {
      throw new InvalidCurrentPasswordError("Current password is incorrect");
    }
    throw new Error(signInError.message);
  }

  try {
    const { error: updateError } = await supabase.auth.admin.updateUserById(
      userId,
      { password: newPassword },
    );

    if (updateError) {
      throw new Error(updateError.message);
    }
  } finally {
    const accessToken = signInData.session?.access_token;
    if (accessToken) {
      await authClient.auth.admin.signOut(accessToken, "local").catch((err) => {
        logger.warn({ err, userId }, "Failed to sign out temporary password-check session");
      });
    }
  }
}

function isWithinGracePeriod(
  file: { created_at?: string | null; updated_at?: string | null },
  now: number,
): boolean {
  const timestamp = file.created_at ?? file.updated_at;
  if (!timestamp) {
    return false;
  }
  const parsed = Date.parse(timestamp);
  if (Number.isNaN(parsed)) {
    return false;
  }
  return now - parsed < ORPHAN_AVATAR_GRACE_MS;
}

async function removeUnusedAvatarsForUser(
  userId: string,
  activePath: string | null,
): Promise<number> {
  const now = Date.now();
  const unusedPaths: string[] = [];
  let offset = 0;

  while (true) {
    const { data: files, error } = await supabase.storage
      .from(AVATAR_BUCKET)
      .list(userId, { limit: AVATAR_LIST_PAGE_SIZE, offset });

    if (error) {
      logger.warn(
        { err: error, userId, offset },
        "Failed to list avatars for cleanup",
      );
      break;
    }

    if (!files || files.length === 0) {
      break;
    }

    for (const file of files) {
      if (
        file.id === null ||
        !AVATAR_FILENAME_REGEX.test(file.name) ||
        isWithinGracePeriod(file, now)
      ) {
        continue;
      }
      const filePath = `${userId}/${file.name}`;
      if (filePath !== activePath) {
        unusedPaths.push(filePath);
      }
    }

    if (files.length < AVATAR_LIST_PAGE_SIZE) {
      break;
    }
    offset += AVATAR_LIST_PAGE_SIZE;
  }

  if (unusedPaths.length === 0) {
    return 0;
  }

  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .remove(unusedPaths);
  if (error) {
    logger.warn(
      { err: error, userId, count: unusedPaths.length },
      "Failed to remove unused avatars",
    );
    return 0;
  }
  return unusedPaths.length;
}

async function cleanupUnusedAvatars(userId: string): Promise<void> {
  const current = await getProfileById(userId);
  if (!current) {
    return;
  }

  const activePath = current.avatarUrl
    ? extractAvatarStoragePath(current.avatarUrl)
    : null;
  await removeUnusedAvatarsForUser(userId, activePath);
}

export async function processStorageDeletionQueue(): Promise<number> {
  let deleted = 0;

  while (true) {
    const { data, error } = await supabase
      .from("storage_deletion_queue")
      .select("id, bucket_id, object_path")
      .order("id", { ascending: true })
      .limit(DELETION_QUEUE_BATCH_SIZE);

    if (error) {
      logger.warn({ err: error }, "Failed to read storage deletion queue");
      break;
    }

    const rows = (data ?? []) as Array<{
      id: number;
      bucket_id: string;
      object_path: string;
    }>;
    if (rows.length === 0) {
      break;
    }

    const byBucket = new Map<string, Array<{ id: number; path: string }>>();
    for (const row of rows) {
      const list = byBucket.get(row.bucket_id) ?? [];
      list.push({ id: row.id, path: row.object_path });
      byBucket.set(row.bucket_id, list);
    }

    const completedIds: number[] = [];
    for (const [bucketId, items] of byBucket) {
      const { error: removeError } = await supabase.storage
        .from(bucketId)
        .remove(items.map((item) => item.path));
      if (removeError) {
        logger.warn(
          { err: removeError, bucketId, count: items.length },
          "Failed to remove queued storage objects",
        );
        continue;
      }
      for (const item of items) {
        completedIds.push(item.id);
      }
    }

    if (completedIds.length > 0) {
      const { error: deleteError } = await supabase
        .from("storage_deletion_queue")
        .delete()
        .in("id", completedIds);
      if (deleteError) {
        logger.warn(
          { err: deleteError, count: completedIds.length },
          "Failed to clear processed storage deletion queue rows",
        );
        break;
      }
      deleted += completedIds.length;
    }

    if (rows.length < DELETION_QUEUE_BATCH_SIZE || completedIds.length === 0) {
      break;
    }
  }

  return deleted;
}

export async function sweepOrphanedAvatars(): Promise<number> {
  let removed = 0;
  let offset = 0;

  while (true) {
    const { data: folders, error } = await supabase.storage
      .from(AVATAR_BUCKET)
      .list("", { limit: AVATAR_LIST_PAGE_SIZE, offset });

    if (error) {
      logger.warn({ err: error, offset }, "Failed to list avatar folders");
      break;
    }

    if (!folders || folders.length === 0) {
      break;
    }

    const userIds = folders
      .map((entry) => entry.name)
      .filter((name) => UUID_REGEX.test(name));

    if (userIds.length > 0) {
      const { data: profiles, error: profileError } = await supabase
        .from("profiles")
        .select("id, avatar_url")
        .in("id", userIds);

      if (profileError) {
        logger.warn(
          { err: profileError, count: userIds.length },
          "Failed to load profiles for avatar sweep",
        );
        break;
      }

      const activePaths = new Map<string, string | null>();
      for (const profile of (profiles ?? []) as Array<{
        id: string;
        avatar_url: string | null;
      }>) {
        activePaths.set(
          profile.id,
          profile.avatar_url
            ? extractAvatarStoragePath(profile.avatar_url)
            : null,
        );
      }

      for (const userId of userIds) {
        removed += await removeUnusedAvatarsForUser(
          userId,
          activePaths.get(userId) ?? null,
        );
      }
    }

    if (folders.length < AVATAR_LIST_PAGE_SIZE) {
      break;
    }
    offset += AVATAR_LIST_PAGE_SIZE;
  }

  return removed;
}

export async function runAvatarMaintenance(): Promise<void> {
  try {
    const queuedRemoved = await processStorageDeletionQueue();
    const sweptRemoved = await sweepOrphanedAvatars();
    if (queuedRemoved > 0 || sweptRemoved > 0) {
      logger.info(
        { queuedRemoved, sweptRemoved },
        "Completed avatar storage maintenance",
      );
    }
  } catch (err) {
    logger.warn({ err }, "Avatar storage maintenance failed");
  }
}

export async function createAvatarUploadUrl(
  userId: string,
  contentType: CreateAvatarUploadUrlRequest["contentType"],
): Promise<CreateAvatarUploadUrlResponse> {
  await cleanupUnusedAvatars(userId).catch((err) => {
    logger.warn({ err, userId }, "Failed to clean up unused avatars");
  });

  const path = `${userId}/${randomUUID()}.${MIME_TO_EXT[contentType]}`;

  const { data, error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .createSignedUploadUrl(path);

  if (error) {
    throw new Error(error.message);
  }

  return {
    uploadUrl: data.signedUrl,
    token: data.token,
    path: data.path,
  };
}

export async function confirmAvatarUpload(
  userId: string,
  path: string,
): Promise<Profile | null> {
  if (!isValidUserAvatarPath(userId, path)) {
    throw new InvalidAvatarPathError("Invalid avatar path");
  }

  const { data: exists, error: existsError } = await supabase.storage
    .from(AVATAR_BUCKET)
    .exists(path);

  if (existsError) {
    throw new Error(existsError.message);
  }

  if (!exists) {
    throw new AvatarNotFoundError("Avatar file not found");
  }

  const current = await getProfileById(userId);
  if (!current) {
    return null;
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path);

  const { data, error } = await supabase
    .from("profiles")
    .update({ avatar_url: publicUrl })
    .eq("id", userId)
    .select("id, username, avatar_url, created_at")
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  const oldPath = current.avatarUrl
    ? extractAvatarStoragePath(current.avatarUrl)
    : null;
  if (oldPath && oldPath !== path && isValidUserAvatarPath(userId, oldPath)) {
    try {
      const { error: removeError } = await supabase.storage
        .from(AVATAR_BUCKET)
        .remove([oldPath]);
      if (removeError) {
        logger.warn(
          { err: removeError, userId, path: oldPath },
          "Failed to remove previous avatar",
        );
      }
    } catch (err) {
      logger.warn(
        { err, userId, path: oldPath },
        "Failed to remove previous avatar",
      );
    }
  }

  return data ? mapProfile(data as ProfileRow) : null;
}
