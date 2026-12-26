/** Watched-game timing. At 1x, one second of watching is one second of game clock. */

export const STOPPAGE = {
  tip: 4.5,
  period: 4,
  freethrow: 6,
  madeBasket: 6.5,
  deadTurnover: 2,
  substitution: 1.6,
  timeout: 75,
  quarterBreak: 130,
  halftime: 240,
  horn: 5,
  gameEnd: 4,
  suddenDeath: 4,
  highlightHold: 0.8,
};

export function clockConsumed(event) {
  if (!event || event.startClock == null) return 0;
  return Math.max(0, event.startClock - event.clock);
}

function periodBreakSeconds(event, nextEvent) {
  if (!nextEvent || nextEvent.type === "game_end" || (nextEvent.type === "shot" && nextEvent.suddenDeath)) {
    return STOPPAGE.horn;
  }
  if (event.period === 2) return STOPPAGE.halftime;
  return STOPPAGE.quarterBreak;
}

export function watchSeconds(event, nextEvent = null) {
  const live = clockConsumed(event);
  let stop = 0;
  if (!event) return { live: 0, stop: 0, total: 0 };
  if (event.suddenDeath) stop = STOPPAGE.suddenDeath;
  else if (event.type === "tip") stop = STOPPAGE.tip;
  else if (event.type === "period") stop = STOPPAGE.period;
  else if (event.type === "freethrow") stop = STOPPAGE.freethrow;
  else if (event.type === "period_end") stop = periodBreakSeconds(event, nextEvent);
  else if (event.type === "game_end") stop = STOPPAGE.gameEnd;
  else if ((event.type === "shot" || event.type === "block") && event.made) stop = STOPPAGE.madeBasket;
  else if (event.type === "turnover" && !event.steal) stop = STOPPAGE.deadTurnover;
  else if (event.type === "substitution") stop = STOPPAGE.substitution;
  else if (event.type === "timeout") stop = STOPPAGE.timeout;
  if (event.highlight) stop += STOPPAGE.highlightHold;
  return { live, stop, total: live + stop };
}

export function gameWatchSeconds(game) {
  const events = game?.events || [];
  let live = 0;
  let stop = 0;
  for (let i = 0; i < events.length; i++) {
    const plan = watchSeconds(events[i], events[i + 1] || null);
    live += plan.live;
    stop += plan.stop;
  }
  return { live, stop, total: live + stop };
}
