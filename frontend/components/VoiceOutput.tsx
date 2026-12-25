"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

interface VoiceOutputProps {
  text: string;
  locale?: string;
}

export default function VoiceOutput({
  text,
  locale = "en-IN",
}: VoiceOutputProps) {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    setSupported("speechSynthesis" in window);
  }, []);

  function speak() {
    if (!supported) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();

    const cleanText = text
      .replace(/```[\s\S]*?```/g, "")
      .replace(/[#*_`]/g, "")
      .replace(/https?:\/\/\S+/g, "");

    const utterance =
      new SpeechSynthesisUtterance(cleanText);

    utterance.lang = locale;
    utterance.rate = 1;
    utterance.pitch = 1;

    const voices =
      window.speechSynthesis.getVoices();

    const voice = voices.find(
      (item) =>
        item.lang.toLowerCase() ===
        locale.toLowerCase()
    );

    if (voice) utterance.voice = voice;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }

  if (!supported || !text.trim()) return null;

  return (
    <button
      type="button"
      onClick={speak}
      aria-label={
        speaking ? "Stop speaking" : "Read aloud"
      }
      title={
        speaking ? "Stop speaking" : "Read aloud"
      }
      className="rounded-lg p-2 text-muted
        transition-colors hover:bg-surface
        hover:text-primary"
    >
      {speaking ? (
        <VolumeX size={17} />
      ) : (
        <Volume2 size={17} />
      )}
    </button>
  );
}