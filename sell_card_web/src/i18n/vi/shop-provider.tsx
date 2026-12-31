"use client";

import type { ReactNode } from "react";

import { MessagesContext } from "../use-messages.client";
import { shop } from "./shop";

export default function Provider({ children }: { children: ReactNode }) {
  return <MessagesContext value={shop}>{children}</MessagesContext>;
}
