/* ========================================
   SkillSphere - Course Detail JavaScript
   ======================================== */

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
  initCourseDetail();
});

// Initialize course detail page
function initCourseDetail() {
  // Get course ID from URL
  const urlParams = new URLSearchParams(window.location.search);
  const courseId = urlParams.get('id');
  
  if (!courseId) {
    window.location.href = 'courses.html';
    return;
  }
  
  const course = getCourseById(courseId);
  if (!course) {
    window.location.href = 'courses.html';
    return;
  }
  
  renderCourseDetail(course);
  initCurriculum();
  initEnrollment(course);
}

// Render course detail
function renderCourseDetail(course) {
  // Update page title
  document.title = `${course.title} - SkillSphere`;
  
  // Update hero section
  const heroImage = document.getElementById('course-hero-image');
  const title = document.getElementById('course-title');
  const description = document.getElementById('course-description');
  const instructor = document.getElementById('course-instructor');
  const rating = document.getElementById('course-rating');
  const students = document.getElementById('course-students');
  const duration = document.getElementById('course-duration');
  const level = document.getElementById('course-level');
  const lessons = document.getElementById('course-lessons');
  
  if (heroImage) heroImage.src = course.image;
  if (title) title.textContent = course.title;
  if (description) description.textContent = course.description;
  if (instructor) instructor.textContent = course.instructor;
  if (rating) rating.innerHTML = `<i class="fas fa-star" style="color: #f59e0b;"></i> ${course.rating}`;
  if (students) students.textContent = `${course.students.toLocaleString()} students`;
  if (duration) duration.textContent = course.duration;
  if (level) level.textContent = course.level;
  if (lessons) lessons.textContent = `${course.lessons} lessons`;
  
  // Update sidebar
  const sidebarImage = document.getElementById('sidebar-image');
  const sidebarPrice = document.getElementById('sidebar-price');
  const sidebarLevel = document.getElementById('sidebar-level');
  const sidebarDuration = document.getElementById('sidebar-duration');
  const sidebarLessons = document.getElementById('sidebar-lessons');
  
  if (sidebarImage) sidebarImage.src = course.image;
  if (sidebarPrice) sidebarPrice.textContent = `$${course.price}`;
  if (sidebarLevel) sidebarLevel.textContent = course.level;
  if (sidebarDuration) sidebarDuration.textContent = course.duration;
  if (sidebarLessons) sidebarLessons.textContent = `${course.lessons} lessons`;
  
  // Check if enrolled and update button
  updateEnrollButton(course.id);
}

// Update enroll button based on enrollment status
function updateEnrollButton(courseId) {
  const enrollBtn = document.getElementById('enroll-btn');
  if (!enrollBtn) return;
  
  const enrolled = isEnrolled(courseId);
  
  if (enrolled) {
    enrollBtn.textContent = 'Continue Learning';
    enrollBtn.classList.remove('btn-primary');
    enrollBtn.classList.add('btn-success');
    enrollBtn.href = `quiz.html?course=${courseId}`;
  }
}

// Initialize curriculum
function initCurriculum() {
  // Sample curriculum data
  const curriculumData = [
    {
      section: 'Introduction',
      lessons: [
        { id: 1, title: 'Welcome to the Course', duration: '5:30', type: 'video' },
        { id: 2, title: 'Course Overview', duration: '10:15', type: 'video' },
        { id: 3, title: 'Setting Up Your Environment', duration: '15:45', type: 'video' }
      ]
    },
    {
      section: 'Core Concepts',
      lessons: [
        { id: 4, title: 'Fundamentals', duration: '20:00', type: 'video' },
        { id: 5, title: 'Building Your First Project', duration: '35:30', type: 'video' },
        { id: 6, title: 'Practice Exercise', duration: '45:00', type: 'exercise' },
        { id: 7, title: 'Advanced Techniques', duration: '25:15', type: 'video' }
      ]
    },
    {
      section: 'Real-World Applications',
      lessons: [
        { id: 8, title: 'Project Planning', duration: '18:30', type: 'video' },
        { id: 9, title: 'Building a Complete App', duration: '55:00', type: 'video' },
        { id: 10, title: 'Testing & Debugging', duration: '30:45', type: 'video' }
      ]
    },
    {
      section: 'Final Project',
      lessons: [
        { id: 11, title: 'Project Requirements', duration: '10:00', type: 'video' },
        { id: 12, title: 'Implementation Guide', duration: '60:00', type: 'video' },
        { id: 13, title: 'Submission & Review', duration: '15:00', type: 'assignment' }
      ]
    }
  ];
  
  renderCurriculum(curriculumData);
}

// Render curriculum
function renderCurriculum(curriculumData) {
  const curriculumContainer = document.getElementById('curriculum-container');
  if (!curriculumContainer) return;
  
  let html = '';
  
  curriculumData.forEach((section, index) => {
    const expanded = index === 0 ? 'active' : '';
    
    html += `
      <div class="curriculum-item ${expanded}">
        <div class="curriculum-header" onclick="toggleCurriculum(this)">
          <h4>
            <i class="fas fa-chevron-down"></i>
            ${section.section}
          </h4>
          <span>${section.lessons.length} lessons</span>
        </div>
        <div class="curriculum-content">
          ${section.lessons.map(lesson => `
            <div class="lesson-item">
              <div style="display: flex; align-items: center; gap: 0.75rem;">
                <i class="fas fa-${lesson.type === 'video' ? 'play-circle' : lesson.type === 'exercise' ? 'code' : 'file-alt'}" style="color: var(--primary-color);"></i>
                <span>${lesson.title}</span>
              </div>
              <span>${lesson.duration}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  });
  
  curriculumContainer.innerHTML = html;
}

// Toggle curriculum section
function toggleCurriculum(header) {
  const item = header.parentElement;
  item.classList.toggle('active');
  
  // Rotate chevron
  const chevron = header.querySelector('.fas.fa-chevron-down');
  if (chevron) {
    chevron.style.transform = item.classList.contains('active') ? 'rotate(180deg)' : 'rotate(0)';
  }
}

// Initialize enrollment
function initEnrollment(course) {
  const enrollBtn = document.getElementById('enroll-btn');
  if (!enrollBtn) return;
  
  enrollBtn.addEventListener('click', (e) => {
    if (!isEnrolled(course.id)) {
      e.preventDefault();
      const success = enrollCourse(course.id);
      if (success) {
        showToast('Successfully enrolled in ' + course.title + '!', 'success');
        updateEnrollButton(course.id);
      }
    }
  });
}

// Mark lesson as complete
function completeLesson(courseId, lessonId, totalLessons) {
  const progress = getCourseProgress(courseId);
  
  if (!progress.completedLessons.includes(lessonId)) {
    progress.completedLessons.push(lessonId);
    const percentage = Math.round((progress.completedLessons.length / totalLessons) * 100);
    progress.percentage = percentage;
    progress.lastAccessed = new Date().toISOString().split('T')[0];
    
    updateCourseProgress(courseId, lessonId, percentage);
    
    // Update progress bar if exists
    const progressBar = document.getElementById('course-progress-bar');
    const progressText = document.getElementById('course-progress-text');
    
    if (progressBar) {
      progressBar.style.width = percentage + '%';
    }
    
    if (progressText) {
      progressText.textContent = percentage + '% Complete';
    }
    
    showToast('Lesson marked as complete!', 'success');
    
    // Check if course is completed
    if (percentage === 100) {
      showToast('Congratulations! You have completed the course!', 'success');
    }
  }
}

// Make toggleCurriculum available globally
window.toggleCurriculum = toggleCurriculum;
window.completeLesson = completeLesson;
