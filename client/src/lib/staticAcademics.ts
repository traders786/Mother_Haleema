import { SchoolClass } from './api';

export const STATIC_ACADEMIC_YEARS = [
  { id: '2026-27', name: '2026-27', isCurrent: true, isArchived: false },
  { id: '2023-24', name: '2023-24', isCurrent: false, isArchived: true },
];

export const STATIC_CLASSES: SchoolClass[] = [
  { id: 'nursery', name: 'Nursery', slug: 'nursery', level: 'PRE_PRIMARY', displayOrder: 1, description: 'Joyful early childhood foundation focusing on motor skills, phonics, rhymes, and social habits.' },
  { id: 'lkg', name: 'LKG', slug: 'lkg', level: 'PRE_PRIMARY', displayOrder: 2, description: 'Interactive pre-primary learning building early literacy, numeracy, and curiosity.' },
  { id: 'ukg', name: 'UKG', slug: 'ukg', level: 'PRE_PRIMARY', displayOrder: 3, description: 'School-readiness program strengthening reading, writing, and foundational moral values.' },
  { id: 'class-1', name: 'Class I', slug: 'class-1', level: 'PRIMARY', displayOrder: 4, description: 'Structured primary education introducing languages, mathematics, and environmental awareness.' },
  { id: 'class-2', name: 'Class II', slug: 'class-2', level: 'PRIMARY', displayOrder: 5, description: 'Building fluency in reading, arithmetic reasoning, and creative expression.' },
  { id: 'class-3', name: 'Class III', slug: 'class-3', level: 'PRIMARY', displayOrder: 6, description: 'Encouraging independent reading, problem solving, and collaborative classroom projects.' },
  { id: 'class-4', name: 'Class IV', slug: 'class-4', level: 'PRIMARY', displayOrder: 7, description: 'Deepening conceptual understanding across languages, mathematics, and social awareness.' },
  { id: 'class-5', name: 'Class V', slug: 'class-5', level: 'PRIMARY', displayOrder: 8, description: 'Consolidating primary-stage competencies and preparing students for middle school.' },
  { id: 'class-6', name: 'Class VI', slug: 'class-6', level: 'MIDDLE', displayOrder: 9, description: 'Transition to middle school with dedicated Science, Social Studies, and analytical skills.' },
  { id: 'class-7', name: 'Class VII', slug: 'class-7', level: 'MIDDLE', displayOrder: 10, description: 'Expanding scientific inquiry, mathematical reasoning, and character development.' },
  { id: 'class-8', name: 'Class VIII', slug: 'class-8', level: 'MIDDLE', displayOrder: 11, description: 'Preparing students for secondary academics with strong conceptual clarity.' },
  { id: 'class-9', name: 'Class IX', slug: 'class-9', level: 'SECONDARY', displayOrder: 12, description: 'Secondary-level academic rigour, critical thinking, and values-based leadership.' },
  { id: 'class-10', name: 'Class X', slug: 'class-10', level: 'SECONDARY', displayOrder: 13, description: 'Culminating secondary year focused on academic excellence and holistic readiness.' },
];

export function getSubjectsForLevel(level: SchoolClass['level']) {
  const names =
    level === 'PRE_PRIMARY'
      ? ['English', 'Hindi', 'Mathematics', 'Islamic Studies & Moral Values', 'Art & Activity']
      : level === 'PRIMARY'
        ? ['English', 'Hindi', 'Mathematics', 'Environmental Studies (EVS)', 'Urdu', 'Computer Education', 'Islamic Studies']
        : ['English', 'Hindi', 'Mathematics', 'Science', 'Social Studies', 'Urdu', 'Computer Education', 'Islamic Studies'];
  return names.map((name, idx) => ({
    id: `sub-${idx + 1}`,
    name,
    description: 'Illustrative subject structure. Editable by Academic Administrator.',
  }));
}

export function getStaticSyllabusForSlug(slug: string) {
  const cls = STATIC_CLASSES.find((c) => c.slug === slug) || STATIC_CLASSES[0];
  const subjects = getSubjectsForLevel(cls.level);
  const pdfFileName = `syllabus-${cls.slug}-2026-27.pdf`;
  return {
    schoolClass: { ...cls, subjects },
    academicYear: STATIC_ACADEMIC_YEARS[0],
    syllabi: [
      {
        id: `static-syl-${cls.slug}`,
        title: `${cls.name} – Complete Syllabus Structure (2026–27)`,
        overview:
          'Initial editable syllabus structure & downloadable PDF template. Pending official chapter-wise verification by school faculty.',
        learningOutcomes: 'To be updated by the subject teacher / Academic Administrator.',
        pdfUrl: `/documents/${pdfFileName}`,
        pdfFileName,
        subject: { id: 'sub-1', name: `${cls.name} Syllabus Overview` },
        terms: [
          {
            id: 'term-1',
            name: 'Term 1',
            chapters: [
              {
                id: 'ch-1',
                unitName: 'Unit 1',
                title: 'Introductory Unit (Editable Template)',
                topics: [
                  {
                    id: 't-1',
                    title: 'Chapter-wise topics can be edited in Admin → Academics & Syllabus',
                  },
                ],
              },
            ],
          },
          {
            id: 'term-2',
            name: 'Term 2',
            chapters: [],
          },
        ],
      },
    ],
    assignments: [],
  };
}
