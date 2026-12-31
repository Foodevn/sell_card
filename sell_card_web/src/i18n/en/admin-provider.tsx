"use client";

import type { ReactNode } from "react";

import { AdminMessagesContext } from "../use-messages.client";
import { admin } from "./admin";

export default function Provider({ children }: { children: ReactNode }) {
  return <AdminMessagesContext value={admin}>{children}</AdminMessagesContext>;
}
