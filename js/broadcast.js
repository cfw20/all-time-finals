/** Spoken Finals commentary. Original lines, not recordings of any announcer. */

import { isDeepThree, isThreePointSpot } from "./engine.js";

const recent = [];

function pick(lines, seed) {
  const line = lines[Math.abs(seed) % lines.length];
  if (recent.includes(line) && lines.length > 1) return lines[(Math.abs(seed) + 1) % lines.length];
  recent.push(line);
  if (recent.length > 8) recent.shift();
  return line;
}

function dist(event) {
  if (!event.shotSpot) return 0;
  return Math.hypot(event.shotSpot.x, event.shotSpot.zFromHoop);
}

export function callFor(event, game) {
  const shooter = event.shooterName || "The shooter";
  const passer = event.passerName || "the passer";
  const seed = (event.index || 0) * 17 + (event.period || 1) * 3;
  const home = game.home.short;
  const away = game.away.short;
  const score = `${home} ${event.scoreHome}, ${away} ${event.scoreAway}`;

  if (event.type === "tip") {
    return {
      play: event.text || `Tip-off. ${event.winnerName} wins the tap and takes the first possession.`,
      color: "Both benches are locked in. This one is going to be played in the half court and in transition.",
    };
  }
  if (event.type === "period") {
    return {
      play: event.period === 3
        ? "We are back for the second half. The ball is live."
        : `${event.period <= 4 ? `Quarter ${event.period}` : "Overtime"} is underway.`,
      color: event.period === 3 ? "Halftime adjustments matter now. Watch who comes out aggressive." : "Fresh legs, same basket, and the shot clock is live.",
    };
  }
  if (event.type === "period_end") {
    return {
      play: event.period === 2
        ? `Halftime. ${score}. The players are leaving the floor.`
        : `That is the horn. End of the period. ${score}.`,
      color: "The clock is stopped.",
    };
  }
  if (event.type === "game_end") {
    return {
      play: `That is the final horn. ${event.winnerName} wins it.`,
      color: "A Finals game decided by the possessions that mattered, on both ends of the floor.",
    };
  }
  if (event.type === "substitution") {
    return {
      play: `${event.inName} checks in for ${event.outName}.`,
      color: "A substitution with the clock stopped. The five on the floor has to stay organized.",
    };
  }
  if (event.type === "turnover") {
    return {
      play: event.steal
        ? pick([
          `${event.stealerName} steals it from ${shooter}.`,
          `${event.stealerName} takes it from ${shooter}. The other side has the ball.`,
        ], seed)
        : `${shooter} loses the ball. The other team takes possession.`,
      color: "That is what active hands do. You cannot be careless against this defense.",
    };
  }
  if (event.type === "foul") {
    return {
      play: event.andOneMade
        ? `${shooter} finishes through the foul and the basket counts.`
        : `${event.foulerName} fouls ${shooter}. Free throws coming.`,
      color: event.andOneMade ? "He absorbed the contact and still finished. That is a tough two-possession swing if the free throw drops." : "The defense got there late. Now they have to defend without fouling.",
    };
  }
  if (event.type === "freethrow") {
    return {
      play: event.made
        ? `${shooter} at the line. Good. ${event.attempt} of ${event.fta}.`
        : `${shooter} misses the free throw. ${event.rebounderName || "The rebound"} comes down with it.`,
      color: event.made ? "Routine, and the defense has to get back." : "A miss at the line gives the other side a chance to run.",
    };
  }
  if (event.type === "timeout") {
    return { play: `Timeout. ${score}. The players are stopped.`, color: "The clock is stopped." };
  }
  if (event.type !== "shot") return null;

  const atRim = (event.shotType === "layup" || event.shotType === "dunk") && (!event.shotSpot || event.shotSpot.zFromHoop <= 6);
  const realThree = event.shotType === "three" && (!event.shotSpot || isThreePointSpot(event.shotSpot));
  const deep = realThree && isDeepThree(event);
  // A three is never "at the rim". A deep three is only a three from well beyond the arc.
  const where = realThree
    ? (deep ? "deep three" : "three-pointer")
    : atRim
      ? "at the rim"
      : "from the midrange";

  const passed = Boolean(event.passerId && event.shooterId && event.passerId !== event.shooterId);
  const setup = passed ? `${passer} passes to ${shooter}. ` : "";
  if (event.blocked) {
    return {
      play: pick([
        `${setup}${shooter} shoots, and ${event.blockerName} blocks it. No basket.`,
        `${setup}${event.blockerName} rejects the shot. ${event.rebounderName || "The defense"} comes up with the ball.`,
      ], seed),
      color: "The contest was there the whole way. That is a defensive possession, not a free pass to the rim.",
    };
  }
  if (event.made && event.shotType === "dunk") {
    return {
      play: pick([
        `${setup}${shooter} rises at the rim and slams it through. Two points.`,
        `${setup}${shooter} finishes the dunk. It is good for two.`,
      ], seed),
      color: "Two points, and the defense was a step late getting back to the rim.",
    };
  }
  if (event.made && realThree && deep) {
    return {
      play: pick([
        `${setup}${shooter}, deep three. It is good. Three points.`,
        `${setup}${shooter} for the deep three. Count it. Three points.`,
        `${setup}Deep three, good for ${shooter}. Three points.`,
      ], seed),
      color: "He was well beyond the arc, the closeout was late, and that one is worth three.",
    };
  }
  if (event.made && realThree) {
    return {
      play: pick([
        `${setup}${shooter}, three-pointer. It is good. Three points.`,
        `${setup}${shooter} from three. Count it.`,
        `${setup}Three-pointer, good for ${shooter}. Three points.`,
      ], seed),
      color: "He was behind the line, and that one is worth three.",
    };
  }
  if (event.made) {
    return {
      play: pick([
        `${setup}${shooter} ${where}. Count it. Two points.`,
        `${setup}${shooter} scores ${where}. Good. ${score}.`,
        `${setup}Good for ${shooter} ${where}. Two points.`,
      ], seed),
      color: atRim
        ? "He got all the way to the basket and finished. That is two."
        : "He got to his spot, the help was late, and he finished the possession.",
    };
  }
  return {
    play: pick([
      `${setup}${shooter} shoots ${where}. No good. ${event.rebounderName} rebounds.`,
      realThree
        ? `${setup}The three-pointer is no good. ${event.rebounderName} comes down with the rebound.`
        : `${setup}The shot is no good. ${event.rebounderName} comes down with the rebound.`,
    ], seed),
    color: "The contest bothered it. Now the rebound decides the possession.",
  };
}

