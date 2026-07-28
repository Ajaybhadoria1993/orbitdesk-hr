"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { X } from "lucide-react";

const messages = [
  "Need a hand? I am keeping an eye on your people workflows.",
  "Tip: Use the role switcher to preview every OrbitDesk experience.",
  "Everything looks calm. Your workspace is ready.",
];

export function PipCompanion() {
  const [visible, setVisible] = useState(true);
  const [messageIndex, setMessageIndex] = useState(0);
  const [bubbleOpen, setBubbleOpen] = useState(true);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMessageIndex((current) => (current + 1) % messages.length);
      setBubbleOpen(true);
    }, 12000);
    return () => window.clearInterval(timer);
  }, []);

  if (!visible) return null;

  return (
    <aside className="pip-companion" aria-label="Pip, OrbitDesk companion">
      {bubbleOpen && (
        <div className="pip-bubble" role="status">
          <button
            onClick={() => setBubbleOpen(false)}
            className="pip-bubble-close"
            aria-label="Close Pip message"
          >
            <X className="h-3 w-3" />
          </button>
          <span className="pip-label"><span className="live-dot" /> Pip says</span>
          <p>{messages[messageIndex]}</p>
        </div>
      )}
      <button
        className="pip-character"
        onClick={() => setBubbleOpen((open) => !open)}
        onDoubleClick={() => setVisible(false)}
        aria-label="Toggle Pip message. Double click to hide."
      >
        <span className="pip-shadow" />
        <Image
          src="/companions/pip.png"
          alt="Pip, the friendly OrbitDesk robot companion"
          width={150}
          height={150}
          priority
        />
      </button>
    </aside>
  );
}
