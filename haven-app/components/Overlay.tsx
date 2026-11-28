"use client";
import { useInboxSync } from "@/lib/inbox";
import { Modal } from "./ui/Modal";
import { Toasts } from "./ui/Toasts";
import { ChatWindow } from "./ChatWindow";

/** App-wide layers: the modal, toasts, and the inbox poller that raises them. */
export function Overlay() {
  useInboxSync();
  return (
    <>
      <Modal />
      <Toasts />
      <ChatWindow />
    </>
  );
}
