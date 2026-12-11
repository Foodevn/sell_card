import Link from "next/link";

import { ROUTES } from "@/constants/routes";

export default function AdminNotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <p className="font-pixel text-6xl leading-none">404</p>
      <h1 className="text-xl font-bold">Không tìm thấy người dùng hoặc trang này.</h1>
      <Link href={ROUTES.adminUsers} className="btn-primary mt-2">
        Về danh sách người dùng
      </Link>
    </div>
  );
}
