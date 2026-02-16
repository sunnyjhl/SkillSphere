/* ========================================
   SkillSphere - Quiz JavaScript
   ======================================== */

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
  initQuiz();
});

// Quiz state
let quizState = {
  courseId: null,
  questions: [],
  currentQuestion: 0,
  answers: [],
  score: 0,
  timeLeft: 0,
  timerInterval: null,
  isComplete: false
};

// Quiz questions database
const quizQuestions = {
  'web-development': [
    {
      question: 'What does HTML stand for?',
      options: [
        'Hyper Text Markup Language',
        'High Tech Modern Language',
        'Home Tool Markup Language',
        'Hyperlinks and Text Markup Language'
      ],
      correct: 0
    },
    {
      question: 'Which CSS property is used to change the text color?',
      options: [
        'text-color',
        'font-color',
        'color',
        'text-style'
      ],
      correct: 2
    },
    {
      question: 'What is the correct way to declare a variable in JavaScript?',
      options: [
        'variable x = 5',
        'var x = 5',
        'x = 5',
        'let x = 5;'
      ],
      correct: 1
    },
    {
      question: 'Which HTML tag is used for the largest heading?',
      options: [
        '<h6>',
        '<heading>',
        '<h1>',
        '<head>'
      ],
      correct: 2
    },
    {
      question: 'What does CSS stand for?',
      options: [
        'Creative Style Sheets',
        'Computer Style Sheets',
        'Cascading Style Sheets',
        'Colorful Style Sheets'
      ],
      correct: 2
    },
    {
      question: 'Which JavaScript method is used to select an element by its ID?',
      options: [
        'document.querySelector()',
        'document.getElementById()',
        'document.getElement()',
        'document.selectById()'
      ],
      correct: 1
    },
    {
      question: 'What is the correct HTML element for inserting a line break?',
      options: [
        '<break>',
        '<br>',
        '<lb>',
        '<newline>'
      ],
      correct: 1
    },
    {
      question: 'Which CSS property controls the text size?',
      options: [
        'text-size',
        'font-size',
        'text-style',
        'font-style'
      ],
      correct: 1
    },
    {
      question: 'What is the result of 2 + "2" in JavaScript?',
      options: [
        '4',
        '22',
        'NaN',
        'Error'
      ],
      correct: 1
    },
    {
      question: 'Which HTML attribute is used to define inline styles?',
      options: [
        'class',
        'style',
        'font',
        'styles'
      ],
      correct: 1
    }
  ],
  'data-science': [
    {
      question: 'What is Pandas primarily used for in Python?',
      options: [
        'Machine Learning',
        'Data Manipulation and Analysis',
        'Web Development',
        'Game Development'
      ],
      correct: 1
    },
    {
      question: 'Which library is used for data visualization in Python?',
      options: [
        'NumPy',
        'Pandas',
        'Matplotlib',
        'Scikit-learn'
      ],
      correct: 2
    },
    {
      question: 'What does NumPy stand for?',
      options: [
        'Number Python',
        'Numerical Python',
        'Numeric Python',
        'Num Python'
      ],
      correct: 1
    },
    {
      question: 'Which method is used to read a CSV file in Pandas?',
      options: [
        'read_csv()',
        'load_csv()',
        'open_csv()',
        'import_csv()'
      ],
      correct: 0
    },
    {
      question: 'What is a DataFrame in Pandas?',
      options: [
        'A single column of data',
        'A 2-dimensional labeled data structure',
        'A function',
        'A visualization'
      ],
      correct: 1
    },
    {
      question: 'Which Python library is specifically for machine learning?',
      options: [
        'Matplotlib',
        'Seaborn',
        'Scikit-learn',
        'Flask'
      ],
      correct: 2
    },
    {
      question: 'What is the purpose of the describe() method in Pandas?',
      options: [
        'To delete data',
        'To generate descriptive statistics',
        'To plot data',
        'To export data'
      ],
      correct: 1
    },
    {
      question: 'Which data type does a Series contain in Pandas?',
      options: [
        'Multiple columns',
        'Only numbers',
        'One-dimensional array',
        'Dictionary'
      ],
      correct: 2
    },
    {
      question: 'What is the output of type(pd.DataFrame())?',
      options: [
        '<class \'dict\'>',
        '<class \'list\'>',
        '<class \'pandas.core.frame.DataFrame\'>',
        '<class \'tuple\'>'
      ],
      correct: 2
    },
    {
      question: 'Which function is used to check for missing values in Pandas?',
      options: [
        'isnull()',
        'check_null()',
        'missing()',
        'find_na()'
      ],
      correct: 0
    }
  ],
  'default': [
    {
      question: 'What is the primary purpose of this course?',
      options: [
        'To learn programming basics',
        'To gain practical skills',
        'To prepare for certification',
        'All of the above'
      ],
      correct: 3
    },
    {
      question: 'Which of the following is a best practice in learning?',
      options: [
        'Procrastinating',
        'Consistent practice',
        'Skipping exercises',
        'Only watching videos'
      ],
      correct: 1
    },
    {
      question: 'What should you do when you encounter a difficult topic?',
      options: [
        'Give up',
        'Skip it',
        'Review and practice more',
        'Complain about it'
      ],
      correct: 2
    },
    {
      question: 'How should you approach hands-on exercises?',
      options: [
        'Skip them',
        'Only watch the solutions',
        'Practice along with the instructor',
        'Read about them only'
      ],
      correct: 2
    },
    {
      question: 'What is the best way to retain knowledge?',
      options: [
        'Reading once',
        'Teaching others',
        'Only taking notes',
        'Watching videos passively'
      ],
      correct: 1
    }
  ]
};

