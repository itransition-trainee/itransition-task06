import type { TrailerAudioScriptDto } from "@/shared/types/trailer.types"

interface WebkitAudioWindow extends Window {
  webkitAudioContext?: typeof AudioContext
}

const MASTER_GAIN = 0.24

function semitoneToFreq(rootFreq: number, semitones: number): number {
  return rootFreq * 2 ** (semitones / 12)
}

function createNoiseBuffer(
  ctx: AudioContext,
  durationSec: number,
): AudioBuffer {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec))
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate)
  const channel = buffer.getChannelData(0)

  for (let i = 0; i < sampleCount; i++) {
    channel[i] = Math.random() * 2 - 1
  }

  return buffer
}

export class TrailerAudioEngine {
  private ctx: AudioContext | null = null

  public start(script: TrailerAudioScriptDto, durationSec: number): void {
    this.stop()

    const AudioCtx =
      window.AudioContext ?? (window as WebkitAudioWindow).webkitAudioContext
    if (!AudioCtx) {
      return
    }

    const ctx = new AudioCtx()
    this.ctx = ctx

    if (ctx.state === "suspended") {
      void ctx.resume()
    }

    const now = ctx.currentTime
    const master = ctx.createGain()
    master.gain.setValueAtTime(0.001, now)
    master.gain.linearRampToValueAtTime(MASTER_GAIN, now + 0.12)
    master.gain.setValueAtTime(
      MASTER_GAIN,
      Math.max(now + 0.2, now + durationSec - 0.35),
    )
    master.gain.linearRampToValueAtTime(0.0001, now + durationSec)
    master.connect(ctx.destination)

    this.scheduleDrone(ctx, master, script, now, durationSec)
    this.schedulePulse(ctx, master, script, now, durationSec)
    this.scheduleRiser(ctx, master, script, now)

    for (const hitOffset of script.hitTimesSec) {
      if (hitOffset >= 0 && hitOffset < durationSec) {
        this.scheduleImpactHit(ctx, master, script.rootFreq, now + hitOffset)
      }
    }
  }

  public stop(): void {
    if (!this.ctx) {
      return
    }
    const current = this.ctx
    this.ctx = null
    void current.close().catch(() => undefined)
  }

  private scheduleDrone(
    ctx: AudioContext,
    dest: AudioNode,
    script: TrailerAudioScriptDto,
    startTime: number,
    durationSec: number,
  ): void {
    const osc = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()

    osc.type =
      script.mood === "dark" || script.mood === "sci-fi"
        ? "sawtooth"
        : "triangle"
    osc.frequency.setValueAtTime(script.rootFreq, startTime)

    filter.type = "lowpass"
    filter.frequency.setValueAtTime(240, startTime)
    filter.frequency.linearRampToValueAtTime(420, startTime + durationSec)

    gain.gain.setValueAtTime(0.32, startTime)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(dest)

    osc.start(startTime)
    osc.stop(startTime + durationSec)
  }

  private schedulePulse(
    ctx: AudioContext,
    dest: AudioNode,
    script: TrailerAudioScriptDto,
    startTime: number,
    durationSec: number,
  ): void {
    const stepSec = 60 / Math.max(60, script.bpm) / 2
    const stepCount = Math.floor(durationSec / stepSec)
    const scale = script.scale.length > 0 ? script.scale : [0, 3, 7]

    for (let i = 0; i < stepCount; i++) {
      const noteTime = startTime + i * stepSec
      const semitone = scale[i % scale.length] ?? 0
      const freq = semitoneToFreq(script.rootFreq * 2, semitone)

      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type =
        script.mood === "upbeat" || script.mood === "emotional"
          ? "triangle"
          : "sine"
      osc.frequency.setValueAtTime(freq, noteTime)

      const peak = i % 2 === 0 ? 0.16 : 0.09
      gain.gain.setValueAtTime(0.0001, noteTime)
      gain.gain.linearRampToValueAtTime(peak, noteTime + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + stepSec * 0.9)

      osc.connect(gain)
      gain.connect(dest)

      osc.start(noteTime)
      osc.stop(noteTime + stepSec)
    }
  }

  private scheduleImpactHit(
    ctx: AudioContext,
    dest: AudioNode,
    rootFreq: number,
    hitTime: number,
  ): void {
    const osc = ctx.createOscillator()
    const oscGain = ctx.createGain()

    osc.type = "sine"
    osc.frequency.setValueAtTime(Math.max(90, rootFreq * 2.4), hitTime)
    osc.frequency.exponentialRampToValueAtTime(32, hitTime + 0.45)

    oscGain.gain.setValueAtTime(0.7, hitTime)
    oscGain.gain.exponentialRampToValueAtTime(0.0001, hitTime + 0.5)

    osc.connect(oscGain)
    oscGain.connect(dest)
    osc.start(hitTime)
    osc.stop(hitTime + 0.55)

    const noise = ctx.createBufferSource()
    noise.buffer = createNoiseBuffer(ctx, 0.35)

    const filter = ctx.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.setValueAtTime(900, hitTime)
    filter.frequency.exponentialRampToValueAtTime(140, hitTime + 0.35)

    const noiseGain = ctx.createGain()
    noiseGain.gain.setValueAtTime(0.28, hitTime)
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, hitTime + 0.35)

    noise.connect(filter)
    filter.connect(noiseGain)
    noiseGain.connect(dest)
    noise.start(hitTime)
    noise.stop(hitTime + 0.36)
  }

  private scheduleRiser(
    ctx: AudioContext,
    dest: AudioNode,
    script: TrailerAudioScriptDto,
    startTime: number,
  ): void {
    const riserDuration = script.riserEndSec - script.riserStartSec
    if (riserDuration <= 0.2) {
      return
    }

    const from = startTime + script.riserStartSec
    const to = startTime + script.riserEndSec

    const noise = ctx.createBufferSource()
    noise.buffer = createNoiseBuffer(ctx, riserDuration)

    const filter = ctx.createBiquadFilter()
    filter.type = "bandpass"
    filter.Q.setValueAtTime(2.2, from)
    filter.frequency.setValueAtTime(220, from)
    filter.frequency.exponentialRampToValueAtTime(2400, to)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, from)
    gain.gain.exponentialRampToValueAtTime(0.3, to)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(dest)
    noise.start(from)
    noise.stop(to)
  }
}
