
/* =====================================================================
   PUPPET: brings a rigged character (rig/rig.js) to life with GSAP.
   - One render per frame (gsap.ticker) composes two layers of motion:
       idle life (breathing, head bob, random tilts, blinks, hair follow-through)
       + the current pose (state values that GSAP tweens: arms, legs, lean, jump…)
   - Actions return GSAP timelines so scenes can sequence and overlap them.
   - Calm animations (a Settings toggle, off by default): no idle loops; scenes jump timelines to their end.
     Deliberately NOT tied to the OS prefers-reduced-motion flag: managed work laptops often have it on, and the
     scenes are the point of Team Streak on a shared screen. The host chooses in Settings instead.
   ===================================================================== */
let REDUCED_MOTION = (() => { try { return !!JSON.parse(localStorage.getItem("tcg.settings") || "{}").calmMotion; } catch (e) { return false; } })();

function Puppet(svg, P) {
  const q = s => svg.querySelector(s);
  const parts = { root: q(".ch-root"), hairBack: q(".ch-hairback"), head: q(".ch-head"), torso: q(".ch-torso"), eyes: q(".ch-eyes"),
    hair: q(".ch-hair"), set: q(".ch-headset"), armL: q(".ch-arm-l"), armR: q(".ch-arm-r"), legL: q(".ch-leg-l"), legR: q(".ch-leg-r"), shadow: q(".ch-shadow") };
  const per = 2.9 + Math.random() * .7;   // each character breathes at their own pace
  // Pose state: GSAP tweens these numbers; render() turns them into transforms.
  const st = { t: Math.random() * 10, tilt: 0, hairRot: 0, hairVel: 0, blink: 0,
    jumpY: 0, sx: 1, sy: 1, lean: 0, armL: 0, armR: 0, legL: 0, legR: 0, headTilt: 0, headY: 0, look: 0, idle: 1, walk: 0, walkPh: 0, hz: 2.1, sweat: 0 };
  const T = (el, tf) => el && el.setAttribute("transform", tf);
  const rot = (el, a) => { if (!el) return; const [x, y] = el.dataset.pivot.split(","); T(el, `rotate(${a.toFixed(2)} ${x} ${y})`); };
  let expr = "idle", dead = false;
  const loops = [];

  function render(time, dtMs) {
    if (dead) return;
    const dt = Math.min(.05, dtMs / 1000); st.t += dt;
    const idle = REDUCED_MOTION ? 0 : st.idle;
    // hair / headphones follow-through: a damped spring chasing the head's tilt
    const tilt = st.tilt * idle + st.headTilt;
    st.hairVel += ((tilt - st.hairRot) * 90 - st.hairVel * 9) * dt; st.hairRot += st.hairVel * dt;
    // walk cycle
    if (st.walk > .001) st.walkPh += dt * 2 * Math.PI * st.hz * (typeof SceneKit !== "undefined" ? SceneKit.pace : 1);  // legs keep up with sped-up scenes
    const w = Math.sin(st.walkPh) * st.walk, wb = Math.abs(Math.cos(st.walkPh)) * st.walk;
    const breath = Math.sin(st.t * 2 * Math.PI / per) * idle, bob = Math.sin(st.t * 2 * Math.PI / per - .6) * idle;
    T(parts.root, `translate(0 ${(st.jumpY - wb * 7).toFixed(2)}) rotate(${(st.lean + w * 2).toFixed(2)} 120 320) translate(120 320) scale(${st.sx.toFixed(3)} ${st.sy.toFixed(3)}) translate(-120 -320)`);
    T(parts.shadow, `translate(0 ${(-st.jumpY + wb * 7).toFixed(2)}) translate(120 320) scale(${(1 + st.jumpY / 160).toFixed(3)} 1) translate(-120 -320)`);
    T(parts.torso, `translate(120 274) scale(${1 + breath * .006} ${1 + breath * .018}) translate(-120 -274)`);
    T(parts.head, `translate(0 ${(bob * 1.6 - breath * .4 + st.headY).toFixed(2)}) rotate(${tilt.toFixed(2)} 120 180)`);
    rot(parts.hair, (st.hairRot - tilt) * -0.9);
    rot(parts.hairBack, (st.hairRot - tilt) * -1.4 + tilt * .3);
    rot(parts.set, (st.hairRot - tilt) * -0.5);
    const sway = Math.sin(st.t * 2 * Math.PI / per - 1.2) * 1.6 * idle;
    rot(parts.armL, sway + st.armL + w * 16); rot(parts.armR, -sway + st.armR - w * 16);
    rot(parts.legL, st.legL - w * 20); rot(parts.legR, st.legR + w * 20);
    T(parts.eyes, `translate(${st.look.toFixed(2)} 121) scale(1 ${(1 - st.blink * .92).toFixed(3)}) translate(0 -121)`);
  }
  gsap.ticker.add(render);

  // Idle life: random head tilts and blinks (sometimes a double blink).
  if (!REDUCED_MOTION) {
    const tiltLoop = () => { if (dead) return; gsap.to(st, { tilt: (Math.random() - .5) * 9, duration: .9, ease: "sine.inOut" }); loops.push(gsap.delayedCall(2.5 + Math.random() * 3, tiltLoop)); };
    const blinkLoop = () => {
      if (dead) return;
      const tl = gsap.timeline().to(st, { blink: 1, duration: .07, ease: "power2.in" }).to(st, { blink: 0, duration: .1, ease: "power2.out" });
      if (Math.random() < .25) tl.to(st, { blink: 1, duration: .06, ease: "power2.in" }, "+=.05").to(st, { blink: 0, duration: .09, ease: "power2.out" });
      loops.push(gsap.delayedCall(2 + Math.random() * 3, blinkLoop));
    };
    loops.push(gsap.delayedCall(1 + Math.random() * 3, tiltLoop), gsap.delayedCall(.5 + Math.random() * 3, blinkLoop));
  }

  // Named arm/leg poses (degrees added to the resting pose). Right arm holds any prop.
  const POSES = {
    rest:      { armL: 0, armR: 0, lean: 0, headTilt: 0, look: 0, idle: 1 },
    address:   { armL: -46, armR: 46, lean: 0, headTilt: 4, look: 3, idle: .4 },      // both hands on the club, eyes on the ball
    backswing: { armL: -172, armR: 146, lean: -5, headTilt: 6, look: 4, idle: 0 },
    follow:    { armL: -112, armR: -104, lean: 7, headTilt: -10, look: 6, idle: 0 },
    puttBack:  { armL: -30, armR: 64, lean: 0, headTilt: 5, look: 3, idle: 0 },
    puttThru:  { armL: -64, armR: 28, lean: 0, headTilt: 5, look: 5, idle: 0 },
    cheer:     { armL: 140, armR: -140, lean: 0, headTilt: 0, look: 0, idle: 1 },
    slump:     { armL: 6, armR: -6, lean: 0, headTilt: -6, look: 0, idle: .3 },
    shrug:     { armL: 62, armR: -62, lean: 0, headTilt: 8, look: 0, idle: .5 },
    watch:     { armL: 4, armR: -10, lean: 3, headTilt: -6, look: 7, idle: .6 },         // club resting, eyes following the ball
  };
  const api = {
    st, svg, P,
    get expr() { return expr; },
    face(e) { if (e && e !== expr) { expr = e; Rig.setExpression(svg, P, e); } return api; },
    pose(name, duration = .35, ease = "power2.inOut") { return gsap.to(st, { ...POSES[name], duration, ease }); },
    // anticipation squash -> stretch on take-off -> fall -> squash on landing -> elastic settle
    jump(h = 44) {
      return gsap.timeline()
        .to(st, { sy: .88, sx: 1.08, duration: .16, ease: "sine.inOut" })
        .to(st, { jumpY: -h, duration: .3, ease: "power2.out" })
        .to(st, { sy: 1.1, sx: .93, duration: .12, ease: "power2.out" }, "<")
        .to(st, { sy: 1, sx: 1, duration: .18, ease: "sine.inOut" })
        .to(st, { jumpY: 0, duration: .26, ease: "power2.in" }, "<")
        .to(st, { sy: .86, sx: 1.1, duration: .07, ease: "power2.out" })
        .to(st, { sy: 1, sx: 1, duration: .45, ease: "elastic.out(1,.45)" });
    },
    cheer(times = 2) {
      const tl = gsap.timeline().add(() => api.face("happy")).add(api.pose("cheer", .28, "back.out(2)"));
      for (let i = 0; i < times; i++) tl.add(api.jump(i ? 34 : 46), i ? "-=.2" : "<");
      return tl;
    },
    slump() {
      return gsap.timeline().add(() => api.face("sad"))
        .to(st, { sy: .95, sx: 1.03, headY: 5, duration: .5, ease: "power2.out" })
        .add(api.pose("slump", .6, "power2.out"), "<");
    },
    unslump() { return gsap.timeline().to(st, { sy: 1, sx: 1, headY: 0, duration: .4, ease: "back.out(2)" }).add(api.pose("rest", .4), "<"); },
    walking(on) { return gsap.to(st, { walk: on ? 1 : 0, hz: 2.1, duration: on ? .18 : .25, ease: "sine.out" }); },
    running(on) { return gsap.to(st, { walk: on ? 1.35 : 0, hz: 3.3, duration: on ? .2 : .3, ease: "sine.out" }); },
    // Put something in a hand ("l" or "r"), or empty it with null.
    hold(side, what) {
      const slot = svg.querySelector(side === "l" ? ".ch-prop-l" : ".ch-prop");
      if (slot) slot.innerHTML = what ? Rig.HELD[what](side === "l" ? 75 : 165, 254) : "";
      return api;
    },
    // Full golf swing. Calls onImpact at contact so the scene can launch the ball.
    swing(onImpact, putt = false) {
      const tl = gsap.timeline().add(() => api.face("determined"));
      if (putt) {
        tl.add(api.pose("address", .3)).add(api.pose("puttBack", .45, "sine.inOut"), "+=.15")
          .add(api.pose("puttThru", .22, "power2.in")).addLabel("impact", "-=.1").add(onImpact, "impact").add(api.pose("address", .5, "sine.inOut"), "+=.35");
        return tl;
      }
      tl.add(api.pose("address", .3))
        .to(st, { armL: -40, armR: 40, duration: .14, ease: "sine.inOut", yoyo: true, repeat: 1 }, "+=.05")   // waggle
        .add(api.pose("backswing", .7, "power2.inOut"))                                                      // anticipation
        .to(st, { sy: .96, sx: 1.03, duration: .7, ease: "power2.inOut" }, "<")
        .add(api.pose("address", .13, "power3.in"), "+=.1")                                                  // downswing
        .to(st, { sy: 1.02, sx: .99, duration: .13, ease: "power3.in" }, "<")
        .addLabel("impact").add(onImpact)
        .add(api.pose("follow", .3, "power2.out"))                                                           // follow-through
        .to(st, { sy: 1, sx: 1, duration: .5, ease: "elastic.out(1,.5)" }, "<")
        .to(st, { armL: "-=8", armR: "-=8", duration: .25, ease: "sine.out", yoyo: true, repeat: 1 });       // overlap: arms settle after the body
      return tl;
    },
    sweat(on) { return gsap.to(st, { sweat: on ? 1 : 0, duration: .3 }); },
    destroy() { dead = true; gsap.ticker.remove(render); loops.forEach(l => l.kill()); gsap.killTweensOf(st); },
  };
  return api;
}
