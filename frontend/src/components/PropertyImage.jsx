import { Building2 } from "lucide-react";
import { imageUrl } from "../lib/format.js";

// First photo of a property, or a plain placeholder
export default function PropertyImage({ property, width = 640, className = "" }) {
  const image = property?.images?.[0];
  return image ? (
    <img src={imageUrl(image.url, width)} alt={property.title} loading="lazy" className={`bg-sand object-cover ${className}`} />
  ) : (
    <span className={`flex items-center justify-center bg-sand text-clay ${className}`}>
      <Building2 size={32} strokeWidth={1.2} aria-label="No photo" />
    </span>
  );
}
