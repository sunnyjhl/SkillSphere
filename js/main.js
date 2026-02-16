/* ========================================
   SkillSphere - Main JavaScript
   ======================================== */

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
  // Initialize all components
  initTheme();
  initMobileMenu();
  initScrollAnimations();
  initSmoothScroll();
  initCounters();
  updateUIBasedOnData();
});

// Theme Toggle
function initTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  if (!themeToggle) return;

  // Check for saved theme
  const savedTheme = localStorage.getItem('skillsphere-theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);

  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('skillsphere-theme', newTheme);
    
    // Update icon
    const icon = themeToggle.querySelector('i');
    if (icon) {
      icon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
  });
}

// Mobile Menu
function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const navMenu = document.getElementById('nav-menu');
  
  if (!menuBtn || !navMenu) return;

  menuBtn.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    
    // Update icon
    const icon = menuBtn.querySelector('i');
    if (icon) {
      icon.classList.toggle('fa-bars');
      icon.classList.toggle('fa-times');
    }
  });

  // Close menu when clicking on a link
  const navLinks = navMenu.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
      const icon = menuBtn.querySelector('i');
      if (icon) {
        icon.classList.add('fa-bars');
        icon.classList.remove('fa-times');
      }
    });
  });
}

// Scroll Animations
function initScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        
        // Trigger counter animation if element has counter class
        if (entry.target.classList.contains('counter-animate')) {
          animateCounter(entry.target);
        }
      }
    });
  }, observerOptions);

  const animateElements = document.querySelectorAll('.scroll-animate, .scroll-animate-left, .scroll-animate-right, .scroll-animate-scale');
  animateElements.forEach(el => observer.observe(el));
}

// Counter Animation
function animateCounter(element) {
  const target = parseInt(element.getAttribute('data-target'));
  const duration = 2000;
  const step = target / (duration / 16);
  let current = 0;

  const updateCounter = () => {
    current += step;
    if (current < target) {
      element.textContent = Math.floor(current);
      requestAnimationFrame(updateCounter);
    } else {
      element.textContent = target;
    }
  };

  updateCounter();
}

// Counters
function initCounters() {
  // Will be triggered by scroll animation
}

// Smooth Scroll
function initSmoothScroll() {
  const links = document.querySelectorAll('a[href^="#"]');
  
  links.forEach(link => {
    link.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const headerHeight = document.querySelector('.header')?.offsetHeight || 80;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

// Header Scroll Effect
window.addEventListener('scroll', () => {
  const header = document.querySelector('.header');
  if (header) {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
});

// Toast Notifications
function showToast(message, type = 'info') {
  // Create toast element
  const toast = document.createElement('div');
  toast.className = `toast toast-${type} toast-animate`;
  toast.innerHTML = `
    <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
    <span>${message}</span>
  `;
  
  document.body.appendChild(toast);
  
  // Show toast
  setTimeout(() => {
    toast.classList.add('show');
  }, 10);
  
  // Hide and remove toast
  setTimeout(() => {
    toast.classList.add('hiding');
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}

// Modal Functions
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// Close modal when clicking backdrop
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-backdrop')) {
    e.target.closest('.modal').classList.remove('active');
    document.body.style.overflow = '';
  }
});

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const activeModal = document.querySelector('.modal.active');
    if (activeModal) {
      activeModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }
});

// LocalStorage Helper Functions
const Storage = {
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      return defaultValue;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('Error saving to localStorage:', e);
      return false;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      return false;
    }
  }
};

