import Phaser from 'phaser';
import { play } from '../audio/audio';
import { bus } from '../bus';
import { canBegin, type Trigger } from '../core/engine';
import type { RoomId } from '../core/state';
import { ARM, armAt, hidden } from '../core/puzzles2';
import { ROOMS } from '../data';
import { H3, isDark } from '../data/chapter1';
import { WARM } from '../data/chapter3';
import { armStill, CARRIED } from '../data/chapter4';
import type { Hotspot } from '../data/kit';
import { PICTURES, SHEETS } from '../data/pictures';
import { arrive, fire, isBusy, place, tick, useStore } from '../store';
import { input, release } from './input';

const W = 480, H = 270, FLOOR = 207, SPEED = 50, STEP = 60;
const IMG = './assets/img/';
const FRAME = { use: 16, knockBack: 17, knockHit: 18, startle: 19, sit: 20, facing: 24, wave: 25 };
const CCTV = { x: 470, y: 108, w: 96, h: 54 };
/** The MNEMOS machines, whose light breathes. */
const GLOW: Partial<Record<RoomId, [number, number, number]>> = { medbay: [453, 116, 30], life: [385, 111, 22], galley: [128, 116, 22], lab: [132, 116, 22], reactor: [134, 116, 22], deck: [132, 116, 22], command: [366, 116, 22] };
const LOOK: Record<string, number> = { scanner: 262, dom: 356, glass: 350 };
const LAMP = { cyan: 0x3cc4c9, red: 0xbf3138 };
/** Where the command centre lies in the picture of the whole ship (art/pictures.py, end_observer). */
const CROSS = { x: 1014, y: -22, w: 2700, h: 708 };
/** Tests may walk faster; players never do. */
export const pace = { k: 1, x: 0, cam: 0, arm: { x: 0, dir: 1 as 1 | -1 } };

export class RoomScene extends Phaser.Scene {
  private room: RoomId = 'medbay';
  private back!: Phaser.GameObjects.Image;
  private front!: Phaser.GameObjects.Image;
  private player!: Phaser.GameObjects.Sprite;
  private shade!: Phaser.GameObjects.Sprite;
  private contact!: Phaser.GameObjects.Graphics;
  private live!: Phaser.GameObjects.Graphics;
  private marks!: Phaser.GameObjects.Graphics;
  private lids!: Phaser.GameObjects.Graphics;
  private arm!: Phaser.GameObjects.Image;
  private wash!: Phaser.GameObjects.Rectangle;
  private far: Phaser.GameObjects.Container | null = null;
  private feed!: Phaser.GameObjects.RenderTexture;
  private feedRoom!: Phaser.GameObjects.Image;
  private feedGhost!: Phaser.GameObjects.Sprite;
  private ghost = { x: 0, dir: 1 as 1 | -1, dist: 0, moving: false, apart: false, still: 0 };
  private walked = 0; private rest = 0; private lastStep = -1; private sync = 0;
  private pose: number | null = null;
  private lid = { open: 1 };
  private target: { x: number; spot: Hotspot | null } | null = null;
  private trail: { t: number; x: number; dir: number; f: number }[] = [];
  private look: number | null = null; private camX = 0;
  private flick = 0; private leaving = false;
  /** Set by the story while something else than the room itself is to be seen. */
  private shown: string | null = null; private as: string | null = null; private revealing = false;
  private armT = 0; private creak = 0; private gasp = 0;
  private off: (() => void)[] = [];

  constructor() { super('room'); }

  preload() {
    for (const k of [...PICTURES, 'end_observer']) this.load.image(k, `${IMG}${k}.png`);
    for (const k of SHEETS) this.load.spritesheet(k, `${IMG}${k}.png`, { frameWidth: 64, frameHeight: 104 });
    this.load.on('loaderror', () => window.dispatchEvent(new Event('ls-loaderror')));
  }

