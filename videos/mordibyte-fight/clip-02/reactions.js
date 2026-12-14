// These are the two branches of the same exchange. Frame zero of both is the
// exact final attack exposure. Neither outcome is baked into the decision.
const decisionTime = 5.2 - 1 / 30;
const allHeroCels = heroCels.concat([
  [[154,69],[125,12],[106,114],[52,162],[137,150],[184,115],[201,124],[230,99],[231,207],[275,278],[207,353],[212,406],[341,263],[281,350],[283,406],[125,238],[309,126],[177,104],[171,96],[236,91]],
  [[107,177],[80,118],[48,224],[9,262],[93,255],[133,213],[168,177],[217,155],[197,276],[291,277],[356,347],[403,344],[285,191],[361,261],[400,244],[96,334],[234,195],[128,215],[123,199],[217,147]],
  [[144,275],[110,201],[103,303],[42,399],[104,406],[184,281],[227,314],[194,352],[218,381],[304,389],[292,402],[344,404],[326,275],[362,376],[406,405],[98,405],[191,411],[156,303],[166,288],[193,348]],
  [[290,178],[265,110],[196,189],[175,273],[173,406],[309,195],[342,192],[323,248],[221,304],[106,380],[81,391],[82,408],[342,253],[349,373],[388,404],[121,298],[229,334],[273,202],[296,200],[324,243]],
  [[317,119],[292,54],[224,132],[157,181],[208,261],[301,151],[303,206],[343,180],[224,232],[180,302],[72,381],[65,414],[324,274],[310,376],[353,407],[125,261],[241,246],[285,157],[325,153],[344,180]],
  [[191,62],[166,4],[133,110],[88,167],[136,125],[207,100],[269,91],[315,61],[176,210],[112,284],[50,382],[59,415],[288,276],[314,375],[364,408],[63,213],[145,192],[162,99],[193,91],[316,56]],
  [[283,111],[268,47],[174,128],[123,154],[135,203],[269,155],[322,150],[411,119],[165,242],[104,307],[14,388],[35,415],[289,267],[316,375],[365,410],[89,216],[155,195],[248,155],[284,147],[409,114]],
  [[245,65],[218,1],[167,96],[109,159],[160,195],[248,100],[323,123],[386,96],[204,226],[147,291],[53,382],[63,414],[308,275],[337,377],[382,411],[109,246],[190,204],[224,105],[256,97],[390,92]],
]);

const reactions = {
  hit: {
    hero: [[0,6],[0.32,6],[0.56,8],[0.70,8],[0.97,9],[1.16,10],[1.89,10],
      [2.47,11],[2.71,11],[3.52,12],[4,12]],
    boss: [[0,6],[0.37,6],[0.85,7],[1.43,7],[2.13,3],[2.52,3],[3.27,0],[4,0]],
  },
  counter: {
    hero: [[0,6],[0.12,6],[0.42,13],[0.74,13],[1.12,14],[1.40,14],[2.06,15],
      [2.55,15],[3.34,7],[3.8,7]],
    boss: [[0,6],[0.36,6],[0.88,7],[1.43,7],[1.64,1],[1.90,2],[2.27,3],
      [2.52,3],[3.28,1],[3.8,1]],
  },
};

