"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isMusicOn, setEnabled, subscribeMusic } from "@/lib/audio";

export default function SoundToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    setOn(isMusicOn());
    return subscribeMusic(setOn);
  }, []);

  return (
    <button
      type="button"
      className="sound-toggle"
      data-on={on || undefined}
      aria-pressed={on}
      aria-label={on ? "Turn music off" : "Turn music on"}
      onClick={() => void setEnabled(!on)}
    >
      {on ? (
        <Volume2 size={18} strokeWidth={2} />
      ) : (
        <VolumeX size={18} strokeWidth={2} />
      )}
      <span className="sound-toggle__bars" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </button>
  );
}
