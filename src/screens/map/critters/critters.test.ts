// Les surprises de la carte : chaque animal posé par art/carte a deux gestes, des images et une zone à toucher.
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MAP_WIDTH } from '../layout';
import { ACTS } from './acts';
import { CRITTERS, FAMILIES, familyOf, hitOf, kidsOf, layersOf, shadowOf } from './cast';
import { hasImage, imageOf } from './images';
import { LIVES } from './lives';
import { PLACES } from './places';
import type { Frame, Motion, Stage } from './stage';

/** Fausse scène : note les images demandées et les mouvements, sans rien dessiner. */
function rehearse(kind: string, act: (s: Stage) => void) {
  const images: string[] = [];
  const motions: Motion[] = [];
  const known: Record<string, unknown> = {
    kind, d: 0, foot: 0, kids: 3,
    move: (m: Motion) => { motions.push(m); return stage; },
    form: (m: Motion) => { motions.push(m); return stage; },
    layer: (name: string, m: Motion) => { images.push(`${kind}-${name}`); motions.push(m); return stage; },
    kid: (_: number, m: Motion) => { motions.push(m); return stage; },
    pose: (name: string) => { images.push(`${kind}-${name}`); return stage; },
    prop: (image: string) => { images.push(image); return stage; },
    shape: () => stage, clipBelow: () => stage, roundShadow: () => stage,
  };
  const stage = known as unknown as Stage;
  act(stage);
  return { images, motions, d: stage.d };
}

const REST: Required<Omit<Frame, 'k' | 'hue'>> = { x: 0, y: 0, h: 0, r: 0, s: 1, sx: 1, sy: 1, o: 1 };
const kinds = [...new Set(CRITTERS.map((c) => c.k))];

describe('animaux et objets de la carte', () => {
  it('chaque famille a deux gestes', () => {
    expect(kinds.length).toBeGreaterThan(30);
    for (const kind of kinds) expect(FAMILIES, kind).toContain(familyOf(kind));
    for (const family of FAMILIES) expect(ACTS[family], family).toHaveLength(2);
  });

  it('chaque image existe', () => {
    const names = kinds.flatMap((k) => [...layersOf(k), ...(ACTS[familyOf(k)] ?? []).flatMap((act) => rehearse(k, act).images)]);
    const kids = CRITTERS.flatMap((c) => kidsOf(c).map((kid) => `${kid.image}-corps`));
    for (const c of CRITTERS) if (shadowOf(c.k)) expect(shadowOf(c.k, true), c.k).not.toBeNull();
    for (const name of new Set([...names, ...kids])) {
      expect(hasImage(name), name).toBe(true);
      expect(imageOf(name).src, name).not.toBe('');
      expect(existsSync(`src/screens/map/vivants/${name}.webp`), name).toBe(true);
    }
  });

  it('un geste dure de 1 à 4,5 secondes, commence et finit au repos', () => {
    for (const kind of kinds) {
      ACTS[familyOf(kind)]!.forEach((act, i) => {
        const { d, motions } = rehearse(kind, act);
        const label = `${kind} ${i + 1}`;
        expect(d, label).toBeGreaterThanOrEqual(1);
        expect(d, label).toBeLessThanOrEqual(4.5);
        for (const motion of motions) {
          for (const t of [0, d]) {
            const frame = motion(t);
            for (const [key, rest] of Object.entries(REST)) {
              const value = frame[key as keyof Frame] ?? rest;
              const off = key === 'r' ? Math.abs(value - 360 * Math.round(value / 360)) : Math.abs(value - rest);
              expect(off, `${label} : ${key} à ${t} s`).toBeLessThan(['s', 'sx', 'sy', 'o'].includes(key) ? 0.08 : 1.2);
            }
          }
        }
      });
    }
  });

  it('chaque zone à toucher fait au moins la taille d’un doigt et reste en partie sur la carte', () => {
    for (const c of CRITTERS) {
      const [x, , w, h] = hitOf(c);
      expect(Math.min(w, h) * c.s, c.k).toBeGreaterThan(24);
      const left = c.x + (c.f ? -(x + w) : x) * c.s;
      expect(Math.min(MAP_WIDTH, left + w * c.s) - Math.max(0, left), c.k).toBeGreaterThan(24);
    }
  });

  it('chaque famille a une vie permanente', () => {
    for (const kind of kinds) expect(LIVES[familyOf(kind)], kind).toBeTypeOf('function');
  });

  it('promenades et cachettes correspondent aux animaux du décor (art/carte/cachettes.py)', () => {
    expect(PLACES).toHaveLength(CRITTERS.length);
    PLACES.forEach(({ walks, ways }, i) => {
      const c = CRITTERS[i]!;
      const { w, ax } = imageOf(`${c.k}-corps`);
      for (const [dx] of walks) {
        expect(c.x + dx, `${i} ${c.k}`).toBeGreaterThan(0);
        expect(c.x + dx, `${i} ${c.k}`).toBeLessThan(MAP_WIDTH);
      }
      for (const way of ways) {
        const end = c.x + way.pts[way.pts.length - 1]![0];
        // Hors de l'écran pour de bon, ou caché par un morceau de décor qui existe.
        if (way.type === 'bord') expect(end < -Math.max(ax, w - ax) * c.s || end > MAP_WIDTH + Math.max(ax, w - ax) * c.s, `${i} ${c.k}`).toBe(true);
        else expect(way.front, `${i} ${c.k}`).toBeDefined();
        if (way.front) expect(existsSync(`src/screens/map/caches/${way.front.src.split('/').pop()?.split('?')[0]}`) || way.front.src.startsWith('data:'), `${i} ${c.k}`).toBe(true);
      }
    });
  });
});
