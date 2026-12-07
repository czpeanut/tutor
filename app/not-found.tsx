import Link from "next/link";
import { HudPanel } from "@/components/hud";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md">
      <HudPanel index="404" title="NOT FOUND" sub="找不到頁面" footer={<span>SIGNAL LOST</span>}>
        <div className="space-y-4 text-center">
          <p>找不到這個頁面。</p>
          <Link href="/" className="btn-secondary">
            回首頁
          </Link>
        </div>
      </HudPanel>
    </div>
  );
}
