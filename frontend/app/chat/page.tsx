"use client";

import { useAuth } from "@/context/AuthContext";

import ProtectedRoute from
  "@/components/layout/ProtectedRoute";

import GenieChat from
  "@/components/genie/GenieChat";

export default function ChatPage() {

  const { token } = useAuth();

  return (
    <ProtectedRoute>
      {token && (
        <GenieChat
          key={token}
          token={token}
        />
      )}
    </ProtectedRoute>
  );
}