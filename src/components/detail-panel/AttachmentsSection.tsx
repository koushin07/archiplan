import { useRef, useState } from 'react';
import { Plus, X, Image } from 'lucide-react';
import type { Attachment } from '../../types';

interface Props {
  attachments: Attachment[];
  onChange: (attachments: Attachment[]) => void;
}

export default function AttachmentsSection({ attachments, onChange }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        const attachment: Attachment = {
          id: crypto.randomUUID(),
          name: file.name,
          type: 'image',
          data: reader.result as string,
          createdAt: new Date(),
        };
        onChange([...attachments, attachment]);
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (id: string) => {
    onChange(attachments.filter((a) => a.id !== id));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
          Attachments
        </label>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1 text-[11px] font-medium transition-colors duration-150"
          style={{ color: 'var(--accent-indigo)' }}
        >
          <Plus size={12} /> Add image
        </button>
        <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleFileChange} className="hidden" />
      </div>

      {attachments.length > 0 ? (
        <div className="grid grid-cols-3 gap-1.5">
          {attachments.map((att) => (
            <div key={att.id} className="relative group">
              <img
                src={att.data}
                alt={att.name}
                className="w-full h-16 object-cover cursor-pointer transition-opacity duration-150 hover:opacity-80"
                style={{ borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)' }}
                onClick={() => setLightboxImage(att.data)}
              />
              <button
                onClick={() => removeAttachment(att.id)}
                className="absolute -top-1 -right-1 p-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                style={{ background: 'var(--accent-rose)', color: 'white' }}
              >
                <X size={10} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div
          className="flex flex-col items-center justify-center py-5"
          style={{
            borderRadius: 'var(--radius-md)',
            border: '1.5px dashed var(--border-default)',
            color: 'var(--text-muted)',
          }}
        >
          <Image size={18} />
          <span className="text-[10px] mt-1.5">No attachments</span>
        </div>
      )}

      {/* Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in"
          style={{ background: 'rgba(0, 0, 0, 0.85)', backdropFilter: 'blur(8px)' }}
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-w-[90vw] max-h-[90vh]">
            <img
              src={lightboxImage}
              alt="Preview"
              className="max-w-full max-h-[85vh] object-contain"
              style={{ borderRadius: 'var(--radius-lg)' }}
            />
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-3 right-3 p-1.5 rounded-full"
              style={{ background: 'rgba(0,0,0,0.5)', color: 'white' }}
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
