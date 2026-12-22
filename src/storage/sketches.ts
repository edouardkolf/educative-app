// CONTRAT — dessins de l'enfant (store "sketches", DB v6). Voir docs/specs/DESSIN.md §4.
// Un enregistrement = une feuille, modifiable sans limite : ce n'est pas une partie (ni statut, ni statistique).
// Les gestes sont opaques pour le socle ; le jeu les relit et saute ce qu'il ne connaît pas.
import { getDB } from './db';
import { isFiniteNumber, isNonEmptyString, isPlainObject } from './validate';

export interface SketchRecord {
  id: string;
  profileId: string;
  createdAt: number;
  /** Dernier geste : range la galerie, et désigne la feuille à retrouver en revenant. */
  updatedAt: number;
  /** Hauteur de la feuille en unités, pour une largeur de 1000. */
  height: number;
  ops: unknown[];
}

const ofProfile = (profileId: string) => IDBKeyRange.bound([profileId], [profileId, []]);

export async function putSketch(record: SketchRecord): Promise<void> {
  await (await getDB()).put('sketches', record);
}

export async function removeSketch(id: string): Promise<void> {
  await (await getDB()).delete('sketches', id);
}

export async function getSketch(id: string): Promise<SketchRecord | undefined> {
  return (await getDB()).get('sketches', id);
}

/** Du plus récent au plus ancien. Seulement les clés : une galerie n'ouvre que la page affichée. */
export async function listSketchIds(profileId: string): Promise<string[]> {
  return (await (await getDB()).getAllKeysFromIndex('sketches', 'byDate', ofProfile(profileId))).reverse();
}

export function isSketchRecord(value: unknown): value is SketchRecord {
  return (
    isPlainObject(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.profileId) &&
    isFiniteNumber(value.createdAt) &&
    isFiniteNumber(value.updatedAt) &&
    isFiniteNumber(value.height) &&
    value.height > 0 &&
    Array.isArray(value.ops)
  );
}
