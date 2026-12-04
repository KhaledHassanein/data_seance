/** Original synthesized chime, explicitly enabled by the user; never loads audio files. */
let context: AudioContext | undefined;
/** Plays a quiet original two-tone chime; rejects when the browser denies audio. */
export async function playChime():Promise<void> {
 context ??= new AudioContext();
 await context.resume();
 const gain=context.createGain();gain.gain.setValueAtTime(0.025,context.currentTime);gain.gain.exponentialRampToValueAtTime(0.0001,context.currentTime+0.8);gain.connect(context.destination);
 for(const frequency of [220,330]) { const oscillator=context.createOscillator();oscillator.type='sine';oscillator.frequency.value=frequency;oscillator.connect(gain);oscillator.start();oscillator.stop(context.currentTime+0.8); }
}