// Initialize quiz
function initQuiz() {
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
  
  // Check if enrolled
  if (!isEnrolled(courseId)) {
    showNotEnrolled(courseId);
    return;
  }
  
  quizState.courseId = courseId;
  quizState.questions = getQuestionsForCourse(courseId);
  
  if (quizState.questions.length === 0) {
    showNoQuestions();
    return;
  }
  
  // Load previous quiz if exists
  loadQuizProgress();
  
  renderQuiz();
  startTimer();
}

// Get questions for course
function getQuestionsForCourse(courseId) {
  return quizQuestions[courseId] || quizQuestions['default'];
}

// Show when no course is selected
function showNoCourseSelected() {
  const container = document.getElementById('quiz-container');
  if (container) {
    container.innerHTML = `
      <div class="quiz-result">
        <i class="fas fa-exclamation-circle" style="font-size: 4rem; color: var(--warning-color); margin-bottom: 1.5rem;"></i>
        <h2>No Course Selected</h2>
        <p>Please select a course to take its quiz.</p>
        <a href="courses.html" class="btn btn-primary">Browse Courses</a>
      </div>
    `;
  }
}

// Show when not enrolled
function showNotEnrolled(courseId) {
  const container = document.getElementById('quiz-container');
  if (container) {
    const course = getCourseById(courseId);
    container.innerHTML = `
      <div class="quiz-result">
        <i class="fas fa-lock" style="font-size: 4rem; color: var(--danger-color); margin-bottom: 1.5rem;"></i>
        <h2>Course Not Enrolled</h2>
        <p>You need to enroll in ${course ? course.title : 'this course'} to take the quiz.</p>
        <a href="course-detail.html?id=${courseId}" class="btn btn-primary">Enroll Now</a>
      </div>
    `;
  }
}

// Show no questions available
function showNoQuestions() {
  const container = document.getElementById('quiz-container');
  if (container) {
    container.innerHTML = `
      <div class="quiz-result">
        <i class="fas fa-question-circle" style="font-size: 4rem; color: var(--text-tertiary); margin-bottom: 1.5rem;"></i>
        <h2>No Quiz Available</h2>
        <p>Quiz questions are not available for this course yet.</p>
        <a href="dashboard.html" class="btn btn-primary">Go to Dashboard</a>
      </div>
    `;
  }
}

