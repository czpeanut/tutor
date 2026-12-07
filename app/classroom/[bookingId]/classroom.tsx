"use client";

import "@livekit/components-styles";
import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import { DisconnectReason } from "livekit-client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { HudPanel } from "@/components/hud";

export function Classroom({
  serverUrl,
  token,
  title,
}: {
  serverUrl: string;
  token: string;
  title: string;
}) {
  const router = useRouter();
  const [error, setErrorState] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  // LiveKitRoom 被卸載時（顯示錯誤畫面或離開頁面）也會觸發斷線事件，
  // 用這個 ref 忽略那些事件，避免把使用者導回課程列表
  const roomActive = useRef(true);
  const everConnected = useRef(false);
  useEffect(() => {
    roomActive.current = true;
    return () => {
      roomActive.current = false;
    };
  }, []);

  function setError(message: string | null) {
    roomActive.current = message === null;
    setErrorState(message);
  }

  if (error) {
    return (
      <HudPanel
        index="!!"
        title="LINK LOST"
        sub="連線失敗"
        className="mx-auto max-w-lg"
        footer={<span>RETRY // 檢查網路與攝影機權限</span>}
      >
        <div className="space-y-4 text-center">
          <p className="font-mono-num text-sm text-slate-500">{title}</p>
          <p className="text-lg font-bold text-rose-700">{error}</p>
          <p className="text-sm text-slate-500">
            請確認網路連線，並允許瀏覽器使用攝影機與麥克風。
          </p>
          <div className="flex justify-center gap-2">
            <button
              className="btn-primary"
              onClick={() => {
                setError(null);
                setAttempt((n) => n + 1);
              }}
            >
              重新連線
            </button>
            <Link href="/dashboard" className="btn-secondary">
              回到我的課程
            </Link>
          </div>
        </div>
      </HudPanel>
    );
  }

  return (
    <section className="animate-hud overflow-hidden border-2 border-sky-600/35 bg-slate-950 shadow-xl shadow-sky-900/10">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b-2 border-sky-600/40 bg-white px-3 py-2">
        <span className="flex items-center gap-1.5 bg-emerald-600 px-2 py-0.5 font-hud text-[10px] font-bold tracking-wider text-white">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
          LIVE
        </span>
        <span className="font-hud text-sm font-bold tracking-wider text-slate-900">
          CLASSROOM
        </span>
        <span className="min-w-0 font-mono-num text-xs text-slate-600 sm:text-sm">
          {title}
        </span>
      </div>
      <div className="h-[75vh]" data-lk-theme="default">
        <LiveKitRoom
          key={attempt}
          serverUrl={serverUrl}
          token={token}
          connect
          video
          audio
          onConnected={() => {
            everConnected.current = true;
          }}
          onError={() => {
            if (roomActive.current) setError("無法連線到視訊教室。");
          }}
          onDisconnected={(reason) => {
            if (!roomActive.current) return;
            // 只有使用者自己按「離開」才回課程列表，其他斷線原因顯示錯誤讓使用者重連
            if (reason === DisconnectReason.CLIENT_INITIATED)
              router.push("/dashboard");
            else
              setError(
                everConnected.current
                  ? "與視訊教室的連線中斷了。"
                  : "無法連線到視訊教室。",
              );
          }}
          style={{ height: "100%" }}
        >
          <VideoConference />
        </LiveKitRoom>
      </div>
    </section>
  );
}
