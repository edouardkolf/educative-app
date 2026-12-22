// Calques d'un dessin à un niveau de détail (docs/specs/COLORIAGE.md §3.7). Logique pure, sans DOM.
// Une case est « propre » quand elle porte son code ; sous son niveau, elle est rattachée à sa case mère.
import type { Color } from '../../engine/types';
import type { Detail, Drawing, Layer, ZoneLayer } from './model';

/** Tout le dessin, dans l'ordre de peinture (fond d'abord). */
export function allLayers(drawing: Drawing): Layer[] {
  return [...drawing.background, ...drawing.subjects.flatMap((s) => s.layers), ...(drawing.foreground ?? [])];
}

/** Le calque est-il dessiné à ce niveau ? Une case rattachée l'est toujours. */
export function isShown(layer: Layer, detail: Detail): boolean {
  return layer.detail <= detail || (layer.kind === 'zone' && layer.with !== undefined);
}

function zonesOf(drawing: Drawing): ZoneLayer[] {
  return allLayers(drawing).filter((l): l is ZoneLayer => l.kind === 'zone');
}

/** Les cases qui portent un code à ce niveau : celles que l'enfant peint, et que l'on enregistre. */
export function ownZones(drawing: Drawing, detail: Detail): ZoneLayer[] {
  return zonesOf(drawing).filter((z) => z.detail <= detail);
}

/** Pour chaque case dessinée, celle qui la peint : elle-même, ou sa première case mère qui porte un code. */
export function ownersAt(drawing: Drawing, detail: Detail): Map<string, string> {
  const byId = new Map(zonesOf(drawing).map((z) => [z.id, z]));
  const owners = new Map<string, string>();
  for (const zone of byId.values()) {
    if (!isShown(zone, detail)) continue;
    let current: ZoneLayer = zone;
    const seen = new Set<string>();
    while (current.detail > detail && current.with !== undefined && !seen.has(current.id)) {
      seen.add(current.id);
      current = byId.get(current.with) ?? current;
    }
    owners.set(zone.id, current.id);
  }
  return owners;
}

/** Ids des voisines dont la case doit se distinguer, dans les deux sens de `differentFrom`. */
export function neighbours(zones: readonly ZoneLayer[], zone: ZoneLayer): string[] {
  const reverse = zones.filter((z) => z.differentFrom?.includes(zone.id)).map((z) => z.id);
  return [...(zone.differentFrom ?? []), ...reverse];
}

/**
 * Couleur de chaque case dessinée : la cible enregistrée ; pour une case rattachée, celle de sa mère ; pour une
 * case sans cible (dessin fini avant une refonte), une couleur déduite, toujours la même (celle de sa jumelle, ou la première de sa palette que ses voisines n'ont pas).
 */
export function colorsAt(
  drawing: Drawing,
  detail: Detail,
  targets: readonly { id: string; target: Color }[],
): Map<string, Color> {
  const zones = zonesOf(drawing).filter((z) => isShown(z, detail));
  const known = new Map(targets.map((t) => [t.id, t.target]));
  const colors = new Map<string, Color>();
  for (const zone of zones) {
    const target = known.get(zone.id);
    if (target) colors.set(zone.id, target);
  }
  const owners = ownersAt(drawing, detail);
  for (const zone of zones) {
    if (colors.has(zone.id) || owners.get(zone.id) !== zone.id) continue;
    const twin = zone.pair ? zones.find((z) => z.pair === zone.pair && colors.has(z.id)) : undefined;
    const taken = new Set(neighbours(zones, zone).map((id) => colors.get(id)));
    const color =
      (twin && colors.get(twin.id)) ??
      zone.palette.find((c) => !taken.has(c)) ??
      (zone.palette[0] as Color);
    colors.set(zone.id, color);
  }
  // Une case rattachée est un morceau de sa case mère : jamais une couleur que l'enfant n'a pas posée.
  for (const zone of zones) {
    const color = colors.get(owners.get(zone.id) ?? zone.id);
    if (color) colors.set(zone.id, color);
  }
  return colors;
}

/**
 * Cases à montrer peintes. Une case propre sans cible vient d'un dessin fini avant une refonte du catalogue :
 * elle paraît peinte dès que toutes les cibles le sont, pour qu'un dessin du frigo n'ait jamais de trou blanc.
 */
export function paintedAt(
  drawing: Drawing,
  detail: Detail,
  targets: readonly { id: string }[],
  painted: ReadonlySet<string>,
): Set<string> {
  const targetIds = new Set(targets.map((t) => t.id));
  const finished = targetIds.size > 0 && [...targetIds].every((id) => painted.has(id));
  const shown = new Set<string>();
  for (const [id, owner] of ownersAt(drawing, detail)) {
    if (targetIds.has(owner) ? painted.has(owner) : finished) shown.add(id);
  }
  return shown;
}
