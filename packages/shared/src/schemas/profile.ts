import { z } from "zod";

const MAX_URL_LENGTH = 2048;

export const HttpUrlSchema = z
  .url()
  .max(MAX_URL_LENGTH)
  .refine((value) => {
    try {
      const protocol = new URL(value).protocol;
      return protocol === "http:" || protocol === "https:";
    } catch {
      return false;
    }
  }, "URL must use http or https");

export const ProfileSchema = z.object({
  id: z.uuid(),
  username: z.string(),
  avatarUrl: HttpUrlSchema.nullable(),
  createdAt: z.iso.datetime({ offset: true }),
});

export type Profile = z.infer<typeof ProfileSchema>;
