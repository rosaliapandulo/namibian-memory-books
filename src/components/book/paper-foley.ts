/** Short, quiet paper foley. Generated locally so a turn never waits on an audio download. */
export function createPaperFoley() {
  let context: AudioContext | undefined;
  let output: GainNode | undefined;

  const enable = () => {
    try {
      const Context = window.AudioContext ??
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Context) return;
      context ??= new Context();
      if (!output) {
        output = context.createGain();
        output.connect(context.destination);
      }
      output.gain.value = 1;
      if (context.state !== "running") void context.resume().catch(() => {});
    } catch { /* Audio is optional on unsupported or restricted devices. */ }
  };

  const turn = (hardcover: boolean, backwards: boolean) => {
    if (!context || context.state !== "running" || !output) return;
    const ac = context;
    const destination = output;
    const variation = 0.9 + Math.random() * 0.2;
    const duration = (hardcover ? 0.23 : 0.17) * variation;
    const time = ac.currentTime;
    const length = Math.ceil(ac.sampleRate * duration);
    const buffer = ac.createBuffer(1, length, ac.sampleRate);
    const data = buffer.getChannelData(0);
    let previous = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      previous += (white - previous) * 0.27;
      const progress = i / length;
      data[i] = (white * 0.28 + previous * 0.72) * (0.8 + 0.2 * Math.sin(progress * 31 + variation));
    }

    const source = ac.createBufferSource();
    const filter = ac.createBiquadFilter();
    const envelope = ac.createGain();
    source.buffer = buffer;
    filter.type = "bandpass";
    filter.Q.value = 0.58;
    filter.frequency.setValueAtTime((hardcover ? 740 : backwards ? 1650 : 1380) * variation, time);
    filter.frequency.exponentialRampToValueAtTime((hardcover ? 390 : backwards ? 880 : 1070) * variation, time + duration);
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(hardcover ? 0.14 : 0.11, time + duration * 0.14);
    envelope.gain.linearRampToValueAtTime(0.036, time + duration * 0.48);
    envelope.gain.linearRampToValueAtTime(hardcover ? 0.085 : 0.052, time + duration * 0.66);
    envelope.gain.linearRampToValueAtTime(0, time + duration);
    source.connect(filter).connect(envelope).connect(destination);
    source.onended = () => { source.disconnect(); filter.disconnect(); envelope.disconnect(); };
    source.start(time);
  };

  return {
    enable,
    turn,
    mute: () => { if (output) output.gain.value = 0; },
    dispose: () => {
      if (context && context.state !== "closed") void context.close().catch(() => {});
      context = undefined;
      output = undefined;
    },
  };
}
