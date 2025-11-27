import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const rooms = pgTable("rooms", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: varchar("id", { length: 36 }).primaryKey(),
  roomId: varchar("room_id", { length: 36 }).notNull().references(() => rooms.id),
  username: text("username").notNull(),
  content: text("content").notNull(),
  type: text("type").notNull().default("message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const reactions = pgTable("reactions", {
  id: varchar("id", { length: 36 }).primaryKey(),
  messageId: varchar("message_id", { length: 36 }).notNull().references(() => messages.id),
  username: text("username").notNull(),
  emoji: text("emoji").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const roomsRelations = relations(rooms, ({ many }) => ({
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one, many }) => ({
  room: one(rooms, {
    fields: [messages.roomId],
    references: [rooms.id],
  }),
  reactions: many(reactions),
}));

export const reactionsRelations = relations(reactions, ({ one }) => ({
  message: one(messages, {
    fields: [reactions.messageId],
    references: [messages.id],
  }),
}));

export const insertRoomSchema = createInsertSchema(rooms).omit({ createdAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ createdAt: true });
export const insertReactionSchema = createInsertSchema(reactions).omit({ createdAt: true });

export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type InsertReaction = z.infer<typeof insertReactionSchema>;
export type Room = typeof rooms.$inferSelect;
export type DbMessage = typeof messages.$inferSelect;
export type Reaction = typeof reactions.$inferSelect;

export const usernameSchema = z.string()
  .min(3, "Le pseudo doit contenir au moins 3 caractères")
  .max(15, "Le pseudo ne peut pas dépasser 15 caractères")
  .regex(/^[a-zA-Z0-9_-]+$/, "Le pseudo ne peut contenir que des lettres, chiffres, tirets et underscores")
  .refine(
    (username) => !["Admin", "System", "Server", "Moderator", "Bot", "Administrator"].includes(username),
    "Ce pseudo est réservé"
  );

export const messageSchema = z.object({
  id: z.string(),
  roomId: z.string(),
  username: z.string().min(1).max(30),
  content: z.string().min(1).max(500),
  timestamp: z.number(),
  type: z.enum(["message", "system"]),
  reactions: z.array(z.object({
    emoji: z.string(),
    users: z.array(z.string()),
  })).optional(),
});

export const userSchema = z.object({
  id: z.string(),
  username: usernameSchema,
});

export const roomInfoSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
});

export const wsMessageSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("join"),
    username: usernameSchema,
    roomId: z.string().optional(),
  }),
  z.object({
    type: z.literal("leave"),
    username: z.string(),
  }),
  z.object({
    type: z.literal("message"),
    content: z.string().min(1).max(500),
    roomId: z.string(),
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
    roomId: z.string(),
  }),
  z.object({
    type: z.literal("rooms"),
    rooms: z.array(roomInfoSchema),
  }),
  z.object({
    type: z.literal("typing"),
    username: z.string(),
    roomId: z.string(),
    isTyping: z.boolean(),
  }),
  z.object({
    type: z.literal("reaction"),
    messageId: z.string(),
    emoji: z.string(),
    username: z.string(),
    action: z.enum(["add", "remove"]),
  }),
  z.object({
    type: z.literal("switchRoom"),
    roomId: z.string(),
  }),
  z.object({
    type: z.literal("createRoom"),
    name: z.string(),
    description: z.string().optional(),
  }),
]);

export type Message = z.infer<typeof messageSchema>;
export type User = z.infer<typeof userSchema>;
export type RoomInfo = z.infer<typeof roomInfoSchema>;
export type WSMessage = z.infer<typeof wsMessageSchema>;
