"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// 전자피아노(MIDI 키보드) 연결. Web MIDI는 Chrome·Edge·Firefox·삼성 인터넷에서 되고 Safari는 지원하지 않는다

export type MidiStatus = "idle" | "connecting" | "ready" | "unsupported" | "denied";

type Handlers = {
  onNoteOn: (midi: number) => void;
  onNoteOff: (midi: number) => void;
};

export function useMidi(handlers: Handlers) {
  const [status, setStatus] = useState<MidiStatus>("idle");
  const [devices, setDevices] = useState<string[]>([]);
  const access = useRef<MIDIAccess | null>(null);
  const handlersRef = useRef(handlers);
  useEffect(() => {
    handlersRef.current = handlers;
  });

  const onMessage = useCallback((e: MIDIMessageEvent) => {
    const data = e.data;
    if (!data || data.length < 3) return;
    const command = data[0] & 0xf0;
    const note = data[1];
    const velocity = data[2];
    if (command === 0x90 && velocity > 0) handlersRef.current.onNoteOn(note);
    else if (command === 0x80 || (command === 0x90 && velocity === 0)) handlersRef.current.onNoteOff(note);
  }, []);

  /** 연결된 입력 장치마다 메시지를 받고, 장치 목록을 갱신한다 */
  const attach = useCallback(
    (midi: MIDIAccess) => {
      const names: string[] = [];
      midi.inputs.forEach((input) => {
        input.onmidimessage = onMessage;
        names.push(input.name || "MIDI 장치");
      });
      setDevices(names);
    },
    [onMessage],
  );

  const connect = useCallback(async () => {
    if (typeof navigator === "undefined" || !("requestMIDIAccess" in navigator)) {
      setStatus("unsupported");
      return;
    }
    setStatus("connecting");
    try {
      const midi = await navigator.requestMIDIAccess();
      access.current = midi;
      attach(midi);
      midi.onstatechange = () => attach(midi);
      setStatus("ready");
    } catch {
      setStatus("denied");
    }
  }, [attach]);

  // 페이지를 떠나면 연결을 놓는다
  useEffect(
    () => () => {
      const midi = access.current;
      if (!midi) return;
      midi.onstatechange = null;
      midi.inputs.forEach((input) => {
        input.onmidimessage = null;
      });
    },
    [],
  );

  return { status, devices, connect };
}
