import { useEffect, useRef, useState } from "react";
import { ImagePlus, Sparkles, X } from "lucide-react";
import {
  MAX_PRODUCT_IMAGES,
  ALLOWED_IMAGE_TYPES,
} from "../../utils/productConstants";

function ImagePreview({ file, index, onRemove, disabled }) {
  const imageRef = useRef(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);

    if (imageRef.current) {
      imageRef.current.src = url;
    }

    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="relative min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#0d1321]">
      <img
        ref={imageRef}
        alt={`Product image ${index + 1}`}
        className="aspect-square w-full object-cover"
      />

      <button
        type="button"
        onClick={onRemove}
        disabled={disabled}
        aria-label={`Remove image ${index + 1}`}
        className="absolute right-3 top-3 rounded-full bg-slate-900/80 p-2 text-white transition-colors hover:bg-red-500 disabled:opacity-50"
      >
        <X size={16} />
      </button>

      <p className="px-4 py-3 text-xs font-medium uppercase tracking-[0.25em] text-slate-600 dark:text-slate-300">
        Image {index + 1}
      </p>
    </div>
  );
}

function ProductImageUpload({
  images = [],
  onChange,
  error,
  disabled = false,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState("");

  const isFull = images.length >= MAX_PRODUCT_IMAGES;

  const handleFiles = (files) => {
    if (disabled) return;

    const nextImages = [...images];
    const messages = new Set();

    Array.from(files).forEach((file) => {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        messages.add("Only PNG, JPG and WEBP images are allowed.");
        return;
      }

      const exists = nextImages.some(
        (image) =>
          image.name === file.name &&
          image.size === file.size &&
          image.lastModified === file.lastModified,
      );

      if (exists) return;

      if (nextImages.length >= MAX_PRODUCT_IMAGES) {
        messages.add(
          `You can upload a maximum of ${MAX_PRODUCT_IMAGES} images.`,
        );
        return;
      }

      nextImages.push(file);
    });

    setFileError([...messages].join(" "));
    onChange(nextImages);
  };

  const removeImage = (index) => {
    if (disabled) return;

    onChange(images.filter((_, imageIndex) => imageIndex !== index));
    setFileError("");
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    handleFiles(event.dataTransfer.files);
  };

  return (
    <section className="flex min-w-0 flex-col gap-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/10 sm:p-6 dark:border-slate-800 dark:bg-[#151b2b] dark:shadow-none">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-500">
          <ImagePlus size={24} />
        </div>

        <div className="min-w-0">
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
            Gallery
          </h2>

          <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-300">
            Upload multiple images and preview instantly.
          </p>
        </div>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          {images.map((file, index) => (
            <ImagePreview
              key={`${file.name}-${file.size}-${file.lastModified}`}
              file={file}
              index={index}
              disabled={disabled}
              onRemove={() => removeImage(index)}
            />
          ))}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(",")}
        multiple
        disabled={disabled || isFull}
        className="hidden"
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />

      <button
        type="button"
        disabled={disabled || isFull}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();

          if (!disabled && !isFull) {
            setIsDragging(true);
          }
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex w-full flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed px-4 py-10 text-center transition-colors ${
          isDragging
            ? "border-cyan-500 bg-cyan-500/15"
            : "border-cyan-500/40 bg-cyan-500/5 hover:border-cyan-500 hover:bg-cyan-500/10"
        } disabled:cursor-not-allowed disabled:opacity-50`}
      >
        <ImagePlus
          size={28}
          className="text-cyan-500"
        />

        <span className="text-lg font-bold text-slate-900 dark:text-white">
          {isFull ? "Maximum images reached" : "Upload images"}
        </span>

        <span className="text-sm leading-relaxed text-slate-500 dark:text-slate-300">
          PNG, JPG, WEBP • multiple files supported
        </span>
      </button>

      {(fileError || error) && (
        <p
          role="alert"
          className="text-sm font-medium text-red-600 dark:text-red-400"
        >
          {fileError || error?.message || error}
        </p>
      )}

      <div className="rounded-3xl border border-emerald-500/20 bg-emerald-500/5 p-4">
        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-200">
          <Sparkles size={18} />

          <h3 className="font-bold">
            Senior UX
          </h3>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-emerald-700 dark:text-emerald-200">
          Optimized product creation experience with responsive design
          and smooth interactions.
        </p>
      </div>
    </section>
  );
}

export default ProductImageUpload;