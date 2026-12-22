// Fond d'un jeu libre (hors carte) : le monde que l'enfant a atteint, sous le même voile que les niveaux de la carte.
import { useProfile } from '../../app/context';
import { WorldBackdrop } from './WorldBackdrop';
import { worldIdAt } from './layout';

export function GameBackdrop({ veil = 'focus' }: { veil?: 'focus' | 'soft' }) {
  const { profile } = useProfile();
  return <WorldBackdrop world={worldIdAt(profile?.seenWorld ?? 0)} veil={veil} />;
}
