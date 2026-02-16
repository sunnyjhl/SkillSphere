/* ========================================
   SkillSphere - Dashboard JavaScript
   ======================================== */

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
  initDashboard();
});

// Initialize dashboard
function initDashboard() {
  loadUserData();
  renderStats();
  renderProgressChart();
  renderEnrolledCourses();
  renderRecentActivity();
  renderAchievements();
}

// Load user data
function loadUserData() {
  const userName = getUserName();
  const welcomeElement = document.getElementById('welcome-name');
  if (welcomeElement) {
    welcomeElement.textContent = userName;
  }
  
  // Update date
  const dateElement = document.getElementById('current-date');
  if (dateElement) {
    dateElement.textContent = new Date().toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  }
}

// Render stats
function renderStats() {
  const enrolledCourses = getEnrolledCourses();
  const courseProgress = Storage.get('courseProgress', {});
  
  // Calculate completed courses
  let completedCourses = 0;
  let totalProgress = 0;
  
  enrolledCourses.forEach(courseId => {
    if (courseProgress[courseId]) {
      if (courseProgress[courseId].percentage === 100) {
        completedCourses++;
      }
      totalProgress += courseProgress[courseId].percentage;
    }
  });
  
  // Calculate average progress
  const averageProgress = enrolledCourses.length > 0 ? Math.round(totalProgress / enrolledCourses.length) : 0;
  
  // Get certificates
  const certificates = Storage.get('certificates', []);
  
  // Get total learning hours (estimated)
  const totalHours = enrolledCourses.length * 5; // Rough estimate
  
  // Update stats in DOM
  updateStatValue('enrolled-courses-count', enrolledCourses.length);
  updateStatValue('completed-courses-count', completedCourses);
  updateStatValue('certificates-count', certificates.length);
  updateStatValue('learning-hours-count', totalHours);
  updateStatValue('average-progress', averageProgress + '%');
}

// Update stat value with animation
function updateStatValue(elementId, value) {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = value;
  }
}

// Render progress chart
function renderProgressChart() {
  const chartCanvas = document.getElementById('progress-chart');
  if (!chartCanvas) return;
  
  // Get course progress data
  const enrolledCourses = getEnrolledCourses();
  const courseProgress = Storage.get('courseProgress', {});
  
  // Prepare data for chart
  const labels = [];
  const progressData = [];
  
  enrolledCourses.forEach(courseId => {
    const course = getCourseById(courseId);
    if (course && courseProgress[courseId]) {
      labels.push(course.title.substring(0, 15) + '...');
      progressData.push(courseProgress[courseId].percentage);
    }
  });
  
  // If no data, show empty state
  if (labels.length === 0) {
    labels.push('No courses yet');
    progressData.push(0);
  }
  
  // Create chart
  const ctx = chartCanvas.getContext('2d');
  
  // Destroy existing chart if any
  if (window.progressChart) {
    window.progressChart.destroy();
  }
  
  window.progressChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Course Progress (%)',
        data: progressData,
        backgroundColor: [
          'rgba(99, 102, 241, 0.8)',
          'rgba(236, 72, 153, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(6, 182, 212, 0.8)',
          'rgba(239, 68, 68, 0.8)'
        ],
        borderColor: [
          'rgb(99, 102, 241)',
          'rgb(236, 72, 153)',
          'rgb(16, 185, 129)',
          'rgb(245, 158, 11)',
          'rgb(6, 182, 212)',
          'rgb(239, 68, 68)'
        ],
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleFont: {
            size: 14,
            weight: 'bold'
          },
          bodyFont: {
            size: 13
          },
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: function(context) {
              return `Progress: ${context.raw}%`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: {
            callback: function(value) {
              return value + '%';
            },
            font: {
              size: 12
            }
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          }
        },
        x: {
          ticks: {
            font: {
              size: 11
            }
          },
          grid: {
            display: false
          }
        }
      }
    }
  });
}

