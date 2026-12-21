// Taille d'un élément, suivie en direct : les écrans du coloriage calculent la taille de leurs feuilles.
import { useLayoutEffect, useState } from 'preact/hooks';

export interface Box {
  width: number;
  height: number;
}

export function useBox() {
  // L'élément est un état, pas une simple référence : remonté (retour d'un dessin agrandi), il est de nouveau suivi.
  const [el, ref] = useState<HTMLDivElement | null>(null);
  const [box, setBox] = useState<Box | null>(null);
  useLayoutEffect(() => {
    if (!el) return undefined;
    const measure = () => {
      const next = { width: el.clientWidth, height: el.clientHeight };
      setBox((prev) => (prev && prev.width === next.width && prev.height === next.height ? prev : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [el]);
  return { ref, box };
}