// Course Data
const coursesData = [
  {
    id: 'web-development',
    title: 'Complete Web Development Bootcamp',
    description: 'Learn HTML, CSS, JavaScript, React, Node.js and more to become a full-stack developer.',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=300&fit=crop',
    category: 'web-development',
    price: 89.99,
    rating: 4.8,
    students: 15420,
    duration: '42 hours',
    level: 'Beginner',
    instructor: 'Sarah Johnson',
    lessons: 156,
    enrolled: false
  },
  {
    id: 'data-science',
    title: 'Data Science with Python',
    description: 'Master data analysis, visualization, machine learning with Python, Pandas, and Scikit-learn.',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop',
    category: 'data-science',
    price: 94.99,
    rating: 4.9,
    students: 12350,
    duration: '38 hours',
    level: 'Intermediate',
    instructor: 'Michael Chen',
    lessons: 142,
    enrolled: false
  },
  {
    id: 'mobile-development',
    title: 'Flutter & Dart - Complete Guide',
    description: 'Build beautiful cross-platform mobile apps with Flutter and Dart from scratch.',
    image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&h=300&fit=crop',
    category: 'mobile-development',
    price: 79.99,
    rating: 4.7,
    students: 8920,
    duration: '35 hours',
    level: 'Beginner',
    instructor: 'Emily Davis',
    lessons: 128,
    enrolled: false
  },
  {
    id: 'ui-ux-design',
    title: 'UI/UX Design Masterclass',
    description: 'Learn user interface and experience design with Figma, from basics to advanced prototyping.',
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=300&fit=crop',
    category: 'design',
    price: 69.99,
    rating: 4.8,
    students: 9870,
    duration: '28 hours',
    level: 'Beginner',
    instructor: 'Alex Thompson',
    lessons: 98,
    enrolled: false
  },
  {
    id: 'machine-learning',
    title: 'Machine Learning A-Z',
    description: 'Complete guide to Machine Learning, Deep Learning with TensorFlow and Keras.',
    image: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&h=300&fit=crop',
    category: 'data-science',
    price: 99.99,
    rating: 4.6,
    students: 7650,
    duration: '45 hours',
    level: 'Advanced',
    instructor: 'David Wilson',
    lessons: 168,
    enrolled: false
  },
  {
    id: 'digital-marketing',
    title: 'Digital Marketing Strategy',
    description: 'Learn SEO, social media marketing, content strategy, and analytics.',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop',
    category: 'business',
    price: 59.99,
    rating: 4.5,
    students: 11200,
    duration: '22 hours',
    level: 'Beginner',
    instructor: 'Lisa Anderson',
    lessons: 86,
    enrolled: false
  },
  {
    id: 'react-native',
    title: 'React Native - Build Mobile Apps',
    description: 'Create native iOS and Android apps using JavaScript and React.',
    image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&h=300&fit=crop',
    category: 'mobile-development',
    price: 84.99,
    rating: 4.7,
    students: 6540,
    duration: '32 hours',
    level: 'Intermediate',
    instructor: 'James Brown',
    lessons: 118,
    enrolled: false
  },
  {
    id: 'python-basics',
    title: 'Python for Beginners',
    description: 'Start your programming journey with Python - the most popular programming language.',
    image: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400&h=300&fit=crop',
    category: 'web-development',
    price: 49.99,
    rating: 4.9,
    students: 22100,
    duration: '18 hours',
    level: 'Beginner',
    instructor: 'Robert Miller',
    lessons: 72,
    enrolled: false
  }
];

// Get enrolled courses
function getEnrolledCourses() {
  return Storage.get('enrolledCourses', []);
}

// Check if course is enrolled
function isEnrolled(courseId) {
  const enrolled = getEnrolledCourses();
  return enrolled.includes(courseId);
}

// Enroll in a course
function enrollCourse(courseId) {
  const enrolled = getEnrolledCourses();
  if (!enrolled.includes(courseId)) {
    enrolled.push(courseId);
    Storage.set('enrolledCourses', enrolled);
    
    // Initialize course progress
    const progress = Storage.get('courseProgress', {});
    progress[courseId] = {
      completedLessons: [],
      percentage: 0,
      lastAccessed: new Date().toISOString().split('T')[0]
    };
    Storage.set('courseProgress', progress);
    
    return true;
  }
  return false;
}

// Get course progress
function getCourseProgress(courseId) {
  const progress = Storage.get('courseProgress', {});
  return progress[courseId] || { completedLessons: [], percentage: 0, lastAccessed: null };
}

// Update course progress
function updateCourseProgress(courseId, lessonId, percentage) {
  const progress = Storage.get('courseProgress', {});
  if (!progress[courseId]) {
    progress[courseId] = { completedLessons: [], percentage: 0, lastAccessed: null };
  }
  
  if (!progress[courseId].completedLessons.includes(lessonId)) {
    progress[courseId].completedLessons.push(lessonId);
  }
  
  progress[courseId].percentage = percentage;
  progress[courseId].lastAccessed = new Date().toISOString().split('T')[0];
  
  Storage.set('courseProgress', progress);
}

// Get user name
function getUserName() {
  return Storage.get('userName', 'Student');
}

// Set user name
function setUserName(name) {
  Storage.set('userName', name);
}

// Update UI based on stored data
function updateUIBasedOnData() {
  // Update enrolled courses display
  const enrolledCourses = getEnrolledCourses();
  
  // Update any elements that show enrolled count
  const enrolledCountElements = document.querySelectorAll('.enrolled-count');
  enrolledCountElements.forEach(el => {
    el.textContent = enrolledCourses.length;
  });
}

// Get course by ID
function getCourseById(courseId) {
  return coursesData.find(course => course.id === courseId);
}

// Format date
function formatDate(dateString) {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
}

// Generate unique ID
function generateId() {
  return 'CERT-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 4).toUpperCase();
}

// Export functions for use in other files
window.SkillSphere = {
  Storage,
  coursesData,
  getEnrolledCourses,
  isEnrolled,
  enrollCourse,
  getCourseProgress,
  updateCourseProgress,
  getUserName,
  setUserName,
  getCourseById,
  formatDate,
  generateId,
  showToast,
  openModal,
  closeModal
};
