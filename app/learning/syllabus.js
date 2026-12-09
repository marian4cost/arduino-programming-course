export function createSyllabus(course) {
  const modules = course.modules.map(module => ({
    id: module.id,
    title: module.title,
    lead: module.lead,
    lessons: module.chapters.filter(chapter => chapter.slides.length).map(chapter => ({
      id: chapter.slides[0].id,
      title: chapter.title,
      slides: chapter.slides.filter(slide => slide.kind !== 'answer').map(slide => slide.id),
    })),
  }));
  const projectSlides = course.finalSlides.filter(slide => slide.kind !== 'closing');
  if (projectSlides.length) modules.push({
    id: `${course.id}-projeto`, title: 'Projeto e conclusão',
    lead: course.challengeLabel,
    lessons: projectSlides.map(slide => ({ id: slide.id, title: slide.title, slides: [slide.id] })),
  });
  return modules;
}

export function firstStudySlide(course) {
  return course.modules[0].chapters[0].slides[0].id;
}

export function studySlides(course) {
  return course.slides.filter(slide => !['cover', 'summary', 'module', 'closing', 'answer'].includes(slide.kind));
}

export function studyHref(courseId, slideId) {
  return `/cursos/${courseId}/estudar/#${slideId}`;
}
