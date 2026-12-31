(function (global) {
  'use strict';

  const N = (global.Nautilus = global.Nautilus || {});

  function createAudioEngine() {
    let ctx = null;
    let masterGain = null;
    let droneFilter = null;
    let chargeOsc = null;
    let chargeGain = null;
    let enabled = false;
    let initialized = false;

    function init() {
      if (initialized) return true;
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return false;

      try {
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.value = 0.0;
        masterGain.connect(ctx.destination);

        // Deep filtered abyssal ocean drone
        const droneA = ctx.createOscillator();
        const droneB = ctx.createOscillator();
        droneA.type = 'sine';
        droneB.type = 'triangle';
        droneA.frequency.value = 46;
        droneB.frequency.value = 69.2;

        droneFilter = ctx.createBiquadFilter();
        droneFilter.type = 'lowpass';
        droneFilter.frequency.value = 130;
        droneFilter.Q.value = 1.6;

        const droneGain = ctx.createGain();
        droneGain.gain.value = 0.14;

        droneA.connect(droneFilter);
        droneB.connect(droneFilter);
        droneFilter.connect(droneGain);
        droneGain.connect(masterGain);

        droneA.start();
        droneB.start();

        // Subtle crystalline charge hum
        chargeOsc = ctx.createOscillator();
        chargeOsc.type = 'sine';
        chargeOsc.frequency.value = 261.6;
        chargeGain = ctx.createGain();
        chargeGain.gain.value = 0.0;
        chargeOsc.connect(chargeGain);
        chargeGain.connect(masterGain);
        chargeOsc.start();

        initialized = true;
        return true;
      } catch (err) {
        return false;
      }
    }

    function setEnabled(next) {
      if (next) {
        if (!init()) return false;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(function () {});
        }
        enabled = true;
        masterGain.gain.setTargetAtTime(0.32, ctx.currentTime, 0.25);
      } else {
        enabled = false;
        if (masterGain && ctx) {
          masterGain.gain.setTargetAtTime(0.0, ctx.currentTime, 0.15);
        }
      }
      return enabled;
    }

    function toggle() {
      return setEnabled(!enabled);
    }

    function playSonarPing() {
      if (!enabled || !ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 1.15);

      filter.type = 'bandpass';
      filter.frequency.value = 1040;
      filter.Q.value = 4.0;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.22, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 1.5);
    }

    function playMirrorLock(bounceIdx) {
      if (!enabled || !ctx) return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      const freq = notes[Math.min(bounceIdx, notes.length - 1)];

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.6);
    }

    function playReceiverComplete() {
      if (!enabled || !ctx) return;
      const now = ctx.currentTime;
      const chord = [261.63, 392.0, 523.25, 659.25];
      chord.forEach(function (freq, idx) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.06 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now + idx * 0.06);
        osc.stop(now + 2.3);
      });
    }

    function playGrandVictoryFanfare() {
      if (!enabled || !ctx) return;
      const now = ctx.currentTime;
      const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
      notes.forEach(function (freq, idx) {
        const osc = ctx.createOscillator();
        const shimmer = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + idx * 0.085;
        osc.type = 'triangle';
        shimmer.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        shimmer.frequency.setValueAtTime(freq * 2, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.14, start + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.8);
        osc.connect(gain);
        shimmer.connect(gain);
        gain.connect(masterGain);
        osc.start(start);
        shimmer.start(start);
        osc.stop(start + 2.9);
        shimmer.stop(start + 2.9);
      });
    }

    function updateCharge(charge, receiving) {
      if (!enabled || !ctx || !chargeGain || !chargeOsc) return;
      const targetGain = receiving ? 0.04 + charge * 0.08 : charge > 0.95 ? 0.025 : 0;
      const targetFreq = 261.6 + charge * 261.6;
      chargeGain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.12);
      chargeOsc.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.15);
    }

    return {
      isEnabled: function () { return enabled; },
      setEnabled,
      toggle,
      playSonarPing,
      playMirrorLock,
      playReceiverComplete,
      playGrandVictoryFanfare,
      updateCharge
    };
  }

  N.createAudioEngine = createAudioEngine;
})(window);
