# Môi trường DEV cho client/ và server/.
#
# Image chỉ cung cấp Node.js. Source code được mount vào /app (xem compose.yaml ở thư mục gốc).
# Container KHÔNG tự cài package hay tự chạy app; bạn tự chạy lệnh, ví dụ:
#   docker compose exec app npm i
#   docker compose exec app npm run dev

FROM node:24-trixie-slim

WORKDIR /app

# Tạo sẵn các thư mục sẽ gắn volume, thuộc user `node`,
# để volume tạo ra cũng thuộc `node` và `npm i` không bị lỗi quyền ghi.
RUN mkdir -p node_modules client/node_modules server/node_modules && chown -R node:node /app

# Chạy bằng user thường thay vì root.
USER node

EXPOSE 5173 4000

# Chỉ giữ container chạy để `docker compose exec` vào.
CMD ["sleep", "infinity"]
