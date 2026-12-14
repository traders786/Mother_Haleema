import { Router } from 'express';
import { prisma } from '../config/prisma.js';

const router = Router();

// Aggregated settings helper
async function getSettingsMap() {
  const rows = await prisma.schoolSetting.findMany();
  const map: Record<string, string> = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return map;
}

// Homepage bundle
router.get('/home', async (_req, res) => {
  const [settings, classes, notices, events, achievements, albums] = await Promise.all([
    getSettingsMap(),
    prisma.schoolClass.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
    }),
    prisma.notice.findMany({
      where: { isPublished: true, isArchived: false, deletedAt: null },
      include: { category: true },
      orderBy: [{ isPinned: 'desc' }, { publishedDate: 'desc' }],
      take: 6,
    }),
    prisma.academicEvent.findMany({
      where: { isPublished: true, deletedAt: null, startDate: { gte: new Date() } },
      orderBy: { startDate: 'asc' },
      take: 5,
    }),
    prisma.achievement.findMany({
      where: { isPublished: true, deletedAt: null },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
      take: 10,
    }),
    prisma.galleryAlbum.findMany({
      where: { isPublished: true, deletedAt: null },
      include: { images: { orderBy: { displayOrder: 'asc' }, take: 4 } },
      orderBy: { eventDate: 'desc' },
      take: 6,
    }),
  ]);

  res.json({ settings, classes, notices, events, achievements, albums });
});

router.get('/settings', async (_req, res) => {
  const settings = await getSettingsMap();
  res.json({ settings });
});

router.get('/pages/:slug', async (req, res) => {
  const page = await prisma.websitePage.findFirst({
    where: { slug: req.params.slug, isPublished: true },
  });
  if (!page) {
    res.status(404).json({ error: 'Page not found' });
    return;
  }
  res.json({ page });
});

router.get('/admissions/info', async (_req, res) => {
  const [settings, classes, documents, prospectus] = await Promise.all([
    getSettingsMap(),
    prisma.schoolClass.findMany({ where: { isActive: true }, orderBy: { displayOrder: 'asc' } }),
    prisma.admissionDocument.findMany({ orderBy: { displayOrder: 'asc' } }),
    prisma.schoolDocument.findFirst({
      where: { docType: 'PROSPECTUS', isPublished: true, deletedAt: null },
      orderBy: { updatedAt: 'desc' },
    }),
  ]);
  res.json({ settings, classes, documents, prospectus });
});

router.get('/academic-years', async (_req, res) => {
  const years = await prisma.academicYear.findMany({
    orderBy: [{ isCurrent: 'desc' }, { name: 'desc' }],
  });
  res.json({ years });
});

router.get('/classes', async (_req, res) => {
  const classes = await prisma.schoolClass.findMany({
    where: { isActive: true },
    include: { sections: { orderBy: { name: 'asc' } } },
    orderBy: { displayOrder: 'asc' },
  });
  res.json({ classes });
});

router.get('/classes/:slug/syllabus', async (req, res) => {
  const academicYearId = req.query.academicYearId as string | undefined;
  const schoolClass = await prisma.schoolClass.findUnique({
    where: { slug: req.params.slug },
    include: {
      subjects: { where: { isActive: true }, orderBy: { displayOrder: 'asc' } },
      sections: { orderBy: { name: 'asc' } },
    },
  });

  if (!schoolClass) {
    res.status(404).json({ error: 'Class not found' });
    return;
  }

  let targetYear = academicYearId
    ? await prisma.academicYear.findUnique({ where: { id: academicYearId } })
    : await prisma.academicYear.findFirst({ where: { isCurrent: true } });

  if (!targetYear) {
    targetYear = await prisma.academicYear.findFirst({ orderBy: { name: 'desc' } });
  }

  const syllabi = targetYear
    ? await prisma.syllabus.findMany({
        where: {
          classId: schoolClass.id,
          academicYearId: targetYear.id,
          isPublished: true,
          deletedAt: null,
        },
        include: {
          subject: true,
          terms: {
            orderBy: { displayOrder: 'asc' },
            include: {
              chapters: {
                orderBy: { displayOrder: 'asc' },
                include: { topics: { orderBy: { displayOrder: 'asc' } } },
              },
            },
          },
        },
        orderBy: { subject: { displayOrder: 'asc' } },
      })
    : [];

  const assignments = targetYear
    ? await prisma.assignment.findMany({
        where: {
          classId: schoolClass.id,
          academicYearId: targetYear.id,
          isPublished: true,
          deletedAt: null,
        },
        include: { subject: true, section: true, attachments: true },
        orderBy: { uploadDate: 'desc' },
        take: 10,
      })
    : [];

  res.json({
    schoolClass,
    academicYear: targetYear,
    syllabi,
    assignments,
  });
});

