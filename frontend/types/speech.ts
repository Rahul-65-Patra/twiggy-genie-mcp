export interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: {
    transcript: string;
    confidence: number;
  };
}

export interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;

  onstart: (() => void) | null;
  onend: (() => void) | null;

  onerror: ((event: {
    error: string;
  }) => void) | null;

  onresult: ((
    event: SpeechRecognitionEventLike
  ) => void) | null;

  start(): void;
  stop(): void;
  abort(): void;
}

export type SpeechRecognitionConstructor =
  new () => SpeechRecognitionLike;

export interface SpeechWindow extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}