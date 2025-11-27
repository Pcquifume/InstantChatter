import { eq, desc, and, inArray } from "drizzle-orm";
import { db } from "./db";
import { rooms, messages, reactions, type InsertRoom, type InsertMessage, type InsertReaction, type Room, type DbMessage, type Reaction } from "@shared/schema";

export interface IStorage {
  getRooms(): Promise<Room[]>;
  getRoom(id: string): Promise<Room | undefined>;
  createRoom(room: InsertRoom): Promise<Room>;
  getMessages(roomId: string, limit?: number): Promise<DbMessage[]>;
  createMessage(message: InsertMessage): Promise<DbMessage>;
  getReactions(messageId: string): Promise<Reaction[]>;
  getReactionsByMessageIds(messageIds: string[]): Promise<Reaction[]>;
  addReaction(reaction: InsertReaction): Promise<Reaction>;
  removeReaction(messageId: string, username: string, emoji: string): Promise<void>;
  initializeDefaultRoom(): Promise<Room>;
}

export class DatabaseStorage implements IStorage {
  async getRooms(): Promise<Room[]> {
    return await db.select().from(rooms).orderBy(rooms.createdAt);
  }

  async getRoom(id: string): Promise<Room | undefined> {
    const result = await db.select().from(rooms).where(eq(rooms.id, id)).limit(1);
    return result[0];
  }

  async createRoom(room: InsertRoom): Promise<Room> {
    const result = await db.insert(rooms).values(room).returning();
    return result[0];
  }

  async getMessages(roomId: string, limit: number = 100): Promise<DbMessage[]> {
    const result = await db
      .select()
      .from(messages)
      .where(eq(messages.roomId, roomId))
      .orderBy(desc(messages.createdAt))
      .limit(limit);
    return result.reverse();
  }

  async createMessage(message: InsertMessage): Promise<DbMessage> {
    const result = await db.insert(messages).values(message).returning();
    return result[0];
  }

  async getReactions(messageId: string): Promise<Reaction[]> {
    return await db.select().from(reactions).where(eq(reactions.messageId, messageId));
  }

  async getReactionsByMessageIds(messageIds: string[]): Promise<Reaction[]> {
    if (messageIds.length === 0) {
      return [];
    }
    return await db.select().from(reactions).where(inArray(reactions.messageId, messageIds));
  }

  async addReaction(reaction: InsertReaction): Promise<Reaction> {
    const existing = await db
      .select()
      .from(reactions)
      .where(
        and(
          eq(reactions.messageId, reaction.messageId),
          eq(reactions.username, reaction.username),
          eq(reactions.emoji, reaction.emoji)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      return existing[0];
    }

    const result = await db.insert(reactions).values(reaction).returning();
    return result[0];
  }

  async removeReaction(messageId: string, username: string, emoji: string): Promise<void> {
    await db
      .delete(reactions)
      .where(
        and(
          eq(reactions.messageId, messageId),
          eq(reactions.username, username),
          eq(reactions.emoji, emoji)
        )
      );
  }

  async initializeDefaultRoom(): Promise<Room> {
    const existingRooms = await this.getRooms();
    if (existingRooms.length > 0) {
      return existingRooms[0];
    }

    return await this.createRoom({
      id: "general",
      name: "Général",
      description: "Salon de discussion principal",
    });
  }
}

export const storage = new DatabaseStorage();