// Render enrolled courses
function renderEnrolledCourses() {
  const container = document.getElementById('enrolled-courses-list');
  if (!container) return;
  
  const enrolledCourses = getEnrolledCourses();
  const courseProgress = Storage.get('courseProgress', {});
  
  if (enrolledCourses.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="text-align: center; padding: 2rem;">
        <i class="fas fa-book-open" style="font-size: 3rem; color: var(--text-tertiary); margin-bottom: 1rem;"></i>
        <h4>No courses enrolled yet</h4>
        <p>Start learning by enrolling in a course</p>
        <a href="courses.html" class="btn btn-primary">Browse Courses</a>
      </div>
    `;
    return;
  }
  
  let html = '';
  
  enrolledCourses.forEach(courseId => {
    const course = getCourseById(courseId);
    if (course) {
      const progress = courseProgress[courseId] || { percentage: 0 };
      
      html += `
        <div class="enrolled-course-item">
          <img src="${course.image}" alt="${course.title}" class="enrolled-course-image">
          <div class="enrolled-course-info">
            <h4>${course.title}</h4>
            <div class="progress" style="margin-top: 0.5rem;">
              <div class="progress-bar" style="width: ${progress.percentage}%;"></div>
            </div>
            <span class="enrolled-course-progress">${progress.percentage}% Complete</span>
          </div>
          <a href="course-detail.html?id=${courseId}" class="btn btn-sm btn-secondary">Continue</a>
        </div>
      `;
    }
  });
  
  container.innerHTML = html;
}

// Render recent activity
function renderRecentActivity() {
  const container = document.getElementById('recent-activity');
  if (!container) return;
  
  const courseProgress = Storage.get('courseProgress', {});
  const activities = [];
  
  // Collect activities from progress
  Object.keys(courseProgress).forEach(courseId => {
    const course = getCourseById(courseId);
    const progress = courseProgress[courseId];
    
    if (progress.lastAccessed) {
      activities.push({
        type: progress.percentage === 100 ? 'completed' : 'progress',
        title: progress.percentage === 100 ? `Completed ${course.title}` : `Continued learning ${course.title}`,
        time: progress.lastAccessed,
        icon: progress.percentage === 100 ? 'fa-check-circle' : 'fa-play-circle',
        color: progress.percentage === 100 ? 'var(--success-color)' : 'var(--primary-color)'
      });
    }
  });
  
  // Add enrollment activities
  const enrolledCourses = getEnrolledCourses();
  enrolledCourses.forEach(courseId => {
    const course = getCourseById(courseId);
    activities.push({
      type: 'enrolled',
      title: `Enrolled in ${course.title}`,
      time: 'Today',
      icon: 'fa-user-plus',
      color: 'var(--warning-color)'
    });
  });
  
  // Sort by time (most recent first)
  activities.sort((a, b) => new Date(b.time) - new Date(a.time));
  
  // Take only first 5 activities
  const recentActivities = activities.slice(0, 5);
  
  if (recentActivities.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 2rem; color: var(--text-tertiary);">
        <i class="fas fa-clock" style="font-size: 2rem; margin-bottom: 0.5rem;"></i>
        <p>No recent activity</p>
      </div>
    `;
    return;
  }
  
  let html = '';
  
  recentActivities.forEach(activity => {
    html += `
      <div class="activity-item">
        <div class="activity-icon" style="background: ${activity.color}20; color: ${activity.color};">
          <i class="fas ${activity.icon}"></i>
        </div>
        <div class="activity-content">
          <h4>${activity.title}</h4>
          <p>${activity.time}</p>
        </div>
      </div>
    `;
  });
  
  container.innerHTML = html;
}

// Render achievements
function renderAchievements() {
  const container = document.getElementById('achievements-container');
  if (!container) return;
  
  const enrolledCourses = getEnrolledCourses();
  const courseProgress = Storage.get('courseProgress', {});
  const certificates = Storage.get('certificates', []);
  
  const achievements = [
    {
      id: 'first-course',
      title: 'First Steps',
      description: 'Enroll in your first course',
      icon: 'fa-graduation-cap',
      earned: enrolledCourses.length >= 1
    },
    {
      id: 'three-courses',
      title: 'Explorer',
      description: 'Enroll in 3 courses',
      icon: 'fa-globe',
      earned: enrolledCourses.length >= 3
    },
    {
      id: 'first-completion',
      title: 'Course Complete',
      description: 'Complete your first course',
      icon: 'fa-trophy',
      earned: Object.values(courseProgress).some(p => p.percentage === 100)
    },
    {
      id: 'five-completion',
      title: 'Dedicated Learner',
      description: 'Complete 5 courses',
      icon: 'fa-medal',
      earned: Object.values(courseProgress).filter(p => p.percentage === 100).length >= 5
    },
    {
      id: 'first-certificate',
      title: 'Certified',
      description: 'Earn your first certificate',
      icon: 'fa-certificate',
      earned: certificates.length >= 1
    },
    {
      id: 'five-certificates',
      title: 'Expert',
      description: 'Earn 5 certificates',
      icon: 'fa-star',
      earned: certificates.length >= 5
    }
  ];
  
  let html = '';
  
  achievements.forEach(achievement => {
    html += `
      <div class="achievement-item ${achievement.earned ? 'earned' : 'locked'}" title="${achievement.description}">
        <div class="achievement-icon">
          <i class="fas ${achievement.icon}"></i>
        </div>
        <div class="achievement-info">
          <h4>${achievement.title}</h4>
          <p>${achievement.description}</p>
        </div>
      </div>
    `;
  });
  
  container.innerHTML = html;
}

// Render line chart for progress over time
function renderProgressOverTimeChart() {
  const chartCanvas = document.getElementById('progress-over-time-chart');
  if (!chartCanvas) return;
  
  // Generate sample data for progress over time
  const labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
  const data = [15, 35, 55, 75];
  
  const ctx = chartCanvas.getContext('2d');
  
  if (window.progressOverTimeChart) {
    window.progressOverTimeChart.destroy();
  }
  
  window.progressOverTimeChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Overall Progress',
        data: data,
        fill: true,
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        borderColor: 'rgb(99, 102, 241)',
        borderWidth: 3,
        tension: 0.4,
        pointBackgroundColor: 'rgb(99, 102, 241)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: {
            callback: function(value) {
              return value + '%';
            }
          }
        }
      }
    }
  });
}