router.get('/assignments', async (req, res) => {
  const { academicYearId, classId, sectionId, subjectId, assignmentType, archived, search } = req.query;
  const page = Math.max(1, parseInt((req.query.page as string) || '1', 10));
  const limit = Math.min(50, Math.max(1, parseInt((req.query.limit as string) || '20', 10)));

  const where: Record<string, unknown> = {
    isPublished: true,
    deletedAt: null,
  };
  if (academicYearId) where.academicYearId = academicYearId;
  if (classId) where.classId = classId;
  if (sectionId) where.sectionId = sectionId;
  if (subjectId) where.subjectId = subjectId;
  if (assignmentType) where.assignmentType = assignmentType;
  if (archived === 'true') where.isArchived = true;
  if (archived === 'false') where.isArchived = false;
  if (search && typeof search === 'string') {
    where.title = { contains: search, mode: 'insensitive' };
  }

  const [items, total] = await Promise.all([
    prisma.assignment.findMany({
      where,
      include: {
        academicYear: true,
        schoolClass: true,
        section: true,
        subject: true,
        attachments: true,
      },
      orderBy: [{ isArchived: 'asc' }, { uploadDate: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.assignment.count({ where }),
  ]);

  res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
});

router.get('/notices', async (req, res) => {
  const { categorySlug, archived, search } = req.query;
  const page = Math.max(1, parseInt((req.query.page as string) || '1', 10));
  const limit = Math.min(50, Math.max(1, parseInt((req.query.limit as string) || '12', 10)));

  const where: Record<string, unknown> = {
    isPublished: true,
    deletedAt: null,
    isArchived: archived === 'true',
  };

  if (categorySlug && typeof categorySlug === 'string') {
    where.category = { slug: categorySlug };
  }
  if (search && typeof search === 'string') {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { summary: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [items, total, categories] = await Promise.all([
    prisma.notice.findMany({
      where,
      include: { category: true },
      orderBy: [{ isPinned: 'desc' }, { publishedDate: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.notice.count({ where }),
    prisma.noticeCategory.findMany({ orderBy: { name: 'asc' } }),
  ]);

  res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit), categories });
});

router.get('/calendar', async (req, res) => {
  const { month, year, category } = req.query;
  const where: Record<string, unknown> = { isPublished: true, deletedAt: null };
  if (category && typeof category === 'string') where.category = category;

  if (month && year) {
    const m = parseInt(month as string, 10) - 1;
    const y = parseInt(year as string, 10);
    const start = new Date(y, m, 1);
    const end = new Date(y, m + 1, 0, 23, 59, 59);
    where.startDate = { gte: start, lte: end };
  }

  const events = await prisma.academicEvent.findMany({
    where,
    orderBy: { startDate: 'asc' },
  });
  res.json({ events });
});

router.get('/achievements', async (_req, res) => {
  const items = await prisma.achievement.findMany({
    where: { isPublished: true, deletedAt: null },
    orderBy: [{ displayOrder: 'asc' }, { academicYear: 'desc' }],
  });
  res.json({ items });
});

router.get('/gallery', async (req, res) => {
  const { category } = req.query;
  const where: Record<string, unknown> = { isPublished: true, deletedAt: null };
  if (category && typeof category === 'string' && category !== 'ALL') {
    where.category = category;
  }

  const albums = await prisma.galleryAlbum.findMany({
    where,
    include: { images: { orderBy: { displayOrder: 'asc' } } },
    orderBy: [{ eventDate: 'desc' }, { createdAt: 'desc' }],
  });
  res.json({ albums });
});

router.get('/mandatory-disclosure', async (_req, res) => {
  const items = await prisma.mandatoryDisclosure.findMany({
    where: { isPublished: true },
    orderBy: [{ section: 'asc' }, { displayOrder: 'asc' }],
  });
  res.json({ items });
});

router.get('/documents', async (req, res) => {
  const { docType } = req.query;
  const where: Record<string, unknown> = { isPublished: true, deletedAt: null };
  if (docType && typeof docType === 'string') where.docType = docType;
  const documents = await prisma.schoolDocument.findMany({
    where,
    orderBy: { updatedAt: 'desc' },
  });
  res.json({ documents });
});

export default router;
