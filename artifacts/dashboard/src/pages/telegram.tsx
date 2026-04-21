import { useState, useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import ReactApexChart from "react-apexcharts";
import { RefreshCw, MessageSquare, Clock, Users, TrendingUp, Wifi, WifiOff, AlertCircle, Send } from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const API = `${BASE}/api/tg`;
const SOCKET_URL = window.location.origin;

function sentimentColor(s: string) {
  if (s === "positive") return "text-green-400";
  if (s === "negative") return "text-red-400";
  return "text-gray-400";
}
function sentimentBg(s: string) {
  if (s === "positive") return "bg-green-500/20 border-green-500/30";
  if (s === "negative") return "bg-red-500/20 border-red-500/30";
  return "bg-gray-500/10 border-gray-600/30";
}
function sentimentLabel(s: string) {
  if (s === "positive") return "Позитив";
  if (s === "negative") return "Негатив";
  return "Нейтраль";
}

interface Stats {
  totalMessages: number;
  todayMessages: number;
  activeUsers24h: number;
  sla: { avgMinutes: number | null; minMinutes: number | null; maxMinutes: number | null };
  sentiment: { index: number; positive: number; negative: number; neutral: number };
}

interface TgMessage {
  id: number;
  senderName: string;
  text: string;
  date: string;
  sentiment: string;
  sentimentScore: number;
  isReply: boolean;
  slaMinutes: number | null;
}

interface SentimentChart {
  hours: string[];
  positive: number[];
  negative: number[];
  neutral: number[];
}

interface SlaRow {
  name: string;
  avgMinutes: number;
  count: number;
}

export default function TelegramPage() {
  const [groupId, setGroupId] = useState(() => localStorage.getItem("tg_group_id") ?? "");
  const [groupIdInput, setGroupIdInput] = useState(groupId);
  const [stats, setStats] = useState<Stats | null>(null);
  const [messages, setMessages] = useState<TgMessage[]>([]);
  const [sentimentChart, setSentimentChart] = useState<SentimentChart | null>(null);
  const [slaChart, setSlaChart] = useState<SlaRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);

  const socketRef = useRef<Socket | null>(null);
  const liveRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      path: "/api/tg/socket.io",
      transports: ["websocket", "polling"],
    });
    socketRef.current = socket;
    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));
    socket.on("new_message", (msg: TgMessage) => {
      setMessages((prev) => [msg, ...prev].slice(0, 50));
    });
    return () => { socket.disconnect(); };
  }, []);

  useEffect(() => {
    if (groupId) fetchAll();
  }, [groupId]);

  async function fetchAll() {
    if (!groupId) return;
    setLoading(true);
    setError(null);
    try {
      const [statsRes, msgRes, sentRes, slaRes] = await Promise.all([
        fetch(`${API}/stats?groupId=${encodeURIComponent(groupId)}`),
        fetch(`${API}/messages?groupId=${encodeURIComponent(groupId)}&limit=50`),
        fetch(`${API}/sentiment-chart?groupId=${encodeURIComponent(groupId)}`),
        fetch(`${API}/sla-chart?groupId=${encodeURIComponent(groupId)}`),
      ]);

      if (!statsRes.ok) throw new Error(`Stats error: ${statsRes.status}`);
      setStats(await statsRes.json());
      setMessages(await msgRes.json());
      setSentimentChart(await sentRes.json());
      setSlaChart(await slaRes.json());
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSync() {
    if (!groupId || syncing) return;
    setSyncing(true);
    setError(null);
    try {
      const res = await fetch(`${API}/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId, limit: 500 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Sync failed");
      setLastSync(new Date());
      await fetchAll();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSyncing(false);
    }
  }

  function handleApplyGroup() {
    const val = groupIdInput.trim();
    if (!val) return;
    localStorage.setItem("tg_group_id", val);
    setGroupId(val);
  }

  const sentimentIndexPercent = stats ? Math.round(((stats.sentiment.index + 1) / 2) * 100) : 50;

  const sentimentSeriesOptions = sentimentChart
    ? {
        series: [
          { name: "Позитив", data: sentimentChart.positive },
          { name: "Нейтраль", data: sentimentChart.neutral },
          { name: "Негатив", data: sentimentChart.negative },
        ],
        options: {
          chart: { type: "line" as const, background: "transparent", toolbar: { show: false } },
          stroke: { curve: "smooth" as const, width: 2 },
          colors: ["#22c55e", "#94a3b8", "#ef4444"],
          xaxis: { categories: sentimentChart.hours, labels: { style: { colors: "#94a3b8" } } },
          yaxis: { labels: { style: { colors: "#94a3b8" } } },
          legend: { labels: { colors: "#e2e8f0" } },
          tooltip: { theme: "dark" },
          grid: { borderColor: "#334155" },
        },
      }
    : null;

  const slaSeriesOptions = slaChart.length > 0
    ? {
        series: [{ name: "Ср. время (мин)", data: slaChart.map((r) => r.avgMinutes) }],
        options: {
          chart: { type: "bar" as const, background: "transparent", toolbar: { show: false } },
          colors: ["#7c3aed"],
          xaxis: { categories: slaChart.map((r) => r.name), labels: { style: { colors: "#94a3b8" } } },
          yaxis: { labels: { style: { colors: "#94a3b8" } } },
          plotOptions: { bar: { borderRadius: 6, distributed: false } },
          tooltip: { theme: "dark" },
          grid: { borderColor: "#334155" },
        },
      }
    : null;

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Аналитика Telegram-группы</h1>
            <p className="text-gray-400 text-sm mt-0.5">Мониторинг активности, SLA и настроения в реальном времени</p>
          </div>
          <div className="flex items-center gap-2">
            {connected ? (
              <span className="flex items-center gap-1.5 text-xs text-green-400 bg-green-500/10 border border-green-500/20 px-3 py-1.5 rounded-full">
                <Wifi size={12} /> Live
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-xs text-gray-500 bg-gray-800 border border-gray-700 px-3 py-1.5 rounded-full">
                <WifiOff size={12} /> Оффлайн
              </span>
            )}
            <button
              onClick={fetchAll}
              disabled={loading || !groupId}
              className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-sm transition-colors disabled:opacity-40"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Обновить
            </button>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wider">ID или username группы</p>
          <div className="flex gap-3">
            <input
              className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
              placeholder="Например: -1002707306458 или @mygroup"
              value={groupIdInput}
              onChange={(e) => setGroupIdInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleApplyGroup()}
            />
            <button
              onClick={handleApplyGroup}
              className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 rounded-lg text-sm font-medium transition-colors"
            >
              Применить
            </button>
            <button
              onClick={handleSync}
              disabled={syncing || !groupId}
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-sm font-medium transition-colors disabled:opacity-40"
            >
              <Send size={14} className={syncing ? "animate-pulse" : ""} />
              {syncing ? "Синхронизация..." : "Синхронизировать"}
            </button>
          </div>
          {lastSync && (
            <p className="text-xs text-gray-500 mt-2">Последняя синхронизация: {lastSync.toLocaleTimeString("ru-RU")}</p>
          )}
          {!groupId && (
            <div className="flex items-start gap-2 mt-3 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-300">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <div>
                <strong>Требуется авторизация MTProto.</strong> Введите ID группы и нажмите «Синхронизировать».
                Для первого запуска нужна переменная <code className="bg-black/30 px-1 rounded">TELEGRAM_SESSION</code>.
                Обратитесь к инструкции для получения строки сессии.
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-sm">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <div>
              <strong>Ошибка:</strong> {error}
              {error.includes("NOT_AUTHORIZED") || error.includes("TELEGRAM_SESSION") ? (
                <div className="mt-2 text-xs text-red-400">
                  Нужна строка сессии MTProto. Запустите скрипт авторизации и добавьте результат как секрет <code>TELEGRAM_SESSION</code>.
                </div>
              ) : null}
            </div>
          </div>
        )}

        {stats && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <KpiCard
                icon={<Clock className="text-purple-400" size={20} />}
                label="Ср. время ответа сегодня"
                value={stats.sla.avgMinutes !== null ? `${stats.sla.avgMinutes} мин` : "—"}
                sub="по replies"
                color="border-purple-500/20 bg-purple-500/5"
              />
              <KpiCard
                icon={<TrendingUp className="text-green-400" size={20} />}
                label="Индекс настроения"
                value={`${sentimentIndexPercent}%`}
                sub={stats.sentiment.index >= 0 ? "позитивный" : "негативный"}
                color="border-green-500/20 bg-green-500/5"
                badge={
                  <div className="w-full bg-gray-700 rounded-full h-1.5 mt-2">
                    <div
                      className="bg-gradient-to-r from-red-500 via-yellow-400 to-green-500 h-1.5 rounded-full transition-all"
                      style={{ width: `${sentimentIndexPercent}%` }}
                    />
                  </div>
                }
              />
              <KpiCard
                icon={<Users className="text-blue-400" size={20} />}
                label="Активных участников"
                value={String(stats.activeUsers24h)}
                sub="за 24 часа"
                color="border-blue-500/20 bg-blue-500/5"
              />
              <KpiCard
                icon={<MessageSquare className="text-indigo-400" size={20} />}
                label="Сообщений сегодня"
                value={String(stats.todayMessages)}
                sub={`всего: ${stats.totalMessages}`}
                color="border-indigo-500/20 bg-indigo-500/5"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex flex-col gap-1">
                <p className="text-xs text-gray-400 uppercase tracking-wider font-medium">Позитивных</p>
                <p className="text-2xl font-bold text-green-400">{stats.sentiment.positive}</p>
              </div>
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex flex-col gap-1">
                <p className="text-xs text-gray-400 uppercase tracking-wider font-medium">Нейтральных</p>
                <p className="text-2xl font-bold text-gray-300">{stats.sentiment.neutral}</p>
              </div>
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex flex-col gap-1">
                <p className="text-xs text-gray-400 uppercase tracking-wider font-medium">Негативных</p>
                <p className="text-2xl font-bold text-red-400">{stats.sentiment.negative}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {sentimentSeriesOptions && sentimentChart && sentimentChart.hours.length > 0 && (
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                  <h3 className="text-sm font-semibold text-gray-200 mb-4">Динамика настроения по часам</h3>
                  <ReactApexChart
                    type="line"
                    series={sentimentSeriesOptions.series}
                    options={sentimentSeriesOptions.options}
                    height={220}
                  />
                </div>
              )}

              {slaSeriesOptions && slaChart.length > 0 && (
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                  <h3 className="text-sm font-semibold text-gray-200 mb-4">Скорость ответов по участникам (мин)</h3>
                  <ReactApexChart
                    type="bar"
                    series={slaSeriesOptions.series}
                    options={slaSeriesOptions.options}
                    height={220}
                  />
                </div>
              )}
            </div>
          </>
        )}

        {messages.length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              Live-лента сообщений
            </h3>
            <div ref={liveRef} className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`border rounded-lg p-3 transition-all ${sentimentBg(msg.sentiment)}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-gray-700 flex items-center justify-center text-xs font-bold shrink-0">
                        {(msg.senderName ?? "?")[0]?.toUpperCase()}
                      </div>
                      <span className="text-sm font-medium text-gray-200 truncate">{msg.senderName}</span>
                      {msg.isReply && msg.slaMinutes !== null && (
                        <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/30 px-1.5 py-0.5 rounded-full shrink-0">
                          SLA: {msg.slaMinutes} мин
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[10px] font-medium ${sentimentColor(msg.sentiment)}`}>
                        {sentimentLabel(msg.sentiment)}
                      </span>
                      <span className="text-[10px] text-gray-500">
                        {new Date(msg.date).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-300 mt-1.5 line-clamp-2">{msg.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {!stats && !loading && groupId && !error && (
          <div className="text-center py-16 text-gray-500">
            <MessageSquare size={40} className="mx-auto mb-3 opacity-30" />
            <p>Нет данных. Нажмите «Синхронизировать» для загрузки сообщений.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function KpiCard({
  icon, label, value, sub, color, badge,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  color: string;
  badge?: React.ReactNode;
}) {
  return (
    <div className={`border rounded-xl p-4 ${color}`}>
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <p className="text-xs text-gray-400 font-medium">{label}</p>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
      {badge}
    </div>
  );
}
