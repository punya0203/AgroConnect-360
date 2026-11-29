import { useEffect, useState } from "react";
import { cropFallback, cachedCropPhoto, fetchCropPhoto } from "../utils/cropImages";

/**
 * <CropImg crop={crop} className="..." style={...} />
 * Order: farmer-uploaded photo -> real photo found online by crop name
 *        -> bundled picture (/public/crops). Accepts any normal <img> props.
 */
export default function CropImg({ crop, alt, ...props }) {
  const own = crop?.image?.url || crop?.imageUrl || "";
  const fallback = cropFallback(crop);
  const [src, setSrc] = useState(own || cachedCropPhoto(crop) || fallback);

  useEffect(() => {
    let alive = true;
    if (own) { setSrc(own); return undefined; }
    const cached = cachedCropPhoto(crop);
    if (cached !== undefined) { setSrc(cached || fallback); return undefined; }
    setSrc(fallback);
    fetchCropPhoto(crop).then((u) => { if (alive && u) setSrc(u); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [own, crop?.name, crop?.cropName, crop?.category]);

  return (
    <img
      {...props}
      src={src}
      alt={alt ?? crop?.name ?? ""}
      onError={(e) => { if (!e.currentTarget.src.endsWith(fallback)) e.currentTarget.src = fallback; }}
    />
  );
}
