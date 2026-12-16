'use client';

import { useState, useRef } from 'react';
import ReactCrop, { Crop, PixelCrop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { Upload, Crop as CropIcon, Check, X, Image as ImageIcon } from 'lucide-react';

interface CoverImageUploaderProps {
  currentImageUrl?: string | null;
  onImageUploaded: (url: string) => void;
}

function centerAspectCrop(mediaWidth: number, mediaHeight: number, aspect: number) {
  return centerCrop(
    makeAspectCrop(
      {
        unit: '%',
        width: 90,
      },
      aspect,
      mediaWidth,
      mediaHeight
    ),
    mediaWidth,
    mediaHeight
  );
}

export default function CoverImageUploader({
  currentImageUrl,
  onImageUploaded,
}: CoverImageUploaderProps) {
  const [imgSrc, setImgSrc] = useState('');
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const imgRef = useRef<HTMLImageElement>(null);

  function onSelectFile(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) {
      setError('');
      const file = e.target.files[0];
      setOriginalFile(file);

      const reader = new FileReader();
      reader.addEventListener('load', () => {
        setImgSrc(reader.result?.toString() || '');
        setModalOpen(true);
      });
      reader.readAsDataURL(file);
    }
  }

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget;
    // Strict 16:9 aspect crop
    setCrop(centerAspectCrop(width, height, 16 / 9));
  }

  async function handleConfirmCropAndUpload() {
    if (!originalFile) return;

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', originalFile);

      if (completedCrop && imgRef.current) {
        const scaleX = imgRef.current.naturalWidth / imgRef.current.width;
        const scaleY = imgRef.current.naturalHeight / imgRef.current.height;
        formData.append('cropX', Math.round(completedCrop.x * scaleX).toString());
        formData.append('cropY', Math.round(completedCrop.y * scaleY).toString());
        formData.append('cropWidth', Math.round(completedCrop.width * scaleX).toString());
        formData.append('cropHeight', Math.round(completedCrop.height * scaleY).toString());
        formData.append('naturalWidth', imgRef.current.naturalWidth.toString());
        formData.append('naturalHeight', imgRef.current.naturalHeight.toString());
      }

      const res = await fetch('/api/admin/media/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload image');
      }

      onImageUploaded(data.url);
      setModalOpen(false);
      setImgSrc('');
      setOriginalFile(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3">
      {/* Current Preview */}
      {currentImageUrl ? (
        <div className="relative aspect-16/9 w-full rounded-xs overflow-hidden border border-neutral-300 bg-neutral-100 group">
          <img
            src={currentImageUrl}
            alt="Cover Preview"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
            <label className="cursor-pointer bg-white hover:bg-neutral-100 text-neutral-900 font-bold px-3 py-1.5 rounded-xs text-xs shadow-md flex items-center gap-1.5">
              <Upload size={14} className="text-[#800974]" />
              <span>Change Image</span>
              <input type="file" accept="image/*" onChange={onSelectFile} className="hidden" />
            </label>
          </div>
        </div>
      ) : (
        <label className="border-2 border-dashed border-neutral-300 hover:border-[#800974] bg-neutral-50 hover:bg-neutral-100/50 p-6 rounded-xs flex flex-col items-center justify-center cursor-pointer transition text-center">
          <ImageIcon size={32} className="text-neutral-400 mb-2" />
          <span className="text-xs font-bold text-neutral-800">Upload Featured Cover</span>
          <input type="file" accept="image/*" onChange={onSelectFile} className="hidden" />
        </label>
      )}

      {/* 16:9 Cropping Modal Dialog */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-xs max-w-3xl w-full max-h-[90vh] overflow-y-auto p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <div className="flex items-center gap-2">
                <CropIcon size={18} className="text-[#800974]" />
                <h3 className="font-editorial-serif text-lg font-bold text-neutral-900">
                  Crop & Position Image
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-neutral-400 hover:text-black"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="p-3 bg-purple-50 text-purple-950 text-xs font-bold border-l-4 border-[#800974]">
                {error}
              </div>
            )}

            <div className="flex justify-center bg-neutral-900 p-2 rounded-xs overflow-hidden max-h-[60vh]">
              {Boolean(imgSrc) && (
                <ReactCrop
                  crop={crop}
                  onChange={(_, percentCrop) => setCrop(percentCrop)}
                  onComplete={(c) => setCompletedCrop(c)}
                  aspect={16 / 9}
                  className="max-h-full"
                >
                  <img
                    ref={imgRef}
                    alt="Crop preview"
                    src={imgSrc}
                    onLoad={onImageLoad}
                    className="max-h-[55vh] object-contain"
                  />
                </ReactCrop>
              )}
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-neutral-200">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-neutral-300 rounded-xs text-xs font-bold text-neutral-700 hover:bg-neutral-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={handleConfirmCropAndUpload}
                  className="bg-[#800974] hover:bg-[#590061] text-white font-bold px-5 py-2 rounded-xs text-xs flex items-center gap-1.5 transition disabled:opacity-50"
                >
                  <Check size={16} />
                  <span>{uploading ? 'Processing & Uploading...' : 'Apply Crop & Save'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

