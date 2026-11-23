import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto max-w-md space-y-4 text-center">
      <p className="text-lg">找不到這個頁面。</p>
      <Link href="/" className="btn-secondary">
        回首頁
      </Link>
    </div>
  );
}
