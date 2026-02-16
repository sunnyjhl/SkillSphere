/* ========================================
   SkillSphere - Certificate JavaScript
   ======================================== */

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
  initCertificate();
});

// Initialize certificate page
function initCertificate() {
  // Get course ID from URL
  const urlParams = new URLSearchParams(window.location.search);
  const courseId = urlParams.get('course');
  
  if (!courseId) {
    showNoCourseSelected();
    return;
  }
  
  const course = getCourseById(courseId);
  if (!course) {
    window.location.href = 'courses.html';
    return;
  }
  
  // Check if user has passed the quiz
  const results = Storage.get('quizResults', {});
  const quizResult = results[courseId];
  
  if (!quizResult || quizResult.score < 70) {
    showNotQualified();
    return;
  }
  
  renderCertificate(course, quizResult);
}

// Show when no course is selected
function showNoCourseSelected() {
  const container = document.getElementById('certificate-container');
  if (container) {
    container.innerHTML = `
      <div class="text-center" style="padding: 4rem 2rem;">
        <i class="fas fa-exclamation-circle" style="font-size: 4rem; color: var(--warning-color); margin-bottom: 1.5rem;"></i>
        <h2>No Course Selected</h2>
        <p>Please select a course to view its certificate.</p>
        <a href="courses.html" class="btn btn-primary mt-4">Browse Courses</a>
      </div>
    `;
  }
}

// Show when not qualified for certificate
function showNotQualified() {
  const container = document.getElementById('certificate-container');
  if (container) {
    container.innerHTML = `
      <div class="text-center" style="padding: 4rem 2rem;">
        <i class="fas fa-times-circle" style="font-size: 4rem; color: var(--danger-color); margin-bottom: 1.5rem;"></i>
        <h2>Certificate Not Available</h2>
        <p>You need to pass the course quiz with 70% or higher to earn the certificate.</p>
        <a href="courses.html" class="btn btn-primary mt-4">Browse Courses</a>
        <a href="dashboard.html" class="btn btn-secondary mt-4">Go to Dashboard</a>
      </div>
    `;
  }
}

// Render certificate
function renderCertificate(course, quizResult) {
  const userName = getUserName();
  const certificateId = generateCertificateId();
  const completionDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  // Update certificate elements
  const nameElement = document.getElementById('certificate-name');
  const courseElement = document.getElementById('certificate-course');
  const dateElement = document.getElementById('certificate-date');
  const idElement = document.getElementById('certificate-id');
  const scoreElement = document.getElementById('certificate-score');
  
  if (nameElement) nameElement.textContent = userName;
  if (courseElement) courseElement.textContent = course.title;
  if (dateElement) dateElement.textContent = completionDate;
  if (idElement) idElement.textContent = `Certificate ID: ${certificateId}`;
  if (scoreElement) scoreElement.textContent = `Score: ${quizResult.score}%`;
  
  // Generate unique certificate ID and save
  saveCertificateData(course.id, certificateId);
}

// Generate certificate ID
function generateCertificateId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = 'SS-';
  
  for (let i = 0; i < 8; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return id;
}

// Save certificate data
function saveCertificateData(courseId, certificateId) {
  const certificates = Storage.get('certificateData', {});
  
  certificates[courseId] = {
    certificateId: certificateId,
    issuedDate: new Date().toISOString(),
    userName: getUserName()
  };
  
  Storage.set('certificateData', certificates);
}

// Print certificate
function printCertificate() {
  window.print();
}

// Download certificate as PDF (simulated)
function downloadCertificate() {
  showToast('Preparing certificate for download...', 'info');
  
  // In a real application, this would generate a PDF
  // For now, we'll just open the print dialog
  setTimeout(() => {
    window.print();
  }, 1000);
}

// Share certificate (simulated)
function shareCertificate() {
  const courseId = new URLSearchParams(window.location.search).get('course');
  const course = getCourseById(courseId);
  const userName = getUserName();
  
  const shareText = `I just completed "${course.title}" on SkillSphere! 🎉`;
  
  // Copy to clipboard
  navigator.clipboard.writeText(shareText).then(() => {
    showToast('Certificate shared! Link copied to clipboard.', 'success');
  }).catch(() => {
    showToast('Could not copy to clipboard.', 'error');
  });
}

// Make functions available globally
window.printCertificate = printCertificate;
window.downloadCertificate = downloadCertificate;
window.shareCertificate = shareCertificate;
