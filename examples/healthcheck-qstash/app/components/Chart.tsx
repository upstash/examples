"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Ping } from "../libs/healthcheck";
import { muted } from "../styles";

const formatTime = (time: unknown) =>
  new Date(String(time)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export function Chart({ pings }: { pings: Ping[] }) {
  const last = pings[pings.length - 1];
  return (
    <>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={pings} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeOpacity={0.3} vertical={false} />
          <XAxis dataKey="time" tickFormatter={formatTime} fontSize={12} minTickGap={30} />
          <YAxis unit="ms" fontSize={12} width={60} />
          <Tooltip labelFormatter={formatTime} contentStyle={{ color: "#171717" }} />
          <Line type="monotone" dataKey="ping" unit="ms" stroke="#00C98D" strokeWidth={2} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
      <p className={muted}>
        Last check at {formatTime(last.time)}: {last.ok ? `up, ${last.ping} ms` : "down"}
      </p>
    </>
  );
}
