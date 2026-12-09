# Môi trường DEV cho Next.js (thư mục sell_card_web).
#
# Image chỉ cung cấp Node.js. Source code được mount vào /app (xem compose.yaml ở thư mục gốc).
# Container KHÔNG tự cài package hay tự chạy app; bạn tự chạy lệnh, ví dụ:
#   docker compose exec web npm i
#   docker compose exec web npm run dev

FROM node:24-trixie-slim

ENV NEXT_TELEMETRY_DISABLED=1

WORKDIR /app

# Tạo sẵn 2 thư mục sẽ gắn volume, thuộc user `node`,
# để volume tạo ra cũng thuộc `node` và `npm i` không bị lỗi quyền ghi.
RUN mkdir -p /app/node_modules /app/.next && chown -R node:node /app

# Chạy bằng user thường thay vì root.
USER node

EXPOSE 3000

# Chỉ giữ container chạy để `docker compose exec` vào.
CMD ["sleep", "infinity"]
