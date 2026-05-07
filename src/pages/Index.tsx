import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Globe,
  Headset,
  Network,
  Pause,
  Play,
  ShieldCheck,
  Signal,
  SlidersHorizontal,
  Wifi,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/* ── Types ── */
interface PingPoint {
  time: string;
  ping: number;
  jitter: number;
}

interface AlertItem {
  id: number;
  type: "spike" | "packetloss" | "highping";
  message: string;
  timestamp: string;
}

/* ── Helpers ── */
const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));

const rand = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const nowTime = () =>
  new Date().toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });

/* ── Component ── */
const Index = () => {
  /* Force dark mode for gamer aesthetic */
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  /* Live stats */
  const [ping, setPing] = useState(42);
  const [jitter, setJitter] = useState(3);
  const [packetLoss, setPacketLoss] = useState(0);
  const [dlSpeed, setDlSpeed] = useState(245);
  const [ulSpeed, setUlSpeed] = useState(68);
  const [connected, setConnected] = useState(true);

  /* Chart history */
  const [history, setHistory] = useState<PingPoint[]>(() =>
    Array.from({ length: 30 }, (_, i) => ({
      time: `${i}s`,
      ping: rand(30, 55),
      jitter: rand(1, 5),
    }))
  );

  /* Alerts */
  const [alerts, setAlerts] = useState<AlertItem[]>([
    { id: 1, type: "spike", message: "Lag spike detected — +180ms burst", timestamp: "14:02:11" },
    { id: 2, type: "highping", message: "Ping rose above 100ms briefly", timestamp: "14:01:48" },
  ]);
  const alertIdRef = useRef(3);

  /* Optimization scan state */
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [optimized, setOptimized] = useState(false);

  /* Advanced toggles */
  const [priorityMode, setPriorityMode] = useState(true);
  const [bufferBloatFix, setBufferBloatFix] = useState(true);
  const [dnsOptimize, setDnsOptimize] = useState(false);
  const [tcpTuning, setTcpTuning] = useState(true);
  const [vrIsolate, setVrIsolate] = useState(true);

  /* Simulate live fluctuating data */
  useEffect(() => {
    const interval = setInterval(() => {
      setPing((p) => {
        const delta = rand(-8, 8);
        const next = clamp(p + delta, 18, 160);
        return next;
      });
      setJitter((j) => clamp(j + rand(-2, 2), 0, 12));
      setPacketLoss((pl) => {
        const roll = Math.random();
        if (roll > 0.97) return clamp(pl + 0.1, 0, 2.5);
        if (roll < 0.3 && pl > 0) return Math.max(0, +(pl - 0.05).toFixed(2));
        return pl;
      });
      setDlSpeed((s) => clamp(s + rand(-5, 5), 180, 320));
      setUlSpeed((s) => clamp(s + rand(-3, 3), 40, 95));

      setHistory((prev) => {
        const next = [...prev.slice(1), { time: nowTime(), ping: ping, jitter: jitter }];
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [ping, jitter]);

  /* Lag-spike detection */
  useEffect(() => {
    if (ping > 100) {
      setAlerts((prev) => [
        {
          id: alertIdRef.current++,
          type: "highping",
          message: `High ping detected — ${Math.round(ping)}ms`,
          timestamp: nowTime(),
        },
        ...prev.slice(0, 9),
      ]);
    }
    if (packetLoss > 0.5) {
      setAlerts((prev) => [
        {
          id: alertIdRef.current++,
          type: "packetloss",
          message: `Packet loss spike — ${packetLoss.toFixed(1)}%`,
          timestamp: nowTime(),
        },
        ...prev.slice(0, 9),
      ]);
    }
  }, [ping, packetLoss]);

  /* Scan simulation */
  useEffect(() => {
    if (!scanning) return;
    const timer = setInterval(() => {
      setScanProgress((p) => {
        if (p >= 100) {
          clearInterval(timer);
          setScanning(false);
          setOptimized(true);
          toast.success("Optimization complete — VR network tuned!", {
            description: "Latency reduced, jitter stabilized, and VR traffic isolated.",
            icon: <CheckCircle2 className="h-4 w-4 text-emerald-400" />,
          });
          return 100;
        }
        return p + rand(2, 6);
      });
    }, 250);
    return () => clearInterval(timer);
  }, [scanning]);

  const startScan = () => {
    if (scanning) return;
    setOptimized(false);
    setScanning(true);
    setScanProgress(0);
    toast.info("Running VR Network Optimization scan…", {
      description: "Analyzing routes, bufferbloat, and VR traffic priority.",
    });
  };

  const statusColor = useMemo(() => {
    if (!connected) return "bg-red-500";
    if (ping < 50 && packetLoss === 0) return "bg-emerald-500";
    if (ping < 80 && packetLoss < 0.5) return "bg-amber-500";
    return "bg-red-500";
  }, [connected, ping, packetLoss]);

  const statusText = useMemo(() => {
    if (!connected) return "Disconnected";
    if (ping < 50 && packetLoss === 0) return "Optimal";
    if (ping < 80 && packetLoss < 0.5) return "Fair";
    return "Poor";
  }, [connected, ping, packetLoss]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand to-brand-accent shadow-lg shadow-brand/20">
              <Zap className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-none tracking-tight">VN</h1>
              <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                VR Network Optimizer
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-2 sm:flex">
              <Headset className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Meta Quest 3</span>
            </div>
            <Badge
              variant="outline"
              className="gap-1.5 border-border/60 bg-card/80 text-xs font-medium"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${statusColor} motion-safe:animate-pulse`} />
              {statusText}
            </Badge>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {/* Hero / CTA */}
        <section className="mb-6 animate-fade-in-safe">
          <Card className="relative overflow-hidden border-border/60 bg-gradient-to-br from-card to-secondary/40">
            <div className="absolute right-0 top-0 h-40 w-40 translate-x-8 -translate-y-8 rounded-full bg-brand/10 blur-3xl" />
            <CardContent className="relative flex flex-col items-start justify-between gap-6 py-6 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold tracking-tight text-gradient">
                  Ready for lag-free VR?
                </h2>
                <p className="max-w-md text-sm text-muted-foreground">
                  Run a deep network scan to remove spikes, isolate VR traffic, and drop your ping.
                </p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
                {scanning && (
                  <div className="w-full sm:w-56">
                    <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Scanning routes…</span>
                      <span>{Math.min(scanProgress, 100)}%</span>
                    </div>
                    <Progress value={Math.min(scanProgress, 100)} className="h-2" />
                  </div>
                )}
                <Button
                  size="lg"
                  onClick={startScan}
                  disabled={scanning}
                  className="gap-2 bg-gradient-to-r from-brand to-brand-accent text-primary-foreground shadow-lg shadow-brand/20 transition hover:brightness-110"
                >
                  {scanning ? (
                    <>
                      <Pause className="h-4 w-4" /> Optimizing…
                    </>
                  ) : optimized ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" /> Re-optimize
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4" /> Optimize Now
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Stats grid */}
        <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 animate-slide-up-safe">
          <Card className="border-border/60 bg-card/80">
            <CardContent className="flex items-center justify-between py-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Ping</p>
                <p className={`mt-1 text-3xl font-bold tabular-nums ${ping > 80 ? "text-red-400" : ping > 50 ? "text-amber-400" : "text-emerald-400"}`}>
                  {Math.round(ping)}
                  <span className="ml-1 text-sm font-medium text-muted-foreground">ms</span>
                </p>
              </div>
              <div className="rounded-lg bg-secondary p-2.5">
                <Activity className="h-5 w-5 text-brand" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 bg-card/80">
            <CardContent className="flex items-center justify-between py-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Jitter</p>
                <p className={`mt-1 text-3xl font-bold tabular-nums ${jitter > 8 ? "text-red-400" : jitter > 4 ? "text-amber-400" : "text-emerald-400"}`}>
                  {jitter.toFixed(1)}
                  <span className="ml-1 text-sm font-medium text-muted-foreground">ms</span>
                </p>
              </div>
              <div className="rounded-lg bg-secondary p-2.5">
                <Signal className="h-5 w-5 text-brand-accent" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 bg-card/80">
            <CardContent className="flex items-center justify-between py-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Packet Loss</p>
                <p className={`mt-1 text-3xl font-bold tabular-nums ${packetLoss > 0.5 ? "text-red-400" : packetLoss > 0 ? "text-amber-400" : "text-emerald-400"}`}>
                  {packetLoss.toFixed(1)}
                  <span className="ml-1 text-sm font-medium text-muted-foreground">%</span>
                </p>
              </div>
              <div className="rounded-lg bg-secondary p-2.5">
                <Network className="h-5 w-5 text-highlight" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 bg-card/80">
            <CardContent className="flex items-center justify-between py-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Throughput</p>
                <p className="mt-1 text-3xl font-bold tabular-nums text-foreground">
                  {dlSpeed}
                  <span className="ml-1 text-sm font-medium text-muted-foreground">↓</span>
                  <span className="ml-2 text-xl font-semibold text-muted-foreground">{ulSpeed}</span>
                  <span className="ml-1 text-sm font-medium text-muted-foreground">↑</span>
                  <span className="ml-1 text-xs text-muted-foreground">Mbps</span>
                </p>
              </div>
              <div className="rounded-lg bg-secondary p-2.5">
                <Wifi className="h-5 w-5 text-brand" />
              </div>
            </CardContent>
          </Card>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Main chart */}
          <Card className="col-span-1 border-border/60 bg-card/80 lg:col-span-2 animate-slide-up-safe">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Activity className="h-4 w-4 text-brand" />
                Live Latency & Jitter
              </CardTitle>
              <Badge variant="secondary" className="text-[10px] font-medium uppercase tracking-wider">
                Real-time
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={history} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="pingGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--brand))" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="hsl(var(--brand))" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="jitterGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--highlight))" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="hsl(var(--highlight))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} minTickGap={20} />
                    <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} domain={[0, "auto"]} />
                    <Tooltip
                      contentStyle={{
                        background: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "0.5rem",
                        fontSize: 12,
                      }}
                      itemStyle={{ color: "hsl(var(--foreground))" }}
                      labelStyle={{ color: "hsl(var(--muted-foreground))", marginBottom: 4 }}
                    />
                    <Area type="monotone" dataKey="ping" stroke="hsl(var(--brand))" strokeWidth={2} fill="url(#pingGrad)" name="Ping (ms)" />
                    <Area type="monotone" dataKey="jitter" stroke="hsl(var(--highlight))" strokeWidth={2} fill="url(#jitterGrad)" name="Jitter (ms)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Alerts */}
          <Card className="col-span-1 border-border/60 bg-card/80 animate-slide-up-safe">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                Lag Spike Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex max-h-64 flex-col gap-2 overflow-y-auto pr-1">
                {alerts.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                    <ShieldCheck className="mb-2 h-8 w-8 text-emerald-400/60" />
                    <p className="text-sm">No issues detected</p>
                  </div>
                )}
                {alerts.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-start gap-3 rounded-lg border border-border/50 bg-secondary/50 p-3 transition hover:bg-secondary"
                  >
                    <div className="mt-0.5">
                      {a.type === "spike" && <Zap className="h-4 w-4 text-red-400" />}
                      {a.type === "highping" && <Activity className="h-4 w-4 text-amber-400" />}
                      {a.type === "packetloss" && <WifiOffIcon className="h-4 w-4 text-red-400" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-medium text-foreground">{a.message}</p>
                      <p className="mt-0.5 text-[10px] text-muted-foreground">{a.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Advanced settings */}
        <section className="mt-6 animate-slide-up-safe">
          <Card className="border-border/60 bg-card/80">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <SlidersHorizontal className="h-4 w-4 text-brand-accent" />
                Advanced Network Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <SettingRow
                  icon={<Cpu className="h-4 w-4" />}
                  title="VR Traffic Priority"
                  description="Elevate VR packets above background traffic"
                  checked={priorityMode}
                  onChange={setPriorityMode}
                />
                <SettingRow
                  icon={<Activity className="h-4 w-4" />}
                  title="Bufferbloat Fix"
                  description="Reduce queueing delay for lower latency"
                  checked={bufferBloatFix}
                  onChange={setBufferBloatFix}
                />
                <SettingRow
                  icon={<Globe className="h-4 w-4" />}
                  title="DNS Optimization"
                  description="Route through low-latency gaming DNS"
                  checked={dnsOptimize}
                  onChange={setDnsOptimize}
                />
                <SettingRow
                  icon={<Network className="h-4 w-4" />}
                  title="TCP Tuning"
                  description="Optimize window scaling and congestion"
                  checked={tcpTuning}
                  onChange={setTcpTuning}
                />
                <SettingRow
                  icon={<Headset className="h-4 w-4" />}
                  title="VR Network Isolation"
                  description="Separate VR traffic onto isolated VLAN"
                  checked={vrIsolate}
                  onChange={setVrIsolate}
                />
                <SettingRow
                  icon={<ShieldCheck className="h-4 w-4" />}
                  title="Anti-Spike Shield"
                  description="Auto-throttle bandwidth during detected spikes"
                  checked={optimized}
                  onChange={() => {}}
                  disabled
                />
              </div>

              <Separator className="my-5" />

              <div className="flex items-center justify-between gap-4">
                <div className="text-xs text-muted-foreground">
                  {optimized ? (
                    <span className="flex items-center gap-1.5 text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> All systems tuned for VR
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <Play className="h-3.5 w-3.5" /> Run an optimization scan to apply advanced fixes
                    </span>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    toast.info("Settings saved", { description: "Your preferences have been updated." })
                  }
                  className="gap-1"
                >
                  Save <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
};

/* ── Sub-components ── */
const WifiOffIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <line x1="2" x2="22" y1="2" y2="22" />
    <path d="M8.5 16.5a5 5 0 0 1 7 0" />
    <path d="M2 8.82a15 15 0 0 1 4.17-2.65" />
    <path d="M10.66 5c4.01-.36 8.14.9 11.34 3.76" />
    <path d="M16.85 11.25a10 10 0 0 1 2.22 1.68" />
    <path d="M5 13a10 10 0 0 1 5.24-2.76" />
    <line x1="12" x2="12.01" y1="20" y2="20" />
  </svg>
);

const SettingRow = ({
  icon,
  title,
  description,
  checked,
  onChange,
  disabled,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) => (
  <div className="flex items-start justify-between gap-3 rounded-lg border border-border/50 bg-secondary/40 p-3 transition hover:bg-secondary/70">
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-muted-foreground">{icon}</div>
      <div>
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{description}</p>
      </div>
    </div>
    <Switch checked={checked} onCheckedChange={onChange} disabled={disabled} className="shrink-0" />
  </div>
);

export default Index;
