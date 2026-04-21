import { Router } from "express";
import { db } from "@workspace/db";
import { tgMessagesTable } from "@workspace/db/schema";
import { eq, desc, gte, sql, and, isNotNull } from "drizzle-orm";
import { syncGroupMessages } from "../lib/tg-sync.js";
import { isTelegramConfigured } from "../lib/tg-client.js";
import { logger } from "../lib/logger.js";

const router = Router();

router.get("/status", (_req, res) => {
  res.json({
    configured: isTelegramConfigured(),
    hasSession: !!process.env["TELEGRAM_SESSION"],
  });
});

router.post("/sync", async (req, res) => {
  const groupId = (req.body?.groupId ?? "").toString().trim();
  if (!groupId) {
    res.status(400).json({ error: "groupId is required" });
    return;
  }

  if (!isTelegramConfigured()) {
    res.status(503).json({ error: "Telegram not configured — missing TELEGRAM_SESSION" });
    return;
  }

  try {
    const limit = parseInt(req.body?.limit ?? "200", 10);
    const synced = await syncGroupMessages(groupId, limit);
    res.json({ ok: true, synced });
  } catch (err: any) {
    logger.error({ err }, "Sync failed");
    res.status(500).json({ error: err.message ?? "Sync failed" });
  }
});

router.get("/stats", async (req, res) => {
  const groupId = (req.query["groupId"] ?? "").toString().trim();
  if (!groupId) {
    res.status(400).json({ error: "groupId is required" });
    return;
  }

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [totalCount, todayCount, activeUsers, slaStats, sentimentStats] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(tgMessagesTable)
      .where(eq(tgMessagesTable.groupId, groupId)),

    db.select({ count: sql<number>`count(*)` }).from(tgMessagesTable)
      .where(and(eq(tgMessagesTable.groupId, groupId), gte(tgMessagesTable.date, todayStart))),

    db.selectDistinctOn([tgMessagesTable.senderId], { senderId: tgMessagesTable.senderId })
      .from(tgMessagesTable)
      .where(and(
        eq(tgMessagesTable.groupId, groupId),
        gte(tgMessagesTable.date, new Date(Date.now() - 86400000))
      )),

    db.select({
      avgSla: sql<number>`avg(sla_minutes)`,
      minSla: sql<number>`min(sla_minutes)`,
      maxSla: sql<number>`max(sla_minutes)`,
    }).from(tgMessagesTable)
      .where(and(
        eq(tgMessagesTable.groupId, groupId),
        isNotNull(tgMessagesTable.slaMinutes),
        gte(tgMessagesTable.date, todayStart)
      )),

    db.select({
      sentiment: tgMessagesTable.sentiment,
      count: sql<number>`count(*)`,
      avgScore: sql<number>`avg(sentiment_score)`,
    }).from(tgMessagesTable)
      .where(eq(tgMessagesTable.groupId, groupId))
      .groupBy(tgMessagesTable.sentiment),
  ]);

  const totalPositive = sentimentStats.find((s) => s.sentiment === "positive")?.count ?? 0;
  const totalNegative = sentimentStats.find((s) => s.sentiment === "negative")?.count ?? 0;
  const totalNeutral = sentimentStats.find((s) => s.sentiment === "neutral")?.count ?? 0;
  const totalMessages = Number(totalCount[0]?.count ?? 0);
  const sentimentIndex = totalMessages > 0
    ? ((Number(totalPositive) - Number(totalNegative)) / totalMessages)
    : 0;

  res.json({
    totalMessages,
    todayMessages: Number(todayCount[0]?.count ?? 0),
    activeUsers24h: activeUsers.length,
    sla: {
      avgMinutes: slaStats[0]?.avgSla ? Number(slaStats[0].avgSla.toFixed(1)) : null,
      minMinutes: slaStats[0]?.minSla ? Number(slaStats[0].minSla.toFixed(1)) : null,
      maxMinutes: slaStats[0]?.maxSla ? Number(slaStats[0].maxSla.toFixed(1)) : null,
    },
    sentiment: {
      index: Number(sentimentIndex.toFixed(3)),
      positive: Number(totalPositive),
      negative: Number(totalNegative),
      neutral: Number(totalNeutral),
    },
  });
});

router.get("/messages", async (req, res) => {
  const groupId = (req.query["groupId"] ?? "").toString().trim();
  if (!groupId) { res.status(400).json({ error: "groupId is required" }); return; }

  const limit = Math.min(parseInt((req.query["limit"] as string) ?? "50", 10), 100);
  const messages = await db.select().from(tgMessagesTable)
    .where(eq(tgMessagesTable.groupId, groupId))
    .orderBy(desc(tgMessagesTable.date))
    .limit(limit);

  res.json(messages);
});

router.get("/sentiment-chart", async (req, res) => {
  const groupId = (req.query["groupId"] ?? "").toString().trim();
  if (!groupId) { res.status(400).json({ error: "groupId is required" }); return; }

  const since = new Date(Date.now() - 24 * 3600 * 1000);

  const rows = await db.select({
    hour: sql<string>`to_char(date_trunc('hour', date), 'HH24:MI')`,
    sentiment: tgMessagesTable.sentiment,
    count: sql<number>`count(*)`,
  }).from(tgMessagesTable)
    .where(and(eq(tgMessagesTable.groupId, groupId), gte(tgMessagesTable.date, since)))
    .groupBy(sql`date_trunc('hour', date)`, tgMessagesTable.sentiment)
    .orderBy(sql`date_trunc('hour', date)`);

  const hourMap = new Map<string, { positive: number; negative: number; neutral: number }>();
  for (const row of rows) {
    const h = row.hour;
    if (!hourMap.has(h)) hourMap.set(h, { positive: 0, negative: 0, neutral: 0 });
    const entry = hourMap.get(h)!;
    if (row.sentiment === "positive") entry.positive += Number(row.count);
    else if (row.sentiment === "negative") entry.negative += Number(row.count);
    else entry.neutral += Number(row.count);
  }

  const hours = Array.from(hourMap.keys()).sort();
  res.json({
    hours,
    positive: hours.map((h) => hourMap.get(h)!.positive),
    negative: hours.map((h) => hourMap.get(h)!.negative),
    neutral: hours.map((h) => hourMap.get(h)!.neutral),
  });
});

router.get("/sla-chart", async (req, res) => {
  const groupId = (req.query["groupId"] ?? "").toString().trim();
  if (!groupId) { res.status(400).json({ error: "groupId is required" }); return; }

  const rows = await db.select({
    senderName: tgMessagesTable.senderName,
    avgSla: sql<number>`avg(sla_minutes)`,
    count: sql<number>`count(*)`,
  }).from(tgMessagesTable)
    .where(and(
      eq(tgMessagesTable.groupId, groupId),
      isNotNull(tgMessagesTable.slaMinutes),
    ))
    .groupBy(tgMessagesTable.senderName)
    .orderBy(sql`avg(sla_minutes) asc`)
    .limit(10);

  res.json(rows.map((r) => ({
    name: r.senderName ?? "Unknown",
    avgMinutes: r.avgSla ? Number(r.avgSla.toFixed(1)) : 0,
    count: Number(r.count),
  })));
});

export default router;
