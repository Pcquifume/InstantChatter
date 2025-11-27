import { z } from "zod";

export const messageSchema = z.object({
  id: z.string(),
  username: z.string().min(1).max(30),
  content: z.string().min(1).max(1000),
  timestamp: z.number(),
  type: z.enum(["message", "system"]),
});

export const userSchema = z.object({
  id: z.string(),
  username: z.string().min(1).max(30),
});

export const wsMessageSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("join"),
    username: z.string(),
  }),
  z.object({
    type: z.literal("leave"),
    username: z.string(),
  }),
  z.object({
    type: z.literal("message"),
    content: z.string(),
  }),
  z.object({
    type: z.literal("users"),
    users: z.array(userSchema),
  }),
  z.object({
    type: z.literal("chat"),
    message: messageSchema,
  }),
  z.object({
    type: z.literal("history"),
    messages: z.array(messageSchema),
  }),
]);

export type Message = z.infer<typeof messageSchema>;
export type User = z.infer<typeof userSchema>;
export type WSMessage = z.infer<typeof wsMessageSchema>;
