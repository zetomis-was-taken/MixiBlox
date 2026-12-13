import { z } from "zod";

export const ProfileSchema = z.object({
  id: z.uuid(),
  username: z.string(),
  avatarUrl: z.url().nullable(),
  createdAt: z.iso.datetime({ offset: true }),
});

export type Profile = z.infer<typeof ProfileSchema>;
