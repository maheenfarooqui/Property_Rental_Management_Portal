import { useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { uploadImage } from "../api/upload.js";
import { getErrorMessage } from "../api/client.js";
import { useToast } from "../context/ToastContext.jsx";
import { imageUrl } from "../lib/format.js";
import { MAX_IMAGES } from "../lib/constants.js";

// images: [{ url, fileId }]. setImages is a state setter, because several uploads finish at different times.
export default function ImageUploader({ images, setImages, onBusyChange }) {
  const toast = useToast();
  const [progress, setProgress] = useState(null);

  const addFiles = async (event) => {
    const files = [...event.target.files];
    event.target.value = ""; // lets the same file be picked again after an error
    const accepted = files.slice(0, MAX_IMAGES - images.length);
    if (accepted.length < files.length) toast.error(`A listing can have at most ${MAX_IMAGES} photos`);

    onBusyChange(true);
    for (const [index, file] of accepted.entries()) {
      const label = `Uploading ${index + 1} of ${accepted.length}`;
      setProgress({ label, percent: 0 });
      try {
        const image = await uploadImage(file, (percent) => setProgress({ label, percent }));
        setImages((current) => [...current, image]);
      } catch (error) {
        toast.error(error.isAxiosError ? getErrorMessage(error) : error.message);
      }
    }
    setProgress(null);
    onBusyChange(false);
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {images.map((image, index) => (
          <div key={image.fileId} className="relative aspect-[4/3]">
            <img src={imageUrl(image.url, 400)} alt={`Photo ${index + 1}`} className="h-full w-full bg-sand object-cover" />
            {index === 0 && <span className="absolute bottom-0 left-0 bg-teal px-2 py-0.5 text-sm text-ivory">Cover</span>}
            <button
              type="button"
              aria-label={`Remove photo ${index + 1}`}
              onClick={() => setImages((current) => current.filter(({ fileId }) => fileId !== image.fileId))}
              className="absolute top-0 right-0 bg-pine/85 p-1.5 text-ivory hover:bg-rust"
            >
              <X size={16} />
            </button>
          </div>
        ))}
        {images.length < MAX_IMAGES && (
          <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-teal p-2 text-center text-teal hover:bg-sand has-focus-visible:outline-2">
            {progress ? (
              <span role="status" className="w-full px-3">
                {progress.label}
                <span className="mt-2 block h-1 bg-line">
                  <span className="block h-full bg-teal transition-all" style={{ width: `${progress.percent}%` }} />
                </span>
              </span>
            ) : (
              <>
                <ImagePlus size={24} strokeWidth={1.4} /> Add photos
              </>
            )}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              disabled={Boolean(progress)}
              onChange={addFiles}
              className="sr-only"
            />
          </label>
        )}
      </div>
      <p className="mt-2 text-sm text-muted">JPG, PNG or WEBP, up to 5 MB each and {MAX_IMAGES} in total.</p>
    </div>
  );
}
