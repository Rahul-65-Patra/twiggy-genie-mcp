
"use client";

import {
  useEffect,
  useState
} from "react";

import {
  Bot,
  KeyRound
} from "lucide-react";

import GenieChat from
  "@/components/genie/GenieChat";

export default function ChatPage() {

  const [token, setToken] =
    useState("");

  const [input, setInput] =
    useState("");

  const [ready, setReady] =
    useState(false);

  useEffect(() => {

    const savedToken =
      sessionStorage.getItem(
        "twiggy_access_token"
      );

    if (savedToken) {
      setToken(savedToken);
    }

    setReady(true);

  }, []);

  if (!ready) {

    return (

      <div
        className="
          flex min-h-screen
          items-center justify-center
        "
      >
        Loading Genie...
      </div>
    );
  }

  if (token) {

    return (
      <GenieChat
        key={token}
        token={token}
      />
    );
  }

  return (

    <main
      className="
        flex min-h-screen items-center
        justify-center bg-slate-100 p-5
        text-slate-900
      "
    >

      <div
        className="
          w-full max-w-md rounded-3xl
          border border-slate-200
          bg-white p-8 shadow-sm
        "
      >

        <Bot
          className="
            mx-auto h-14 w-14
            text-orange-600
          "
        />

        <h1
          className="
            mt-4 text-center
            text-2xl font-bold
          "
        >

          Connect to Twiggy Genie

        </h1>

        <p
          className="
            mt-3 text-center
            text-sm text-slate-500
          "
        >

          Development testing mode.
          Enter your evaluation JWT.

        </p>

        <form

          className="mt-6 space-y-4"

          onSubmit={event => {

            event.preventDefault();

            const value = input.trim();

            if (!value) return;

            sessionStorage.setItem(
              "twiggy_access_token",
              value
            );

            setToken(value);
          }}
        >

          <div
            className="
              flex items-center gap-2
              rounded-xl border
              border-slate-300 p-3
            "
          >

            <KeyRound
              className="
                h-5 w-5 text-slate-400
              "
            />

            <input

              type="password"

              value={input}

              onChange={event =>
                setInput(event.target.value)
              }

              placeholder="Paste JWT token"

              required

              className="
                min-w-0 flex-1
                bg-transparent text-sm
                outline-none
              "
            />

          </div>

          <button

            type="submit"

            className="
              w-full rounded-xl
              bg-orange-600 py-3
              font-semibold text-white
              hover:bg-orange-700
            "
          >

            Connect Genie

          </button>

        </form>

      </div>

    </main>
  );
}
