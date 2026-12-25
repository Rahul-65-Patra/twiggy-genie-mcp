"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  SpeechRecognitionLike,
  SpeechWindow,
} from "@/types/speech";

export function useSpeechRecognition(
  locale: string = "en-IN"
) {
  const recognitionRef =
    useRef<SpeechRecognitionLike | null>(null);

  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const browser = window as SpeechWindow;

    setSupported(
      Boolean(
        browser.SpeechRecognition ||
          browser.webkitSpeechRecognition
      )
    );

    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  function start(
    onComplete: (text: string) => void
  ) {
    if (recognitionRef.current) return;

    const browser = window as SpeechWindow;

    const Recognition =
      browser.SpeechRecognition ||
      browser.webkitSpeechRecognition;

    if (!Recognition) {
      setError(
        "Voice recognition is not supported."
      );
      return;
    }

    setError("");
    setTranscript("");

    const recognition = new Recognition();

    recognition.lang = locale;
    recognition.continuous = false;
    recognition.interimResults = true;

    let finalText = "";
    let failed = false;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = (event) => {
      let combined = "";
      let finalized = "";

      for (
        let i = 0;
        i < event.results.length;
        i++
      ) {
        const result = event.results[i];
        const text = result[0].transcript;

        combined += text + " ";

        if (result.isFinal) {
          finalized += text + " ";
        }
      }

      finalText = finalized.trim();
      setTranscript(combined.trim());
    };

    recognition.onerror = (event) => {
      failed = true;
      setError(`Microphone error: ${event.error}`);
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;

      if (!failed && finalText) {
        onComplete(finalText);
      }
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
      setError("Unable to start microphone.");
    }
  }

  function stop() {
    recognitionRef.current?.stop();
  }

  return {
    supported,
    listening,
    transcript,
    error,
    start,
    stop,
  };
}