export function createAnnouncer() {
  let mode = "full";
  let liveUtterance = null;
  let unlockedAt = 0;
  const caption = () => document.getElementById("commentaryCaption");

  function voice(role) {
    const voices = window.speechSynthesis?.getVoices?.() || [];
    const english = voices.filter((item) => /^en/i.test(item.lang));
    if (!english.length) return null;
    return role === "color" ? english[Math.min(1, english.length - 1)] : english[0];
  }

  function speak(text, role) {
    if (!text || mode === "off" || !window.speechSynthesis) return;
    if (mode === "play" && role === "color") return;
    if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = role === "color" ? 0.98 : 1.06;
    utterance.pitch = role === "color" ? 0.86 : 1.02;
    utterance.volume = 1;
    const chosen = voice(role);
    if (chosen) utterance.voice = chosen;
    liveUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  }

  if (window.speechSynthesis) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", () => window.speechSynthesis.getVoices());
  }

  return {
    setMode(next) {
      mode = next === "play" || next === "off" ? next : "full";
      if (mode === "off") {
        window.speechSynthesis?.cancel();
        const node = caption();
        if (node) node.hidden = true;
      }
    },
    mode() { return mode; },
    stop() { window.speechSynthesis?.cancel(); },
    unlock(announce = false) {
      if (!window.speechSynthesis) return;
      const voices = window.speechSynthesis.getVoices() || [];
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
      unlockedAt = performance.now();
      if (!announce && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) return;
      if (announce) window.speechSynthesis.cancel();
      const captionText = caption()?.textContent?.trim();
      const line = announce ? (captionText || "Commentary is on.") : "Commentary is on.";
      const speakLine = () => {
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        const utterance = new SpeechSynthesisUtterance(line);
        utterance.volume = 1;
        utterance.rate = 1;
        utterance.pitch = 1;
        const english = (window.speechSynthesis.getVoices() || []).find((item) => /^en/i.test(item.lang));
        if (english) utterance.voice = english;
        liveUtterance = utterance;
        window.speechSynthesis.speak(utterance);
      };
      speakLine();
      if (announce && !voices.length) {
        window.speechSynthesis.addEventListener?.("voiceschanged", speakLine, { once: true });
      }
    },
    call(event, game) {
      const lines = callFor(event, game);
      const node = caption();
      if (!lines) {
        if (node) node.hidden = true;
        return;
      }
      const play = event.text || lines.play;
      if (node) {
        node.hidden = mode === "off";
        // The call describes the play that happened. Extra color lines are not added.
        node.textContent = play;
      }
      if (mode === "off") return;
      // Sound on has to finish starting. Cancelling it in the same moment leaves the speakers silent.
      if (performance.now() - unlockedAt < 700) return;
      window.speechSynthesis?.cancel();
      speak(play, "play");
    },
  };
}
