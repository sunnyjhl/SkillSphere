/* ========================================
   SkillSphere - Courses JavaScript
   ======================================== */

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
  initCourses();
});

// Initialize courses page
function initCourses() {
  renderCourses(coursesData);
  initFilters();
  initSearch();
}

// Render courses
function renderCourses(courses) {
  const coursesGrid = document.getElementById('courses-grid');
  if (!coursesGrid) return;

  coursesGrid.innerHTML = '';

  if (courses.length === 0) {
    coursesGrid.innerHTML = `
      <div class="no-results">
        <i class="fas fa-search" style="font-size: 3rem; color: var(--text-tertiary); margin-bottom: 1rem;"></i>
        <h3>No courses found</h3>
        <p>Try adjusting your search or filter criteria</p>
      </div>
    `;
    return;
  }

  courses.forEach((course, index) => {
    const card = createCourseCard(course, index);
    coursesGrid.innerHTML += card;
  });
}

// Create course card HTML
function createCourseCard(course, index) {
  const enrolled = isEnrolled(course.id);
  const delay = index * 0.1;
  
  return `
    <div class="course-card scroll-animate scroll-animate-scale" style="transition-delay: ${delay}s;">
      <div class="course-card-image">
        <img src="${course.image}" alt="${course.title}" loading="lazy">
        <span class="course-card-badge badge badge-${getLevelBadge(course.level)}">${course.level}</span>
      </div>
      <div class="course-card-content">
        <h3 class="course-card-title">${course.title}</h3>
        <p class="course-card-description">${course.description}</p>
        <div class="course-card-meta">
          <div class="course-card-rating">
            <i class="fas fa-star"></i>
            <span>${course.rating}</span>
            <span style="color: var(--text-tertiary);">(${course.students.toLocaleString()})</span>
          </div>
          <div class="course-card-price">$${course.price}</div>
        </div>
        <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
          <a href="course-detail.html?id=${course.id}" class="btn btn-primary btn-sm" style="flex: 1;">View Details</a>
          ${enrolled ? 
            `<a href="quiz.html?course=${course.id}" class="btn btn-success btn-sm" style="flex: 1;">Continue</a>` : 
            `<button class="btn btn-outline btn-sm enroll-btn" data-course-id="${course.id}" style="flex: 1;">Enroll Now</button>`
          }
        </div>
      </div>
    </div>
  `;
}

// Get level badge class
function getLevelBadge(level) {
  switch(level.toLowerCase()) {
    case 'beginner': return 'success';
    case 'intermediate': return 'warning';
    case 'advanced': return 'danger';
    default: return 'primary';
  }
}

// Initialize filters
function initFilters() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active state
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Filter courses
      const category = btn.getAttribute('data-category');
      filterCourses(category);
    });
  });
}

// Filter courses by category
function filterCourses(category) {
  let filteredCourses = coursesData;
  
  if (category && category !== 'all') {
    filteredCourses = coursesData.filter(course => course.category === category);
  }
  
  // Apply search filter if exists
  const searchInput = document.getElementById('search-input');
  if (searchInput && searchInput.value.trim()) {
    const searchTerm = searchInput.value.toLowerCase();
    filteredCourses = filteredCourses.filter(course => 
      course.title.toLowerCase().includes(searchTerm) ||
      course.description.toLowerCase().includes(searchTerm)
    );
  }
  
  renderCourses(filteredCourses);
}

// Initialize search
function initSearch() {
  const searchInput = document.getElementById('search-input');
  if (!searchInput) return;

  let debounceTimer;
  
  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      const searchTerm = searchInput.value.toLowerCase();
      
      let filteredCourses = coursesData;
      
      // Apply category filter if active
      const activeFilter = document.querySelector('.filter-btn.active');
      if (activeFilter && activeFilter.getAttribute('data-category') !== 'all') {
        const category = activeFilter.getAttribute('data-category');
        filteredCourses = filteredCourses.filter(course => course.category === category);
      }
      
      // Apply search filter
      if (searchTerm) {
        filteredCourses = filteredCourses.filter(course => 
          course.title.toLowerCase().includes(searchTerm) ||
          course.description.toLowerCase().includes(searchTerm) ||
          course.instructor.toLowerCase().includes(searchTerm)
        );
      }
      
      renderCourses(filteredCourses);
    }, 300);
  });
}

// Enroll button event listener (delegated)
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('enroll-btn')) {
    const courseId = e.target.getAttribute('data-course-id');
    if (courseId) {
      enrollInCourse(courseId);
    }
  }
});

// Enroll in course
function enrollInCourse(courseId) {
  const success = enrollCourse(courseId);
  if (success) {
    showToast('Successfully enrolled in course!', 'success');
    // Re-render to show enrolled state
    setTimeout(() => {
      const activeFilter = document.querySelector('.filter-btn.active');
      const category = activeFilter ? activeFilter.getAttribute('data-category') : 'all';
      filterCourses(category);
    }, 500);
  }
}
