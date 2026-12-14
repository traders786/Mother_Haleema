export function assetUrl(path: string): string {
  if (!path) return path;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const clean = path.startsWith('/') ? path.slice(1) : path;
  return `${import.meta.env.BASE_URL}${clean}`;
}

export async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const isFormData = options?.body instanceof FormData;
  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options?.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export interface SchoolClass {
  id: string;
  name: string;
  slug: string;
  level: 'PRE_PRIMARY' | 'PRIMARY' | 'MIDDLE' | 'SECONDARY';
  displayOrder: number;
  description?: string | null;
  sections?: Array<{ id: string; name: string }>;
}

export interface Notice {
  id: string;
  title: string;
  summary: string;
  content?: string | null;
  audience: string;
  publishedDate: string;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  isPinned: boolean;
  isArchived: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
    color?: string | null;
  };
}

export interface AcademicEvent {
  id: string;
  title: string;
  description?: string | null;
  category: string;
  startDate: string;
  endDate?: string | null;
  isVerified: boolean;
}

export interface Achievement {
  id: string;
  studentName: string;
  className: string;
  academicYear: string;
  title: string;
  description?: string | null;
  photoUrl?: string | null;
  isHistorical: boolean;
  isVerified: boolean;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  slug: string;
  category: string;
  description?: string | null;
  eventDate?: string | null;
  coverUrl?: string | null;
  mediaType: string;
  images: Array<{
    id: string;
    title?: string | null;
    caption?: string | null;
    imageUrl: string;
    videoUrl?: string | null;
  }>;
}