function resolveAttack(t, kind) {
  const hit = kind === "hit";
  // Continue the reverse angle through the first contact. Cut on the recoil
  // or the parry rather than jumping to a wide camera on the first frame.
  if (t < (hit ? 0.53 : 0.56)) {
    guardClose(decisionTime + t, kind);
    return;
  }
  const action = reactions[kind];
  const worldTime = decisionTime + t;
  const travel = ease(t, 0.02, hit ? 0.5 : 0.32);
  const ember = 1 - ease(t, hit ? 0.46 : 0.31, hit ? 0.67 : 0.56);
  const wind = 1 - ease(t, 0.4, 0.94);
  const counterFlight = hit ? 0 : ease(t, 1.05, 1.56);
  const stagger = hit ? 0 : pulse(t, 1.48, 1.88, 2.27);
  const fall = hit ? ease(t, 0.43, 1.18) : 0;
  const kick = hit ? pulse(t, 1.09, 1.16, 1.55) : pulse(t, 1.52, 1.60, 1.98);
  const step = hit ? 0 : ease(t, 0.68, 1.17);
  const heroX = 164 - 32 * fall + 48 * step;
  const bossX = 745 + (hit ? 0 : 30 * ease(t, 1.52, 2.17));
  const heroLift = hit ? 38 * pulse(t, 0.48, 0.80, 1.13) : 0;
  const bossLift = 39 * stagger;
  ctx.save();
  frameOutcome(t, hit, fall, stagger, kick);
  stage(worldTime);
  aura(bossX - 20, 306, 230, "208,35,72", 0.24 * ember);
  arenaWake(worldTime, 1, ember, ember);
  ellipse(heroX, 422, 41 + fall * 17 - heroLift * 0.42, 4.4, "rgba(5,5,16,.78)");
  ellipse(bossX + 4, 423, 84 - bossLift * 0.48, 7.8 - bossLift * 0.045, "rgba(6,4,17,.77)");
  const guard = drawFighter(false, t, heroX, 421 - heroLift, 0.424, 0.75 * ember, { action: action.hero, wind });
  const hand = drawFighter(true, t, bossX, 420 - bossLift, 0.83, 0.72 * ember, { action: action.boss, wind });
  if (ember > 0) {
    const x = guard.x + 53 - 50 * travel;
    const y = guard.y + 4;
    const retract = ease(t, 0.05, 0.46);
    const tail = { x: lerp(hand.x, x + 25, retract), y: lerp(hand.y, y, retract) };
    const r = 31 * ember;
    blastTrail(x, y, tail, r, worldTime);
    redCore(x, y, r, worldTime);
    ctx.save();
    ctx.globalAlpha = 1 - travel;
    drawPasswordLock(x, y);
    ctx.restore();
  }
  if (hit) {
    const impact = pulse(t, 0.44, 0.52, 0.73);
    aura(guard.face.x + 2, guard.face.y + 8, 70, "242,78,94", impact * 0.68);
    pressureRing(guard.face.x, guard.face.y + 10, t - 0.47, 30);
    speed(t, 0.7 * pulse(t, 0.48, 0.64, 0.98), -1);
    debris(heroX - 19, 420, t - 1.15, "#998696");
    dustWake(heroX, t - 1.12, 1.6);
    dustWake(heroX + 36, t - 2.69, 0.35);
  } else {
    const parry = pulse(t, 0.10, 0.36, 1.11);
    const x = lerp(guard.x + 8, hand.face.x - 6, counterFlight);
    const y = lerp(guard.y, hand.face.y + 12, counterFlight) - 16 * Math.sin(counterFlight * Math.PI);
    aura(guard.x, guard.y, 79, "79,244,194", 0.55 * parry);
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.globalAlpha = parry;
      ctx.strokeStyle = i === 1 ? "#e8fff4" : mint;
      ctx.lineWidth = 2.6 - i * 0.4;
      ctx.beginPath();
      ctx.ellipse(guard.x - 4 + i * 6, guard.y + 10, 16 + i * 6, 43 + i * 6, -0.28, -1.52, 1.68);
      ctx.stroke();
      ctx.restore();
    }
    const energy = ease(t, 0.36, 0.83) * (1 - ease(t, 1.56, 1.75));
    if (energy > 0) {
      for (let i = 0; i < 3; i++) {
        const pts = Array.from({length: 40}, (_, n) => {
          const u = n / 39;
          const px = lerp(guard.x, x, u);
          const py = lerp(guard.y, y, u) - 12 * Math.sin(Math.PI * u);
          return [px, py + Math.sin(12 * u - 16 * t + i * tau / 3) * Math.sin(u * Math.PI) * 12];
        });
        line(pts, i === 1 ? "#e8fff4" : mint, 1.8 * energy);
      }
      seal(x, y, 24 * energy, t, mint, true);
    }
    speed(t, pulse(t, 1.03, 1.34, 1.78), 1);
    debris(hand.face.x, hand.face.y + 12, t - 1.55, mint);
    dustWake(bossX, t - 2.27, 1.68);
  }
  ctx.restore();
}