// Load quiz progress
function loadQuizProgress() {
  const savedProgress = Storage.get(`quiz-progress-${quizState.courseId}`);
  if (savedProgress && !savedProgress.isComplete) {
    // Resume from saved progress
    quizState.currentQuestion = savedProgress.currentQuestion || 0;
    quizState.answers = savedProgress.answers || [];
    quizState.timeLeft = savedProgress.timeLeft || quizState.questions.length * 60;
  } else {
    // Start fresh
    quizState.timeLeft = quizState.questions.length * 60; // 60 seconds per question
  }
}

// Render quiz
function renderQuiz() {
  renderQuestion();
  renderProgress();
  renderTimer();
}

// Render current question
function renderQuestion() {
  const questionContainer = document.getElementById('quiz-question');
  if (!questionContainer) return;
  
  const question = quizState.questions[quizState.currentQuestion];
  
  let html = `
    <h3>Question ${quizState.currentQuestion + 1} of ${quizState.questions.length}</h3>
    <p class="quiz-question-text">${question.question}</p>
    <div class="quiz-options">
  `;
  
  question.options.forEach((option, index) => {
    const isSelected = quizState.answers[quizState.currentQuestion] === index;
    html += `
      <div class="quiz-option ${isSelected ? 'selected' : ''}" data-index="${index}" onclick="selectOption(${index})">
        <span class="quiz-option-marker">${String.fromCharCode(65 + index)}</span>
        <span>${option}</span>
      </div>
    `;
  });
  
  html += '</div>';
  
  questionContainer.innerHTML = html;
}

// Render progress
function renderProgress() {
  const progressContainer = document.getElementById('quiz-progress');
  const progressText = document.getElementById('quiz-progress-text');
  
  if (progressContainer) {
    const percentage = ((quizState.currentQuestion + 1) / quizState.questions.length) * 100;
    progressContainer.style.width = percentage + '%';
  }
  
  if (progressText) {
    progressText.textContent = `Question ${quizState.currentQuestion + 1} of ${quizState.questions.length}`;
  }
}

// Render timer
function renderTimer() {
  const timerContainer = document.getElementById('quiz-timer');
  if (!timerContainer) return;
  
  const minutes = Math.floor(quizState.timeLeft / 60);
  const seconds = quizState.timeLeft % 60;
  
  timerContainer.innerHTML = `
    <i class="fas fa-clock"></i>
    <span>${minutes}:${seconds.toString().padStart(2, '0')}</span>
  `;
  
  // Change color when time is running low
  if (quizState.timeLeft <= 60) {
    timerContainer.style.color = 'var(--danger-color)';
    timerContainer.style.animation = 'pulse 1s infinite';
  }
}

// Start timer
function startTimer() {
  if (quizState.timerInterval) {
    clearInterval(quizState.timerInterval);
  }
  
  quizState.timerInterval = setInterval(() => {
    quizState.timeLeft--;
    
    renderTimer();
    
    if (quizState.timeLeft <= 0) {
      finishQuiz();
    }
    
    // Save progress periodically
    saveQuizProgress();
  }, 1000);
}

// Select option
function selectOption(optionIndex) {
  if (quizState.isComplete) return;
  
  quizState.answers[quizState.currentQuestion] = optionIndex;
  
  // Update UI
  const options = document.querySelectorAll('.quiz-option');
  options.forEach((option, index) => {
    if (index === optionIndex) {
      option.classList.add('selected');
    } else {
      option.classList.remove('selected');
    }
  });
  
  // Save progress
  saveQuizProgress();
}