  create() {
    this.back = this.add.image(0, 0, 'medbay_normal').setOrigin(0);
    this.front = this.add.image(0, 0, 'medbay_dark').setOrigin(0).setAlpha(0);
    this.feed = this.add.renderTexture(CCTV.x, CCTV.y, CCTV.w, CCTV.h).setVisible(false);
    this.live = this.add.graphics();
    this.arm = this.add.image(0, 55, 'arm').setOrigin(0.5, 0).setVisible(false);
    const sprite = () => this.add.sprite(0, FLOOR, 'player_normal', 12).setOrigin(0.5, 97 / 104);
    this.shade = sprite().setTintFill(0x05060b).setVisible(false);
    this.contact = this.add.graphics();
    this.player = sprite();
    this.marks = this.add.graphics();
    this.wash = this.add.rectangle(0, 0, W, H, 0xe8f0f0).setOrigin(0).setScrollFactor(0).setDepth(9).setAlpha(0);
    this.lids = this.add.graphics().setScrollFactor(0).setDepth(10);
    this.feedRoom = this.make.image({ key: 'corridor', add: false }).setOrigin(0).setScale(0.5);
    this.feedGhost = this.make.sprite({ key: 'player_normal', add: false }).setOrigin(0.5, 97 / 104).setScale(0.5);

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (isBusy() || this.leaving) return;
      const x = p.worldX;
      const spot = this.spots().filter((h) => Math.abs(h.x - x) <= h.w / 2 + 6).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] ?? null;
      this.target = { x: spot ? spot.x : x, spot };
    });
    this.off = [bus.on('fx', (id) => this.effect(id)), bus.on('goto', () => this.leave())];
    let session = useStore.getState().session;
    this.off.push(useStore.subscribe((s) => { if (s.session !== session) { session = s.session; this.enter(); } }));
    this.events.once('destroy', () => this.off.forEach((f) => f()));
    this.enter();
    window.dispatchEvent(new Event('ls-ready'));
  }

  private get state() { return useStore.getState().game; }
  private get calm() { return useStore.getState().settings.calm; }
  private spots() { return ROOMS[this.room].hotspots.filter((h) => canBegin(this.state, h)); }

  /** Puts the room of the current game on screen. */
  private enter() {
    const g = this.state;
    this.tweens.killAll(); this.time.removeAllEvents();
    this.room = g.room; this.leaving = false; this.pose = null; this.target = null; this.look = null; this.trail = []; this.flick = 0; this.lid.open = 1;
    this.shown = this.as = null; this.revealing = false; this.creak = this.gasp = 0; this.armT = ARM.start; this.wash.setAlpha(0); this.far?.destroy(); this.far = null;
    this.ghost = { x: g.x, dir: 1, dist: 0, moving: false, apart: false, still: 0 };
    this.player.setPosition(g.x, FLOOR).setFlipX(g.dir < 0);
    this.dress();
    this.cameras.main.setBounds(0, 0, ROOMS[this.room].width, H);
    this.camX = Phaser.Math.Clamp(g.x - W / 2, 0, ROOMS[this.room].width - W);
    this.cameras.main.setScroll(Math.round(this.camX), 0);
    release();
  }

  private picture() { return this.shown ?? ROOMS[this.room].pic(this.state); }

  /** Picks pictures that fit what has happened so far. */
  private dress() {
    const g = this.state; const room = ROOMS[this.room]; const key = this.picture();
    this.back.setTexture(key);
    this.front.setTexture(this.room !== 'medbay' || this.shown ? key : isDark(g) ? 'medbay_normal' : 'medbay_dark').setAlpha(0);
    const sheet = this.as ?? (this.shown?.endsWith('_dark') ? 'player_dark' : room.who?.(g) ?? 'player_normal');
    this.player.setTexture(sheet); this.shade.setTexture(sheet).setTintFill(0x05060b);
    const tint = this.as ? WARM : room.tint?.(g) ?? null;
    if (tint === null) this.player.clearTint(); else this.player.setTint(tint);
    // in this one memory the empty seat at the table is the player's own
    this.player.setVisible(this.shown !== 'denial');
    this.arm.setVisible(this.room === 'tunnel');
    this.feed.setVisible(this.room === 'corridor');
  }

  /** Another picture of the same room, melting in over the old one. */
  private swap(key: string | null) {
    const old = this.back.texture.key;
    this.shown = key; this.dress();
    if (this.back.texture.key === old) return;
    this.revealing = true;
    this.front.setTexture(old).setAlpha(1);
    this.tweens.add({ targets: this.front, alpha: 0, duration: this.calm ? 1600 : 700, ease: 'Sine.inOut', onComplete: () => { this.revealing = false; this.dress(); } });
  }

  private leave() {
    if (this.leaving) return;
    this.leaving = true; release();
    this.cameras.main.fadeOut(420, 5, 6, 11);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      arrive(); this.enter();
      this.cameras.main.fadeIn(520, 5, 6, 11);
    });
  }

  private hold(frames: [number, number][], after?: () => void) {
    let t = 0;
    for (const [frame, ms] of frames) { this.time.delayedCall(t, () => { this.pose = frame; }); t += ms; }
    this.time.delayedCall(t, () => { this.pose = null; after?.(); });
  }

  private effect(id: string) {
    switch (id) {
      case 'black': this.lid.open = 0; this.pose = FRAME.sit; break;
      case 'eyes':
        this.pose = FRAME.sit;
        this.tweens.chain({ targets: this.lid, tweens: [{ open: 0.22, duration: 700, ease: 'Sine.out' }, { open: 0.03, duration: 320 }, { open: 0.5, duration: 620 }, { open: 0.3, duration: 200 }, { open: 1, duration: 900, ease: 'Sine.inOut' }] });
        break;
      case 'stand': this.hold([[20, 260], [21, 260], [22, 300], [23, 320]]); break;
      case 'flicker': this.dress(); if (this.calm) { this.front.setAlpha(1); this.tweens.add({ targets: this.front, alpha: 0, duration: 900 }); } else this.flick = 0.8; break;
      case 'look:player': this.look = null; break;
      case 'pic': this.look = null; this.swap(null); break;
      case 'as': this.as = null; this.dress(); break;
      case 'white':
        this.tweens.chain({ targets: this.wash, tweens: [{ alpha: this.calm ? 0.35 : 0.92, duration: this.calm ? 900 : 480 }, { alpha: 0, duration: 1500, delay: 260 }] });
        break;
      case 'wave': this.hold([[FRAME.wave, 1700]]); break;
      case 'turn': this.pose = FRAME.facing; break;
      case 'away': this.away(); break;
      case 'knock': this.hold([[17, 220], [18, 280], [17, 220], [18, 380]]); break;
      case 'startle': this.hold([[FRAME.startle, 900]]); break;
      case 'reveal': {
        this.revealing = true;
        this.front.setTexture('quarters_lit').setAlpha(0); this.back.setTexture('quarters_dark');
        const steps = this.calm ? [{ alpha: 1, duration: 3200 }]
          : [{ alpha: 0.35, duration: 60 }, { alpha: 0, duration: 420, delay: 80 }, { alpha: 0.6, duration: 60, delay: 380 }, { alpha: 0.12, duration: 300, delay: 60 }, { alpha: 1, duration: 1100, delay: 560 }];
        this.tweens.chain({ targets: this.front, tweens: steps, onComplete: () => { this.revealing = false; this.dress(); } });
        this.look = 800;
        break;
      }
      default:
        if (id.startsWith('look:')) this.look = LOOK[id.slice(5)] ?? null;
        else if (id.startsWith('pic:')) { this.swap(id.slice(4)); if (id === 'pic:denial') this.look = 330; }
        else if (id.startsWith('as:')) {
          this.as = `crew_${id.slice(3)}`; this.dress(); this.player.setFlipX(true);
          this.hold([[18, 260], [17, 200], [18, 240], [17, 200], [18, 700], [17, 260], [18, 240], [17, 200], [18, 900]]);
        }
    }
  }

  /** The camera pulls back through the side of the ship until all of it is a small thing in the dark. */
  private away() {
    const x = CROSS.x + this.player.x, y = CROSS.y + FLOOR;
    this.textures.get('cross').setFilter(Phaser.Textures.FilterMode.LINEAR);
    const ship = this.add.image(0, 0, 'cross').setOrigin(0);
    const self = this.add.sprite(x, y, 'player_normal', FRAME.facing).setOrigin(0.5, 97 / 104);
    const last = this.add.image(0, 0, 'end_observer').setOrigin(0).setScrollFactor(0).setDepth(9).setAlpha(0);
    const far = this.add.container(0, 0, [ship, self]).setScrollFactor(0).setDepth(8);
    this.far?.destroy(); this.far = far; far.once('destroy', () => last.destroy());
    const from = { k: 1, x: -(CROSS.x + this.camX), y: -CROSS.y }; const k1 = W / CROSS.w; const to = { x: 0, y: (H - CROSS.h * k1) / 2 };
    const p = { t: 0 };
    const show = () => { const k = k1 ** p.t; const m = (1 - k) / (1 - k1); far.setScale(k).setPosition(from.x + (to.x - from.x) * m, from.y + (to.y - from.y) * m); last.setAlpha(Math.max(0, (p.t - 0.86) / 0.14)); };
    show(); this.tweens.add({ targets: p, t: 1, duration: 4600, ease: 'Sine.inOut', onUpdate: show });
  }

  update(time: number, delta: number) {
    const dt = Math.min(0.05, delta / 1000); const t = time / 1000;
    this.tweens.timeScale = this.time.timeScale = pace.k;
    const g = this.state; const room = ROOMS[this.room]; const busy = isBusy() || this.leaving;
    let mv = 0;
    if (!busy && this.pose === null) {
      mv = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (mv) this.target = null;
      else if (this.target) {
        const d = this.target.x - this.player.x;
        if (Math.abs(d) > 3) mv = Math.sign(d); else { const s = this.target.spot; this.target = null; if (s) this.use(s); }
      }
    } else if (busy) this.target = null;

    const from = this.player.x;
    if (mv) {
      const step = SPEED * pace.k * dt; // never past the thing that was tapped, however slow the picture is
      const x = Phaser.Math.Clamp(from + mv * (this.target ? Math.min(step, Math.abs(this.target.x - from)) : step), room.min, room.max);
      if (x === from) this.target = null;
      this.walked += Math.abs(x - from) / Math.sqrt(pace.k); this.player.x = x; this.player.setFlipX(mv < 0); this.rest = 0;
      const beat = Math.floor((this.walked / STEP) * 2 + 0.5);
      if (beat !== this.lastStep && x !== from) { this.lastStep = beat; play(`step${1 + ((beat * 3) % 4)}`, 0.8 + 0.2 * (beat % 2)); }
    } else this.rest += dt;
    const frame = this.pose ?? (mv ? Math.floor((this.walked / STEP) * 12) % 12 : 12 + (Math.floor(this.rest * 1.6) % 4));
    this.player.setFrame(frame);
    const x = this.player.x; const dir = this.player.flipX ? -1 : 1; pace.x = x;

    if (!this.revealing && this.back.texture.key !== this.picture()) this.dress();

    // events that lie on the way, and those that begin by themselves
    if (!busy) for (const z of room.zones) if ((mv || z.auto) && x >= z.x0 && x <= z.x1 && canBegin(g, z)) { this.begin(z); break; }
    const near = busy ? null : this.spots().filter((h) => Math.abs(h.x - x) <= h.w / 2 + 8).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] ?? null;
    if ((near?.id ?? null) !== useStore.getState().near) useStore.setState({ near: near?.id ?? null });
    if (input.use) { input.use = false; if (near) this.use(near); }

    this.sync += dt;
    if (this.sync > 0.5 && !this.leaving && useStore.getState().screen === 'play' && useStore.getState().panel === null) { tick(this.sync, x, dir); this.sync = 0; } else if (this.sync > 0.5) this.sync = 0;

    // camera
    const want = Phaser.Math.Clamp((this.look ?? x + dir * 18) - W / 2, 0, room.width - W);
    this.camX += (want - this.camX) * Math.min(1, dt * (this.look === null ? 4 : 2.2) * Math.max(1, pace.k / 2));
    pace.cam = Math.round(this.camX); this.cameras.main.setScroll(pace.cam, 0);

    this.glows(t, dt);
    if (this.room === 'corridor') this.security(dt, mv, frame, dir, busy);
    if (this.room === 'tunnel') this.reach(dt, x, busy);
    this.follow(t, x, dir, frame, g.stability);
    this.drawMarks(t, x, busy);

    this.contact.clear().setVisible(this.player.visible).fillStyle(0x05060b, 0.4).fillRect(Math.round(x) - 14, FLOOR - 1, 28, 2).fillRect(Math.round(x) - 10, FLOOR + 1, 20, 1);
    this.lids.clear();
    this.breathe(dt, busy); this.slip(t, g.reality);
    if (this.lid.open < 1) { const h = Math.ceil((1 - this.lid.open) * (H / 2 + 1)); this.lids.fillStyle(0x05060b, 1).fillRect(0, 0, W, h).fillRect(0, H - h, W, h); }
  }

  private begin(tr: Trigger) { release(); place(this.player.x, this.player.flipX ? -1 : 1); fire(tr); }

  private use(h: Hotspot) {
    if (this.pose === null) this.pose = FRAME.use;
    this.time.delayedCall(420, () => { if (this.pose === FRAME.use) this.pose = null; });
    this.begin(h);
  }

  private glows(t: number, dt: number) {
    if (this.flick > 0) { this.flick -= dt; this.front.setAlpha(this.flick > 0 && Math.sin(this.flick * 70) > 0.1 ? 1 : 0); }
    else if (this.room === 'medbay' && !isDark(this.state) && !this.calm) this.front.setAlpha(Math.sin(t * 0.9) * Math.sin(t * 2.3) > 0.94 && Math.sin(t * 60) > 0 ? 0.8 : 0);
    const l = this.live.clear(); const g = this.state;
    if (this.room === 'medbay' && !this.shown) {
      // the scanner screen is dark once its power is gone
      if (g.flags.power !== undefined && g.flags.power !== 'scan') l.fillStyle(0x090c15, 1).fillRect(252, 98, 39, 24);
    }
    if (this.shown !== 'denial') for (const p of ROOMS[this.room].lamps?.(g) ?? []) {
      const h = p.w < 20 ? 3 : p.w < 30 ? 4 : 5;
      l.fillStyle(LAMP[p.color], 1).fillRect(p.x, p.y, p.w, h).fillStyle(LAMP[p.color], 0.12).fillRect(p.x - 6, p.y - 3, p.w + 12, h + 6).fillRect(p.x - 13, p.y - 5, p.w + 26, h + 11);
    }
    const glow = this.shown === 'denial' ? undefined : GLOW[this.room];
    if (glow) for (const k of [1, 0.72, 0.46]) l.fillStyle(0x22909a, 0.07 + 0.04 * Math.sin(t * 1.7)).fillCircle(glow[0], glow[1], glow[2] * k);
    const w = ROOMS[this.room].width;
    for (let i = 0; i < 34; i++) l.fillStyle(0x7d9bb6, 0.2 * (0.5 + 0.5 * Math.sin(t * 0.7 + i * 2))).fillRect(Math.round((i * 97 + t * (2 + (i % 5))) % w), Math.round(66 + ((i * 53) % 130) + Math.sin(t * 0.4 + i) * 6), 1, 1);
  }

  /** H3. The person on the security screen is an earlier body on the same walk. */
  private security(dt: number, mv: number, frame: number, dir: 1 | -1, busy: boolean) {
    const gh = this.ghost; const x = this.player.x; const over = this.state.done.includes('h3');
    let f = frame;
    if (!over && !gh.apart) {
      gh.x = x; gh.dir = dir; gh.dist = this.walked;
      gh.still = !busy && !mv && Math.abs(x - CCTV.x) < 75 && dir > 0 ? gh.still + dt : 0;
      if (gh.still > 0.35) { gh.apart = true; gh.moving = true; }
      else if (x > CCTV.x + 78) { gh.apart = true; gh.moving = false; }
    }
    if (gh.apart || over) {
      if (gh.moving) { gh.x += SPEED * pace.k * dt; gh.dist += SPEED * dt; }
      f = gh.moving ? Math.floor((gh.dist / STEP) * 12) % 12 : 12;
      if (!over && !busy && Math.abs(gh.x - x) > (gh.moving ? 46 : 22)) this.begin(H3);
    }
    const left = CCTV.x - CCTV.w, top = 104;
    this.feed.clear();
    this.feed.draw(this.feedRoom, -left / 2, -top / 2);
    if (!over || gh.apart) { this.feedGhost.setFrame(f).setFlipX(gh.dir < 0); this.feed.draw(this.feedGhost, (gh.x - left) / 2, (FLOOR - top) / 2); }
    this.feed.fill(0x12444f, 0.38);
    for (let y = 0; y < CCTV.h; y += 2) this.feed.fill(0x05060b, 0.28, 0, y, CCTV.w, 1);
    if (Math.floor(this.time.now / 700) % 2) this.feed.fill(0xee5a50, 1, 4, 4, 2, 2);
  }

  /** The maintenance arm runs up and down its rail. In an alcove it cannot reach the player. */
  private reach(dt: number, x: number, busy: boolean) {
    const safe = hidden(x);
    this.player.setTint(safe ? 0x6f8aa6 : 0xffffff);
    if (armStill(this.state)) { this.arm.setPosition(ARM.to - 60, 55); return; }
    if (!busy) this.armT += dt * pace.k;
    const a = armAt(this.armT); pace.arm = a; const d = a.x - x;
    this.arm.setPosition(Math.round(a.x), 55 + (Math.sin(this.armT * 9) > 0.6 ? 1 : 0)).setFlipX(a.dir < 0);
    if (busy) return;
    this.creak -= dt;
    if (this.creak <= 0 && Math.abs(d) < 330) { this.creak = 3.4; play('rail', 0.35 + 0.65 * (1 - Math.abs(d) / 330), Phaser.Math.Clamp(d / 240, -0.9, 0.9)); }
    if (Math.abs(d) < ARM.reach && !safe) this.begin(CARRIED);
  }

  /** The dark comes in from the edges as the air goes. */
  private breathe(dt: number, busy: boolean) {
    const air = useStore.getState().air; const full = ROOMS[this.room].air;
    if (air === null || !full || this.lid.open < 1) return;
    const k = Phaser.Math.Clamp(1 - air / (full * 0.66), 0, 1);
    if (k <= 0) return;
    for (let i = 0; i < 9; i++) { const w = (i + 1) * 13 * k; const v = w * 0.62; this.lids.fillStyle(0x05060b, 0.2 + 0.14 * k).fillRect(0, 0, w, H).fillRect(W - w, 0, w, H).fillRect(0, 0, W, v).fillRect(0, H - v, W, v); }
    this.gasp -= dt;
    if (this.gasp <= 0 && !busy) { this.gasp = 5.4 - 2.9 * k; play('inhale', 0.35 + 0.5 * k); }
  }

  /** MIRROR: when the ship can no longer be trusted, a thin violet seam sometimes crosses the picture. */
  private slip(t: number, reality: number) {
    if (reality >= 90 || this.calm || this.lid.open < 1) return;
    const every = 6 + reality / 8; const p = (t % every) / 1.3;
    if (p > 1) return;
    const y = Math.round(60 + p * 150); const a = 0.1 + (100 - reality) / 260;
    this.lids.fillStyle(0x8258ad, a * Math.sin(Math.PI * p)).fillRect(0, y, W, 1).fillStyle(0x57367f, 0.5 * a * Math.sin(Math.PI * p)).fillRect(0, y - 3, W, 7);
  }

  /** Below 60 the shadow no longer keeps up. */
  private follow(t: number, x: number, dir: number, f: number, stability: number) {
    this.trail.push({ t, x, dir, f });
    while (this.trail.length && this.trail[0].t < t - 1.2) this.trail.shift();
    const o = this.trail[0]; const on = stability < 60 && !!o && this.player.visible && !this.room.startsWith('mem');
    this.shade.setVisible(on);
    if (on) this.shade.setPosition(o.x - o.dir * 9, FLOOR).setFlipX(o.dir < 0).setFrame(o.f).setAlpha(Math.min(0.7, 0.3 + (60 - stability) / 50));
  }

  /** Small brackets over things that can be used, clearer as you come close. */
  private drawMarks(t: number, x: number, busy: boolean) {
    const m = this.marks.clear();
    if (busy) return;
    const near = useStore.getState().near;
    for (const h of this.spots()) {
      const d = Math.abs(h.x - x); if (d > 130) continue;
      const on = h.id === near; const y = (h.mark ?? 74) + Math.round(Math.sin(t * 2.2) * (on ? 1 : 0));
      m.fillStyle(on ? 0x8df0ea : 0x7d9bb6, on ? 1 : 0.55 * (1 - d / 130));
      const cx = Math.round(h.x);
      m.fillRect(cx - 3, y, 7, 1).fillRect(cx - 2, y + 1, 5, 1).fillRect(cx - 1, y + 2, 3, 1).fillRect(cx, y + 3, 1, 1);
    }
  }
}
