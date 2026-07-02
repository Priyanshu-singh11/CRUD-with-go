"use client";

import { AnimatePresence, motion } from "framer-motion";
import { TbCheck, TbAlertCircle } from "react-icons/tb";

export interface ToastState {
  id: number;
  message: string;
  variant: "success" | "error";
}

interface ToastProps {
  toast: ToastState | null;
}

export default function Toast({ toast }: ToastProps) {
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[60] -translate-x-1/2">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className={`flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium shadow-2xl backdrop-blur-md ${
              toast.variant === "success"
                ? "border-sage/30 bg-sage/15 text-sage"
                : "border-danger/30 bg-danger/15 text-danger"
            }`}
          >
            {toast.variant === "success" ? (
              <TbCheck className="h-4 w-4" />
            ) : (
              <TbAlertCircle className="h-4 w-4" />
            )}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
