"use client";

import { Mic, MicOff } from "lucide-react";
import { useSpeechRecognition } from
  "@/hooks/useSpeechRecognition";

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  locale?: string;
  disabled?: boolean;
}

export default function VoiceInput({
  onTranscript,
  locale = "en-IN",
  disabled = false,
}: VoiceInputProps) {
  const {
    supported,
    listening,
    transcript,
    error,
    start,
    stop,
  } = useSpeechRecognition(locale);

  if (!supported) return null;

  return (
    <div className="relative">
      <button
        type="button"
        disabled={disabled && !listening}
        title={listening ? "Stop recording" : "Speak"}
        aria-label={
          listening ? "Stop recording" : "Speak"
        }
        onClick={() =>
          listening
            ? stop()
            : start(onTranscript)
        }
        className={`flex h-11 w-11 items-center
          justify-center rounded-xl transition-all
          disabled:opacity-40
          ${
            listening
              ? "animate-pulse bg-red-500 text-white"
              : "bg-surface text-muted hover:text-primary"
          }`}
      >
        {listening ? (
          <MicOff size={20} />
        ) : (
          <Mic size={20} />
        )}
      </button>

      {listening && (
        <div
          className="absolute bottom-14 right-0 z-50
          w-64 rounded-2xl border border-border
          bg-surface p-4 shadow-xl"
        >
          <div className="mb-2 flex items-center gap-2">
            <span
              className="h-2 w-2 animate-pulse
              rounded-full bg-red-500"
            />
            <p className="text-sm font-semibold">
              Listening...
            </p>
          </div>

          <p className="text-sm text-muted">
            {transcript || "Tell Genie what you want."}
          </p>
        </div>
      )}

      {error && (
        <div
          className="absolute bottom-14 right-0 z-50
          w-64 rounded-xl bg-surface p-3
          text-xs text-red-500 shadow-lg"
        >
          {error}
        </div>
      )}
    </div>
  );
}