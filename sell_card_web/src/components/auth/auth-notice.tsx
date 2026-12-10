/** Kết quả gửi form (lỗi từ máy chủ đăng nhập). Vùng role="status" luôn có sẵn để trình đọc màn hình đọc khi đổi. */
export function AuthNotice({ message }: { message: string | null }) {
  return (
    <div role="status">
      {message && <p className="border-l-[3px] border-sold bg-cell px-3 py-2.5 text-sm">{message}</p>}
    </div>
  );
}
