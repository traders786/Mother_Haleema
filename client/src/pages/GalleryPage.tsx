import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Image as ImageIcon, X } from 'lucide-react';
import { apiFetch, GalleryAlbum } from '@/lib/api';

const GALLERY_CATEGORIES = [
  'ALL',
  'School Events',
  'Republic Day',
  'Independence Day',
  'Annual Functions',
  'Classroom Activities',
  'Sports',
  'Cultural Activities',
  'Islamic Events',
  'Celebrations',
];

export function GalleryPage() {
  const [category, setCategory] = useState('ALL');
  const [lightbox, setLightbox] = useState<{ url: string; caption?: string } | null>(null);

  const { data } = useQuery({
    queryKey: ['public-gallery', category],
    queryFn: () =>
      apiFetch<{ albums: GalleryAlbum[] }>(
        `/api/public/gallery?category=${encodeURIComponent(category)}`
      ),
  });

  const albums = data?.albums || [];

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#00243D] text-white py-16 lg:py-20">
        <div className="container-mhps space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#F9B101]">
            School Life
          </span>
          <h1 className="font-serif-display text-3xl sm:text-5xl font-bold">
            Photo &amp; Video Gallery
          </h1>
          <p className="text-white/80 max-w-2xl text-sm sm:text-base">
            Moments of learning, celebrations, cultural programs, and student activities at Mother
            Haleema (RA) Public School.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container-mhps space-y-10">
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {GALLERY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                  category === cat
                    ? 'bg-[#03489F] text-white'
                    : 'bg-[#E6F0F8] text-[#00243D] hover:bg-[#03489F]/15'
                }`}
              >
                {cat === 'ALL' ? 'All Categories' : cat}
              </button>
            ))}
          </div>

          {albums.length === 0 ? (
            <div className="card-editorial p-12 text-center space-y-3">
              <ImageIcon className="w-10 h-10 text-[#03489F]/40 mx-auto" />
              <h2 className="font-serif-display text-xl font-bold text-[#00243D]">
                No Albums Published in This Category Yet
              </h2>
              <p className="text-sm text-[#666666] max-w-lg mx-auto">
                Administrators can create albums and upload optimized photographs from the Admin
                Dashboard.
              </p>
            </div>
          ) : (
            <div className="space-y-12">
              {albums.map((album) => (
                <div key={album.id} className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#E6F0F8] pb-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#03489F]">
                        {album.category}
                      </span>
                      <h2 className="font-serif-display text-2xl font-bold text-[#00243D]">
                        {album.title}
                      </h2>
                      {album.description && (
                        <p className="text-sm text-[#666666] mt-1">{album.description}</p>
                      )}
                    </div>
                    {album.eventDate && (
                      <span className="text-xs text-[#666666]">
                        {new Date(album.eventDate).toLocaleDateString('en-IN')}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {album.images.map((img) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() =>
                          setLightbox({ url: img.imageUrl, caption: img.caption || album.title })
                        }
                        className="group relative rounded-[20px] overflow-hidden aspect-[4/3] shadow-sm bg-[#E6F0F8]"
                      >
                        <img
                          src={img.imageUrl}
                          alt={img.caption || album.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {img.caption && (
                          <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/75 to-transparent text-left text-white text-xs">
                            {img.caption}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="max-w-4xl w-full space-y-3" onClick={(e) => e.stopPropagation()}>
            <img
              src={lightbox.url}
              alt={lightbox.caption || 'Gallery'}
              className="w-full max-h-[80vh] object-contain rounded-xl"
            />
            {lightbox.caption && (
              <p className="text-center text-white text-sm">{lightbox.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
