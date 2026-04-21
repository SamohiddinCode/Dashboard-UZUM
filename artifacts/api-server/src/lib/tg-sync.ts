import { Api } from "telegram";
import { getTelegramClient } from "./tg-client.js";
import { analyzeSentiment } from "./sentiment.js";
import { db } from "@workspace/db";
import { tgMessagesTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import { logger } from "./logger.js";
import { getSocketIO } from "./socket.js";

function toSenderId(peer: any): string {
  if (!peer) return "unknown";
  if (peer.userId) return String(peer.userId);
  if (peer.channelId) return String(peer.channelId);
  if (peer.chatId) return String(peer.chatId);
  return "unknown";
}

function getSenderName(msg: any): string {
  try {
    const sender = msg.sender;
    if (!sender) return "Unknown";
    if (sender.firstName || sender.lastName) {
      return [sender.firstName, sender.lastName].filter(Boolean).join(" ");
    }
    if (sender.title) return sender.title;
    if (sender.username) return `@${sender.username}`;
    return "Unknown";
  } catch {
    return "Unknown";
  }
}

export async function syncGroupMessages(groupId: string, limit = 200): Promise<number> {
  const client = await getTelegramClient();

  logger.info({ groupId, limit }, "Starting Telegram message sync");

  const entity = await client.getEntity(groupId);

  const messages = await client.getMessages(entity, {
    limit,
  });

  let synced = 0;
  const idMap = new Map<number, Date>();

  for (const msg of messages) {
    if (!msg.date || !msg.text) continue;
    const msgDate = new Date(msg.date * 1000);
    idMap.set(msg.id, msgDate);
  }

  for (const msg of messages) {
    if (!msg.text || !msg.date) continue;

    const existing = await db
      .select({ id: tgMessagesTable.id })
      .from(tgMessagesTable)
      .where(
        and(
          eq(tgMessagesTable.groupId, groupId),
          eq(tgMessagesTable.messageId, msg.id)
        )
      )
      .limit(1);

    if (existing.length > 0) continue;

    const msgDate = new Date(msg.date * 1000);
    const isReply = !!(msg.replyTo as any)?.replyToMsgId;
    const replyToMsgId: number | undefined = isReply
      ? (msg.replyTo as any).replyToMsgId
      : undefined;

    const replyToDate = replyToMsgId ? idMap.get(replyToMsgId) : undefined;
    const slaMinutes =
      isReply && replyToDate
        ? (msgDate.getTime() - replyToDate.getTime()) / 60000
        : null;

    const sentiment = await analyzeSentiment(msg.text);

    const row = {
      messageId: msg.id,
      groupId,
      senderId: toSenderId(msg.peerId),
      senderName: getSenderName(msg),
      text: msg.text,
      date: msgDate,
      isReply,
      replyToMessageId: replyToMsgId ?? null,
      replyToDate: replyToDate ?? null,
      slaMinutes: slaMinutes !== null ? Number(slaMinutes.toFixed(2)) : null,
      sentiment: sentiment.sentiment,
      sentimentScore: sentiment.score,
    };

    await db.insert(tgMessagesTable).values(row);
    synced++;

    const io = getSocketIO();
    if (io) {
      io.emit("new_message", { ...row, date: msgDate.toISOString() });
    }
  }

  logger.info({ synced }, "Telegram sync complete");
  return synced;
}