// Next question
function nextQuestion() {
  if (quizState.currentQuestion < quizState.questions.length - 1) {
    quizState.currentQuestion++;
    renderQuiz();
  } else {
    finishQuiz();
  }
}

// Previous question
function previousQuestion() {
  if (quizState.currentQuestion > 0) {
    quizState.currentQuestion--;
    renderQuiz();
  }
}

// Finish quiz
function finishQuiz() {
  clearInterval(quizState.timerInterval);
  quizState.isComplete = true;
  
  // Calculate score
  let correct = 0;
  quizState.questions.forEach((question, index) => {
    if (quizState.answers[index] === question.correct) {
      correct++;
    }
  });
  
  quizState.score = Math.round((correct / quizState.questions.length) * 100);
  
  // Save result
  saveQuizResult();
  
  // Show results
  showResults();
}

// Save quiz progress
function saveQuizProgress() {
  Storage.set(`quiz-progress-${quizState.courseId}`, {
    currentQuestion: quizState.currentQuestion,
    answers: quizState.answers,
    timeLeft: quizState.timeLeft,
    isComplete: false
  });
}

// Save quiz result
function saveQuizResult() {
  const results = Storage.get('quizResults', {});
  
  results[quizState.courseId] = {
    score: quizState.score,
    attempts: (results[quizState.courseId]?.attempts || 0) + 1,
    lastAttempt: new Date().toISOString().split('T')[0],
    totalQuestions: quizState.questions.length,
    correctAnswers: quizState.questions.filter((q, i) => quizState.answers[i] === q.correct).length
  };
  
  Storage.set('quizResults', results);
  
  // Clear saved progress
  Storage.remove(`quiz-progress-${quizState.courseId}`);
  
  // Check if passed (70% or higher)
  if (quizState.score >= 70) {
    // Generate certificate
    generateCertificate();
  }
}

// Generate certificate
function generateCertificate() {
  const certificates = Storage.get('certificates', []);
  const course = getCourseById(quizState.courseId);
  
  if (!certificates.includes(quizState.courseId)) {
    certificates.push(quizState.courseId);
    Storage.set('certificates', certificates);
  }
}

// Show results
function showResults() {
  const container = document.getElementById('quiz-container');
  if (!container) return;
  
  const passed = quizState.score >= 70;
  const correct = quizState.questions.filter((q, i) => quizState.answers[i] === q.correct).length;
  
  container.innerHTML = `
    <div class="quiz-result">
      <div class="quiz-score-circle" style="background: ${passed ? 'var(--gradient-success)' : 'var(--gradient-secondary)'};">
        ${quizState.score}%
      </div>
      <h2>${passed ? 'Congratulations!' : 'Keep Learning!'}</h2>
      <p class="quiz-result-message">
        You got ${correct} out of ${quizState.questions.length} questions correct.
        ${passed ? 'You have passed the quiz!' : 'You need 70% to pass. Try again!'}
      </p>
      <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
        ${passed ? `<a href="certificate.html?course=${quizState.courseId}" class="btn btn-success">View Certificate</a>` : ''}
        <button class="btn btn-primary" onclick="retryQuiz()">Try Again</button>
        <a href="dashboard.html" class="btn btn-secondary">Go to Dashboard</a>
      </div>
    </div>
  `;
}

// Retry quiz
function retryQuiz() {
  // Reset state
  quizState.currentQuestion = 0;
  quizState.answers = [];
  quizState.score = 0;
  quizState.isComplete = false;
  quizState.timeLeft = quizState.questions.length * 60;
  
  // Clear saved progress
  Storage.remove(`quiz-progress-${quizState.courseId}`);
  
  // Re-render quiz
  renderQuiz();
  startTimer();
}

// Make functions available globally
window.selectOption = selectOption;
window.nextQuestion = nextQuestion;
window.previousQuestion = previousQuestion;
window.finishQuiz = finishQuiz;
window.retryQuiz = retryQuiz;
