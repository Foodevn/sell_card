import "@/styles/fonts";
import "@/styles/globals.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router/dom";

import { loadMessages, locale, MessagesProvider } from "@/i18n/messages";
import { router } from "@/router";

document.documentElement.lang = locale;

// Chỉ tải bộ chữ của ngôn ngữ đang xem, xong mới vẽ trang.
const messages = await loadMessages();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MessagesProvider messages={messages}>
      <RouterProvider router={router} />
    </MessagesProvider>
  </StrictMode>,
);
