import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Mother Haleema (RA) Public School database...');

  // 1. Permissions
  const permissionDefs = [
    { code: 'dashboard:view', module: 'dashboard', description: 'View admin dashboard' },
    { code: 'pages:manage', module: 'pages', description: 'Manage website pages & About Us' },
    { code: 'settings:manage', module: 'settings', description: 'Manage school settings & leadership messages' },
    { code: 'admissions:manage', module: 'admissions', description: 'Manage admission enquiries & process' },
    { code: 'academics:manage', module: 'academics', description: 'Manage academic years, classes, subjects' },
    { code: 'syllabus:manage', module: 'syllabus', description: 'Manage & publish class-wise syllabus' },
    { code: 'assignments:manage', module: 'assignments', description: 'Manage assignments, worksheets & study materials' },
    { code: 'notices:manage', module: 'notices', description: 'Publish, edit, archive and delete notices' },
    { code: 'calendar:manage', module: 'calendar', description: 'Manage academic calendar events' },
    { code: 'achievements:manage', module: 'achievements', description: 'Manage student toppers & achievements' },
    { code: 'gallery:manage', module: 'gallery', description: 'Manage gallery albums & media' },
    { code: 'disclosure:manage', module: 'disclosure', description: 'Manage mandatory disclosure & documents' },
    { code: 'contacts:manage', module: 'contacts', description: 'Manage contact enquiries' },
    { code: 'users:manage', module: 'users', description: 'Manage admin users and roles' },
  ];

  for (const p of permissionDefs) {
    await prisma.permission.upsert({
      where: { code: p.code },
      update: { module: p.module, description: p.description },
      create: p,
    });
  }

  const allPerms = await prisma.permission.findMany();
  const permByCode = new Map(allPerms.map((p) => [p.code, p.id]));

  // 2. Roles
  const rolesConfig: Record<string, { displayName: string; description: string; perms: string[] }> = {
    SUPER_ADMIN: {
      displayName: 'Super Administrator',
      description: 'Full access to all modules, settings, and user management.',
      perms: permissionDefs.map((p) => p.code),
    },
    ACADEMIC_ADMIN: {
      displayName: 'Academic Administrator',
      description: 'Manage syllabus, subjects, assignments, academic calendar, and notices.',
      perms: [
        'dashboard:view',
        'academics:manage',
        'syllabus:manage',
        'assignments:manage',
        'notices:manage',
        'calendar:manage',
      ],
    },
    ADMISSION_ADMIN: {
      displayName: 'Admission Administrator',
      description: 'Manage admission enquiries, required documents, and application records.',
      perms: ['dashboard:view', 'admissions:manage', 'contacts:manage'],
    },
    CONTENT_ADMIN: {
      displayName: 'Content Administrator',
      description: 'Manage website pages, gallery, school information, achievements, and notices.',
      perms: [
        'dashboard:view',
        'pages:manage',
        'settings:manage',
        'notices:manage',
        'achievements:manage',
        'gallery:manage',
        'disclosure:manage',
        'contacts:manage',
      ],
    },
  };

  const roleIds: Record<string, string> = {};
  for (const [name, cfg] of Object.entries(rolesConfig)) {
    const role = await prisma.role.upsert({
      where: { name },
      update: { displayName: cfg.displayName, description: cfg.description },
      create: { name, displayName: cfg.displayName, description: cfg.description },
    });
    roleIds[name] = role.id;

    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    for (const code of cfg.perms) {
      const permId = permByCode.get(code);
      if (permId) {
        await prisma.rolePermission.create({
          data: { roleId: role.id, permissionId: permId },
        });
      }
    }
  }

  // 3. Initial Super Admin User (never hardcode production password in source)
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@mhps.edu.in';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe@MHPS2026!';
  const adminName = process.env.SEED_ADMIN_NAME || 'Super Administrator';
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      roleId: roleIds.SUPER_ADMIN,
      isActive: true,
    },
  });

  // 4. School Settings
  const settings = [
    { key: 'school_name', value: 'Mother Haleema (RA) Public School', group: 'GENERAL', label: 'School Full Name' },
    { key: 'school_short_name', value: 'MHPS', group: 'GENERAL', label: 'School Short Name' },
    { key: 'school_address', value: 'Azad Nagar, Bhuli Road, Dhanbad, Jharkhand – 828104', group: 'GENERAL', label: 'School Address' },
    { key: 'school_phone', value: '+91 8271840389', group: 'GENERAL', label: 'Primary Phone' },
    { key: 'school_email', value: 'mhrps.dhn@gmail.com', group: 'GENERAL', label: 'Official Email' },
    {
      key: 'hero_heading',
      value: 'Where Knowledge Meets Values, and Every Child Finds Their Potential.',
      group: 'GENERAL',
      label: 'Hero Heading',
    },
    {
      key: 'hero_subheading',
      value: 'Welcome to Mother Haleema (RA) Public School – nurturing young minds through quality education, Islamic values, creativity and holistic development.',
      group: 'GENERAL',
      label: 'Hero Supporting Text',
    },
    {
      key: 'welcome_message',
      value: `A child's mind is one of Allah's most wondrous creations. Nurturing it and guiding its development is among the most sensitive and meaningful responsibilities.\n\nMother Haleema (RA) Public School offers a second home to children, where we strive to provide strong foundational education and opportunities for lifelong learning.\n\nOur aim is to support the physical, intellectual, aesthetic, emotional, spiritual and social development of every child through creative and modern education in an attractive, safe and caring environment.\n\nWe encourage meaningful interaction, collaboration and mutual support among students. Our teaching methodology embraces the philosophy of 'Learning by Doing'.\n\nOur curriculum is structured around the interests, abilities and developmental needs of students, with a strong emphasis on their all-round growth.`,
      group: 'GENERAL',
      label: 'Welcome Message',
    },
    {
      key: 'vision_statement',
      value: 'To nurture knowledgeable, confident, responsible and compassionate individuals who contribute positively to society while remaining grounded in strong moral and Islamic values.',
      group: 'GENERAL',
      label: 'Vision Statement',
    },
    {
      key: 'mission_points',
      value: JSON.stringify([
        'Provide quality education.',
        'Build strong academic foundations.',
        'Encourage curiosity and independent thinking.',
        'Promote Islamic and moral values.',
        'Develop communication and leadership skills.',
        'Encourage creativity and physical development.',
        'Create a supportive and inclusive learning environment.',
      ]),
      group: 'GENERAL',
      label: 'Mission Points (JSON Array)',
    },
    { key: 'chairman_name', value: 'Chairman, Mother Haleema (RA) Public School [Update Name]', group: 'LEADERSHIP', label: "Chairman's Name" },
    { key: 'chairman_photo_url', value: '', group: 'LEADERSHIP', label: "Chairman's Photo URL" },
    {
      key: 'chairman_message',
      value: `To seek knowledge is a sacred duty. It is obligatory upon every male and female.\n\nThe first word revealed in the Holy Quran is 'Iqra' – meaning Read. Seek knowledge, educate yourselves and be educated.\n\nSurah Az-Zumar, Ayah 9 reminds us: 'Are those who know equal to those who do not know?'\n\nA child's mind is one of Allah's most wondrous creations. At Mother Haleema (RA) Public School, we believe in nurturing every child's intellectual, emotional, spiritual and social development.\n\nWe strive to provide quality academic and Islamic education in a caring environment, encouraging children to learn, explore, collaborate and grow.\n\nWe welcome your ward to our school and assure you of our sincere commitment to providing the best academic and Islamic education, covering both worlds, Insha Allah!`,
      group: 'LEADERSHIP',
      label: "Chairman's Message",
    },
    { key: 'principal_name', value: 'Principal, Mother Haleema (RA) Public School [Update Name]', group: 'LEADERSHIP', label: "Principal's Name" },
    { key: 'principal_photo_url', value: '', group: 'LEADERSHIP', label: "Principal's Photo URL" },
    {
      key: 'principal_message',
      value: '[Pending School Verification] Please update the Principal’s official message from the Admin Dashboard under Manage Principal’s Message.',
      group: 'LEADERSHIP',
      label: "Principal's Message",
    },
    {
      key: 'admission_steps',
      value: JSON.stringify([
        { step: 1, title: 'Submit Admission Enquiry', description: 'Fill out the online admission enquiry form with accurate student and parent details.' },
        { step: 2, title: 'School Contacts Parent', description: 'Our admissions office will review your enquiry and reach out to guide you on the next steps.' },
        { step: 3, title: 'Complete Application', description: 'Obtain and complete the official school admission application form.' },
        { step: 4, title: 'Submit Required Documents', description: 'Provide the necessary birth, identity, and academic transfer documents for verification.' },
        { step: 5, title: 'Interaction / Assessment', description: 'An informal student-parent interaction or baseline assessment, if applicable for the class.' },
        { step: 6, title: 'Admission Confirmation', description: 'Upon verification and approval, complete admission formalities to confirm enrolment.' },
      ]),
      group: 'ADMISSIONS',
      label: 'Admission Process Steps (JSON)',
    },
  ];

  for (const s of settings) {
    await prisma.schoolSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  // 5. Academic Years
  const year2026 = await prisma.academicYear.upsert({
    where: { name: '2026-27' },
    update: { isCurrent: true, isArchived: false },
    create: {
      name: '2026-27',
      startDate: new Date('2026-04-01'),
      endDate: new Date('2027-03-31'),
      isCurrent: true,
      isArchived: false,
    },
  });

  const year2023 = await prisma.academicYear.upsert({
    where: { name: '2023-24' },
    update: { isCurrent: false, isArchived: true },
    create: {
      name: '2023-24',
      startDate: new Date('2023-04-01'),
      endDate: new Date('2024-03-31'),
      isCurrent: false,
      isArchived: true,
    },
  });

  // 6. Classes (Nursery to Class X) & Sections
  const classDefs = [
    { name: 'Nursery', slug: 'nursery', level: 'PRE_PRIMARY', displayOrder: 1, description: 'Joyful early childhood foundation focusing on motor skills, phonics, rhymes, and social habits.', sections: [] },
    { name: 'LKG', slug: 'lkg', level: 'PRE_PRIMARY', displayOrder: 2, description: 'Interactive pre-primary learning building early literacy, numeracy, and curiosity.', sections: [] },
    { name: 'UKG', slug: 'ukg', level: 'PRE_PRIMARY', displayOrder: 3, description: 'School-readiness program strengthening reading, writing, and foundational moral values.', sections: [] },
    { name: 'Class I', slug: 'class-1', level: 'PRIMARY', displayOrder: 4, description: 'Structured primary education introducing languages, mathematics, and environmental awareness.', sections: ['A', 'B'] },
    { name: 'Class II', slug: 'class-2', level: 'PRIMARY', displayOrder: 5, description: 'Building fluency in reading, arithmetic reasoning, and creative expression.', sections: ['A', 'B'] },
    { name: 'Class III', slug: 'class-3', level: 'PRIMARY', displayOrder: 6, description: 'Encouraging independent reading, problem solving, and collaborative classroom projects.', sections: ['A', 'B'] },
    { name: 'Class IV', slug: 'class-4', level: 'PRIMARY', displayOrder: 7, description: 'Deepening conceptual understanding across languages, mathematics, and social awareness.', sections: ['A', 'B'] },
    { name: 'Class V', slug: 'class-5', level: 'PRIMARY', displayOrder: 8, description: 'Consolidating primary-stage competencies and preparing students for middle school.', sections: ['A', 'B'] },
    { name: 'Class VI', slug: 'class-6', level: 'MIDDLE', displayOrder: 9, description: 'Transition to middle school with dedicated Science, Social Studies, and analytical skills.', sections: ['A', 'B'] },
    { name: 'Class VII', slug: 'class-7', level: 'MIDDLE', displayOrder: 10, description: 'Expanding scientific inquiry, mathematical reasoning, and character development.', sections: ['A', 'B'] },
    { name: 'Class VIII', slug: 'class-8', level: 'MIDDLE', displayOrder: 11, description: 'Preparing students for secondary academics with strong conceptual clarity.', sections: ['A', 'B'] },
    { name: 'Class IX', slug: 'class-9', level: 'SECONDARY', displayOrder: 12, description: 'Secondary-level academic rigour, critical thinking, and values-based leadership.', sections: ['A', 'B'] },
    { name: 'Class X', slug: 'class-10', level: 'SECONDARY', displayOrder: 13, description: 'Culminating secondary year focused on academic excellence and holistic readiness.', sections: ['A', 'B'] },
  ];

  const classMap = new Map<string, string>();
  const sectionMap = new Map<string, string>();

  for (const c of classDefs) {
    const cls = await prisma.schoolClass.upsert({
      where: { slug: c.slug },
      update: { name: c.name, level: c.level, displayOrder: c.displayOrder, description: c.description },
      create: { name: c.name, slug: c.slug, level: c.level, displayOrder: c.displayOrder, description: c.description },
    });
    classMap.set(c.name, cls.id);

    for (const secName of c.sections) {
      const sec = await prisma.section.upsert({
        where: { classId_name: { classId: cls.id, name: secName } },
        update: {},
        create: { classId: cls.id, name: secName },
      });
      sectionMap.set(`${c.name}-${secName}`, sec.id);
    }

    // Illustrative starter subjects (editable by admin)
    const starterSubjects =
      c.level === 'PRE_PRIMARY'
        ? ['English', 'Hindi', 'Mathematics', 'Islamic Studies & Moral Values', 'Art & Activity']
        : c.level === 'PRIMARY'
          ? ['English', 'Hindi', 'Mathematics', 'Environmental Studies (EVS)', 'Urdu', 'Computer Education', 'Islamic Studies']
          : ['English', 'Hindi', 'Mathematics', 'Science', 'Social Studies', 'Urdu', 'Computer Education', 'Islamic Studies'];

    for (let i = 0; i < starterSubjects.length; i++) {
      const subName = starterSubjects[i];
      const subject = await prisma.subject.upsert({
        where: { classId_name: { classId: cls.id, name: subName } },
        update: {},
        create: {
          classId: cls.id,
          name: subName,
          displayOrder: i + 1,
          description: `Illustrative subject structure for ${c.name}. Editable by Academic Administrator.`,
        },
      });

      // Create an initial editable syllabus template for every class with downloadable PDF
      if (i === 0) {
        const pdfFileName = `syllabus-${c.slug}-2026-27.pdf`;
        const pdfUrl = `/uploads/documents/${pdfFileName}`;
        const existingSyllabus = await prisma.syllabus.findUnique({
          where: {
            academicYearId_classId_subjectId: {
              academicYearId: year2026.id,
              classId: cls.id,
              subjectId: subject.id,
            },
          },
        });
        if (!existingSyllabus) {
          await prisma.syllabus.create({
            data: {
              academicYearId: year2026.id,
              classId: cls.id,
              subjectId: subject.id,
              title: `${c.name} – Complete Syllabus Structure (2026–27)`,
              overview: 'Initial editable syllabus structure & downloadable PDF template. Pending official chapter-wise verification by school faculty.',
              learningOutcomes: 'To be updated by the subject teacher / Academic Administrator.',
              pdfUrl,
              pdfFileName,
              isPublished: true,
              isDraft: true,
              verificationNote: 'Draft template – awaiting official school syllabus approval.',
              terms: {
                create: [
                  {
                    name: 'Term 1',
                    displayOrder: 1,
                    chapters: {
                      create: [
                        {
                          unitName: 'Unit 1',
                          title: 'Introductory Unit (Editable Template)',
                          displayOrder: 1,
                          topics: {
                            create: [
                              { title: 'Chapter-wise topics can be edited in Admin → Academics & Syllabus', displayOrder: 1 },
                            ],
                          },
                        },
                      ],
                    },
                  },
                  {
                    name: 'Term 2',
                    displayOrder: 2,
                  },
                ],
              },
            },
          });
        } else if (!existingSyllabus.pdfUrl || !existingSyllabus.isPublished) {
          await prisma.syllabus.update({
            where: { id: existingSyllabus.id },
            data: { pdfUrl, pdfFileName, isPublished: true },
          });
        }
      }
    }
  }

  // 7. Notice Categories & Starter Notice
  const categories = [
    { name: 'General Notice', slug: 'general-notice', color: '#03489F' },
    { name: 'Holiday Notice', slug: 'holiday-notice', color: '#FAA011' },
    { name: 'Examination Notice', slug: 'examination-notice', color: '#00477A' },
    { name: 'Assignments', slug: 'assignments', color: '#0066B0' },
    { name: 'Academic Updates', slug: 'academic-updates', color: '#00243D' },
    { name: 'Events', slug: 'events', color: '#F9B101' },
    { name: 'Admissions', slug: 'admissions', color: '#03489F' },
  ];

  const catMap = new Map<string, string>();
  for (const cat of categories) {
    const c = await prisma.noticeCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, color: cat.color },
      create: cat,
    });
    catMap.set(cat.slug, c.id);
  }

  const noticeCount = await prisma.notice.count();
  if (noticeCount === 0) {
    await prisma.notice.createMany({
      data: [
        {
          title: 'Admissions Enquiry Open for Academic Session 2026–27',
          summary: 'Parents seeking admission for their wards from Nursery to Class X may submit an online admission enquiry or contact the school office.',
          content: 'Mother Haleema (RA) Public School welcomes admission enquiries for the upcoming academic session. Please submit the Online Admission Enquiry form or visit the school office at Azad Nagar, Bhuli Road, Dhanbad.',
          audience: 'Prospective Parents & Guardians',
          categoryId: catMap.get('admissions')!,
          publishedDate: new Date(),
          isPinned: true,
          isPublished: true,
        },
        {
          title: 'Welcome to the New Digital School Portal',
          summary: 'Explore class-wise academic information, notices, student corner, and online admission enquiry services.',
          content: 'Our redesigned website provides parents and students with streamlined access to notices, syllabus updates, assignments, and school announcements.',
          audience: 'All Students & Parents',
          categoryId: catMap.get('general-notice')!,
          publishedDate: new Date(),
          isPinned: false,
          isPublished: true,
        },
      ],
    });
  }

  // 8. Historical 2023-24 Summer Vacation Assignment Records (Archived, no fake PDFs)
  const existingHist = await prisma.assignment.count({ where: { academicYearId: year2023.id } });
  if (existingHist === 0) {
    const historicalRecords = [
      { className: 'Class X', section: 'A' },
      { className: 'Class X', section: 'B' },
      { className: 'Class IX', section: 'A' },
      { className: 'Class IX', section: 'B' },
      { className: 'Class VIII', section: 'A' },
      { className: 'Class VIII', section: 'B' },
      { className: 'Class VII', section: 'A' },
      { className: 'Class VII', section: 'B' },
      { className: 'Class VI', section: 'A' },
      { className: 'Class VI', section: 'B' },
      { className: 'Class V', section: 'A' },
      { className: 'Class V', section: 'B' },
      { className: 'Class IV', section: 'A' },
      { className: 'Class IV', section: 'B' },
      { className: 'Class III', section: 'A' },
      { className: 'Class III', section: 'B' },
      { className: 'Class II', section: 'A' },
      { className: 'Class II', section: 'B' },
      { className: 'Class I', section: 'A' },
      { className: 'Class I', section: 'B' },
      { className: 'UKG', section: null },
      { className: 'LKG', section: null },
      { className: 'Nursery', section: null },
    ];

    for (const rec of historicalRecords) {
      const clsId = classMap.get(rec.className);
      if (!clsId) continue;
      const secId = rec.section ? sectionMap.get(`${rec.className}-${rec.section}`) ?? null : null;
      const label = rec.section ? `${rec.className} (${rec.section})` : rec.className;

      await prisma.assignment.create({
        data: {
          title: `Summer Vacation Assignment (2023–24) – ${label}`,
          description: 'Archived historical reference from Academic Session 2023–24. Original PDF attachment pending upload by school administrator.',
          assignmentType: 'SUMMER_VACATION',
          academicYearId: year2023.id,
          classId: clsId,
          sectionId: secId,
          uploadDate: new Date('2023-05-15'),
          isPublished: true,
          isArchived: true,
          historicalNote: 'Archived Historical Record (2023–24) – Not a current assignment.',
        },
      });
    }
  }

  // 9. Admission Documents Checklist (Placeholders until school confirms)
  const docCount = await prisma.admissionDocument.count();
  if (docCount === 0) {
    await prisma.admissionDocument.createMany({
      data: [
        { title: 'Birth Certificate of the Student', description: 'Placeholder – Exact verification requirements to be confirmed by school.', isMandatory: true, isVerified: false, displayOrder: 1 },
        { title: 'Passport-size Photographs of Student & Parents', description: 'Placeholder – Number of copies to be confirmed by school.', isMandatory: true, isVerified: false, displayOrder: 2 },
        { title: 'Transfer Certificate (TC) & Previous Report Card', description: 'Applicable for students seeking admission in Class II and above (to be confirmed).', isMandatory: false, isVerified: false, displayOrder: 3 },
        { title: 'Address & Identity Proof of Parent / Guardian', description: 'Placeholder – Acceptable ID documents to be confirmed by school.', isMandatory: true, isVerified: false, displayOrder: 4 },
      ],
    });
  }

  // 10. Mandatory Public Disclosure Placeholders (Zero fabricated compliance data)
  const discCount = await prisma.mandatoryDisclosure.count();
  if (discCount === 0) {
    await prisma.mandatoryDisclosure.createMany({
      data: [
        // General Info
        { section: 'GENERAL_INFO', label: 'Name of the School', value: 'Mother Haleema (RA) Public School', isVerified: true, displayOrder: 1 },
        { section: 'GENERAL_INFO', label: 'Affiliation Number', value: '[Pending School Verification]', isVerified: false, displayOrder: 2 },
        { section: 'GENERAL_INFO', label: 'School Code', value: '[Pending School Verification]', isVerified: false, displayOrder: 3 },
        { section: 'GENERAL_INFO', label: 'Complete Address with PIN Code', value: 'Azad Nagar, Bhuli Road, Dhanbad, Jharkhand – 828104', isVerified: true, displayOrder: 4 },
        { section: 'GENERAL_INFO', label: "Principal's Name & Qualification", value: '[Pending School Verification]', isVerified: false, displayOrder: 5 },
        { section: 'GENERAL_INFO', label: 'School Email ID', value: 'mhrps.dhn@gmail.com', isVerified: true, displayOrder: 6 },
        { section: 'GENERAL_INFO', label: 'Contact Details (Phone)', value: '+91 8271840389', isVerified: true, displayOrder: 7 },
        // Documents
        { section: 'DOCUMENTS', label: 'Affiliation / Upgradation Certificate', value: 'Document pending upload by administrator', isVerified: false, displayOrder: 1 },
        { section: 'DOCUMENTS', label: 'Society / Trust Registration Certificate', value: 'Document pending upload by administrator', isVerified: false, displayOrder: 2 },
        { section: 'DOCUMENTS', label: 'No Objection Certificate (NOC)', value: 'Document pending upload by administrator', isVerified: false, displayOrder: 3 },
        { section: 'DOCUMENTS', label: 'Recognition Certificate under RTE Act', value: 'Document pending upload by administrator', isVerified: false, displayOrder: 4 },
        { section: 'DOCUMENTS', label: 'Building Safety Certificate', value: 'Document pending upload by administrator', isVerified: false, displayOrder: 5 },
        { section: 'DOCUMENTS', label: 'Fire Safety Certificate', value: 'Document pending upload by administrator', isVerified: false, displayOrder: 6 },
        { section: 'DOCUMENTS', label: 'Safe Drinking Water and Sanitary Conditions Certificate', value: 'Document pending upload by administrator', isVerified: false, displayOrder: 7 },
        { section: 'DOCUMENTS', label: 'Land Certificate', value: 'Document pending upload by administrator', isVerified: false, displayOrder: 8 },
        // Academic Info
        { section: 'ACADEMIC_INFO', label: 'Classes Offered', value: 'Nursery to Class X', isVerified: true, displayOrder: 1 },
        { section: 'ACADEMIC_INFO', label: 'Academic Session', value: '2026–27 (Editable in Admin)', isVerified: false, displayOrder: 2 },
        { section: 'ACADEMIC_INFO', label: 'Student Strength & Section Details', value: '[Pending School Verification]', isVerified: false, displayOrder: 3 },
        // Staff Info
        { section: 'STAFF_INFO', label: 'Principal & Teaching Staff Details', value: '[Pending School Verification – Admin can update verified faculty counts]', isVerified: false, displayOrder: 1 },
        // Infrastructure
        { section: 'INFRASTRUCTURE', label: 'Campus Area, Classrooms, Library & Labs', value: '[Pending School Verification – Admin can update verified campus figures]', isVerified: false, displayOrder: 1 },
      ],
    });
  }

  // 11. Editable Website Pages
  const pages = [
    {
      slug: 'teaching-philosophy',
      title: 'Our Teaching Philosophy',
      subtitle: 'Learning by Doing in a Nurturing Environment',
      content: {
        body: 'Our teaching methodology embraces the philosophy of "Learning by Doing". We encourage meaningful interaction, collaboration, and mutual support among students while structuring our curriculum around their interests, abilities, and developmental needs.',
      },
    },
    {
      slug: 'faculty',
      title: 'Our Faculty',
      subtitle: 'Dedicated Educators Committed to Holistic Growth',
      content: {
        body: '[Pending School Verification] Verified faculty profiles, qualifications, and department lists will be published here by the School Administration via the CMS.',
      },
    },
    {
      slug: 'infrastructure',
      title: 'School Infrastructure',
      subtitle: 'Safe, Clean & Welcoming Learning Spaces',
      content: {
        body: '[Pending School Verification] Verified details of classrooms, library, activity areas, and campus facilities at Azad Nagar, Bhuli Road, Dhanbad will be updated here by the School Administration.',
      },
    },
    {
      slug: 'examination-system',
      title: 'Examination System',
      subtitle: 'Continuous Assessment & Academic Progress',
      content: {
        body: '[Pending School Verification] Official examination schedule, assessment pattern, and promotion guidelines from Nursery to Class X will be published here once confirmed by the Academic Committee.',
      },
    },
  ];

  for (const p of pages) {
    await prisma.websitePage.upsert({
      where: { slug: p.slug },
      update: {},
      create: p,
    });
  }

  // 12. Authentic School Gallery Albums & Photos
  const albumsToSeed = [
    {
      title: 'Annual Day Celebrations',
      slug: 'annual-day-celebrations',
      category: 'Annual Functions',
      description: 'Annual Day stage performances, student anchoring, and prize distribution at Mother Haleema (RA) Public School.',
      eventDate: new Date('2024-12-20'),
      coverUrl: '/uploads/images/mhps-annual-day-stage.png',
      images: [
        {
          title: 'Annual Day Cultural Performance',
          caption: 'Students performing on stage during the MHPS Annual Day celebration',
          imageUrl: '/uploads/images/mhps-annual-day-stage.png',
          displayOrder: 1,
        },
        {
          title: 'Annual Day Student Anchors',
          caption: 'Student hosts anchoring the Annual Day program at MHPS',
          imageUrl: '/uploads/images/mhps-annual-day-anchors.png',
          displayOrder: 2,
        },
        {
          title: 'Annual Day Prize Distribution',
          caption: 'Award and certificate presentation during Annual Day',
          imageUrl: '/uploads/images/mhps-annual-day-prizes.png',
          displayOrder: 3,
        },
      ],
    },
    {
      title: 'School Events & Educational Visits',
      slug: 'school-events-educational-visits',
      category: 'School Events',
      description: 'Award presentations, Fancy Dress & Art & Craft competitions, and educational exposure visits.',
      eventDate: new Date('2025-02-15'),
      coverUrl: '/uploads/images/mhps-iit-visit.png',
      images: [
        {
          title: 'Educational Seminar & Exposure Visit',
          caption: 'MHPS students during an academic seminar & exposure visit',
          imageUrl: '/uploads/images/mhps-iit-visit.png',
          displayOrder: 1,
        },
        {
          title: 'Fancy Dress & Art & Craft Event',
          caption: 'School leadership and guests at the Fancy Dress and Art & Craft program',
          imageUrl: '/uploads/images/mhps-art-craft-event.png',
          displayOrder: 2,
        },
        {
          title: 'Podium Felicitation Ceremony',
          caption: 'Teacher presenting certificates to students at the MHPS podium',
          imageUrl: '/uploads/images/mhps-podium-award.jpg',
          displayOrder: 3,
        },
        {
          title: 'Student Recognition on Stage',
          caption: 'Students receiving awards on the school stage',
          imageUrl: '/uploads/images/mhps-stage-award-1.png',
          displayOrder: 4,
        },
      ],
    },
  ];

  for (const alb of albumsToSeed) {
    const existing = await prisma.galleryAlbum.findUnique({ where: { slug: alb.slug } });
    if (!existing) {
      await prisma.galleryAlbum.create({
        data: {
          title: alb.title,
          slug: alb.slug,
          category: alb.category,
          description: alb.description,
          eventDate: alb.eventDate,
          coverUrl: alb.coverUrl,
          mediaType: 'PHOTO',
          isPublished: true,
          images: { create: alb.images },
        },
      });
    }
  }

  // Also add Independence Day stage performance to existing Independence Day album if not present
  const indepAlbum = await prisma.galleryAlbum.findUnique({
    where: { slug: 'independence-day-celebration' },
    include: { images: true },
  });
  if (indepAlbum && !indepAlbum.images.some((i) => i.imageUrl.includes('mhps-independence-performance.png'))) {
    await prisma.galleryImage.create({
      data: {
        albumId: indepAlbum.id,
        title: 'Independence Day Cultural Drill',
        caption: 'Students performing on stage during Independence Day celebrations',
        imageUrl: '/uploads/images/mhps-independence-performance.png',
        displayOrder: 3,
      },
    });
  }

  console.log('Database seed completed successfully.');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
