const $ = (id) => document.getElementById(id);

// =====================================
// 1. MOBILE NAVIGATION
// =====================================

$('menuToggle').addEventListener('click', () => {
  $('mainNav').classList.toggle('open');
});

document.querySelectorAll('#mainNav a').forEach(link => {
  link.addEventListener('click', () => {
    $('mainNav').classList.remove('open');
  });
});

// =====================================
// 2. URL SAFETY CHECKER
// =====================================

$('checkUrl').addEventListener('click', () => {
  const raw = $('urlInput').value.trim();
  const box = $('urlResult');

  if (!raw) {
    showResult(box, 'Please enter a website address.', 'warn');
    return;
  }

  let url;

  try {
    url = new URL(raw.includes('://') ? raw : `https://${raw}`);

    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new Error('Invalid protocol');
    }
  } catch {
    showResult(box, 'Invalid website address. Please check it.', 'danger');
    return;
  }

  const host = url.hostname.toLowerCase();
  const flags = [];

  if (url.protocol !== 'https:') {
    flags.push('The website does not use HTTPS.');
  }

  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host)) {
    flags.push('The website uses a raw IP address.');
  }

  if (/(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|goo\.gl|shorturl\.at)$/i.test(host)) {
    flags.push('The address uses a URL-shortening service.');
  }

  if (host.includes('xn--')) {
    flags.push('The domain contains encoded characters.');
  }

  if (host.split('.').length > 4) {
    flags.push('The domain has several subdomain levels.');
  }

  if (url.username || url.password) {
    flags.push('The address contains confusing login information.');
  }

  if (flags.length > 0) {
    showResult(
      box,
      `<h3>Warning signs found</h3>
       <ul>${flags.map(f => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
       <p>Do not share passwords, OTPs or payment information without verifying the website.</p>
       <small>This checker cannot confirm whether a website is fraudulent.</small>`,
      'warn',
      true
    );
  } else {
    showResult(
      box,
      'No basic warning patterns were detected. This does not guarantee that the website is safe.',
      'good'
    );
  }
});

// =====================================
// 3. SMART MESSAGE SCAM CHECKER
// =====================================

$('checkMessage').addEventListener('click', () => {
  const message = $('messageInput').value.trim();
  const box = $('messageResult');

  if (!message) {
    showResult(box, 'Please paste a message to check.', 'warn');
    return;
  }

  const rules = [
    {
      pattern: /\b(otp|one time password|upi pin|cvv|password|bank details)\b/i,
      label: 'Sensitive information is mentioned',
      points: 3
    },
    {
      pattern: /\b(urgent|immediately|within \d+ minutes|account blocked|suspended|act now)\b/i,
      label: 'Urgency or account-threat language',
      points: 2
    },
    {
      pattern: /\b(prize|lottery|won|winner|free gift|cashback)\b/i,
      label: 'Unexpected prize or reward language',
      points: 1
    },
    {
      pattern: /\b(pay|payment|processing fee|registration fee|send money|transfer money)\b/i,
      label: 'Request for money or payment',
      points: 2
    },
    {
      pattern: /(https?:\/\/|www\.)/i,
      label: 'A website link is included',
      points: 1
    },
    {
      pattern: /\b(verify your account|click here|claim now|avoid suspension)\b/i,
      label: 'Suspicious action request',
      points: 2
    },
    {
      pattern: /\b(job offer|work from home|guaranteed income|easy money)\b/i,
      label: 'Unusual job or income promise',
      points: 1
    }
  ];

  const found = rules.filter(rule => rule.pattern.test(message));
  const score = found.reduce((total, rule) => total + rule.points, 0);

  let level;
  let advice;
  let type;

  if (score >= 4) {
    level = 'HIGH RISK INDICATORS';
    advice = 'Do not click links, transfer money or share personal information. Verify the sender independently.';
    type = 'danger';
  } else if (score >= 2) {
    level = 'MEDIUM RISK INDICATORS';
    advice = 'Be careful. Verify the message using an official contact method.';
    type = 'warn';
  } else {
    level = 'LOW RISK INDICATORS';
    advice = 'No strong warning combination was found. This does not prove the message is safe.';
    type = 'good';
  }

  const warningList = found.length
    ? found.map(rule => `<li>${escapeHtml(rule.label)}</li>`).join('')
    : '<li>No listed warning patterns were detected.</li>';

  const result = `
    <h3>${level}</h3>
    <p><strong>Warning score:</strong> ${score}</p>
    <strong>Analysis:</strong>
    <ul>${warningList}</ul>
    <p><strong>Safety recommendation:</strong> ${advice}</p>
    <small>Educational rule-based checker. It cannot confirm fraud and may make mistakes.</small>
  `;

  showResult(box, result, type, true);
});

// =====================================
// 4. CYBERSHIELD QUIZ QUESTION BANK
// =====================================

const questionBank = [
  {
    q: "Someone asks you to share your OTP. What should you do?",
    o: ["Share it", "Never share it", "Post it online"],
    a: 1,
    e: "Never share your OTP with anyone."
  },
  {
    q: "What does a UPI PIN do?",
    o: ["Authorises a payment", "Receives money", "Checks balance"],
    a: 0,
    e: "A UPI PIN is used to authorise payments."
  },
  {
    q: "You receive an unexpected prize link. What should you do?",
    o: ["Open it", "Forward it", "Avoid and verify it"],
    a: 2,
    e: "Unexpected prize links may be scams."
  },
  {
    q: "A recruiter asks for a registration fee. What should you do?",
    o: ["Pay immediately", "Verify the employer", "Share bank details"],
    a: 1,
    e: "Verify job offers and be cautious of upfront fees."
  },
  {
    q: "Which number is India's financial cyber fraud helpline?",
    o: ["100", "1930", "101"],
    a: 1,
    e: "1930 is India's helpline for reporting financial cyber fraud."
  },
  {
    q: "What should you do with an unexpected email attachment?",
    o: ["Open it", "Forward it", "Avoid opening it"],
    a: 2,
    e: "Unexpected attachments may contain harmful files."
  },
  {
    q: "What is phishing?",
    o: ["A type of online fraud", "A banking service", "A game"],
    a: 0,
    e: "Phishing tricks people into sharing sensitive information."
  },
  {
    q: "How should you create a password?",
    o: ["Use your name", "Use a strong unique password", "Use 123456"],
    a: 1,
    e: "Use strong, unique passwords for your accounts."
  },
  {
    q: "You receive an unknown bank KYC link.",
    o: ["Click immediately", "Enter your PIN", "Verify through official bank channels"],
    a: 2,
    e: "Contact your bank through its official website or number."
  },
  {
    q: "Should you share your screen with an unknown caller?",
    o: ["No", "Yes, always", "If they ask politely"],
    a: 0,
    e: "Unknown callers may misuse screen-sharing access."
  },
  {
    q: "What is the safest way to access online banking?",
    o: ["Unknown links", "Official bank app or website", "Links from strangers"],
    a: 1,
    e: "Use your bank's official app or website."
  },
  {
    q: "What should you do if you suspect financial cyber fraud?",
    o: ["Ignore it", "Wait several days", "Report promptly through 1930 or the official portal"],
    a: 2,
    e: "Report suspected financial cyber fraud promptly."
  },
  {
    q: "What is identity theft?",
    o: ["Misuse of someone's personal information", "Changing a profile photo", "Updating an app"],
    a: 0,
    e: "Identity theft involves misuse of another person's identity."
  },
  {
    q: "Why enable two-factor authentication?",
    o: ["To share passwords", "To add account security", "To remove passwords"],
    a: 1,
    e: "It adds another layer of account protection."
  },
  {
    q: "A stranger asks for bank details to send you money.",
    o: ["Share everything", "Share your OTP", "Never share sensitive credentials"],
    a: 2,
    e: "Never share OTPs, UPI PINs or passwords."
  },
  {
    q: "What should you check before clicking a website link?",
    o: ["The exact website address", "Only its colour", "The emojis"],
    a: 0,
    e: "Check the domain carefully before opening a link."
  },
  {
    q: "What can be a sign of a fake shopping website?",
    o: ["Official contact details", "Unrealistic discounts and suspicious payment requests", "A clear return policy"],
    a: 1,
    e: "Unrealistic offers can be a warning sign."
  },
  {
    q: "Should you install an app sent by an unknown person?",
    o: ["Yes", "If they insist", "No, verify the app first"],
    a: 2,
    e: "Install apps only from trusted sources."
  },
  {
    q: "A social media account unexpectedly asks for money.",
    o: ["Verify with the person separately", "Send immediately", "Share your PIN"],
    a: 0,
    e: "The account may be compromised. Verify through another channel."
  },
  {
    q: "Which information should never be shared with strangers?",
    o: ["Favourite colour", "OTP and UPI PIN", "Favourite subject"],
    a: 1,
    e: "Keep OTPs, UPI PINs and passwords private."
  }
];

// =====================================
// 5. RANDOM QUIZ AND RETAKE FUNCTION
// =====================================

let questions = [];
let quizSubmitted = false;

function startQuiz() {
  questions = [...questionBank]
    .sort(() => Math.random() - 0.5)
    .slice(0, 5);

  quizSubmitted = false;

  $('quizResult').innerHTML = '';
  $('quizResult').className = 'result';

  $('submitQuiz').textContent = 'Submit Answers';

  $('quizQuestions').innerHTML = questions.map((q, i) => `
    <div class="quiz-question">
      <p><strong>${i + 1}. ${escapeHtml(q.q)}</strong></p>

      ${q.o.map((option, j) => `
        <label>
          <input type="radio" name="q${i}" value="${j}">
          ${escapeHtml(option)}
        </label>
      `).join('')}

      <div id="explain${i}" class="small-note"></div>
    </div>
  `).join('');
}

$('submitQuiz').addEventListener('click', () => {

  // After submission, the same button becomes Retake Quiz.
  if (quizSubmitted) {
    startQuiz();
    return;
  }

  let score = 0;
  let answered = 0;

  questions.forEach((q, i) => {
    const selected = document.querySelector(
      `input[name="q${i}"]:checked`
    );

    if (selected) answered++;

    const correct = selected && Number(selected.value) === q.a;

    if (correct) score++;

    $(`explain${i}`).textContent =
      `${correct ? 'Correct! ' : 'Review: '}${q.e}`;
  });

  if (answered < questions.length) {
    showResult(
      $('quizResult'),
      `You answered ${answered} out of 5. Please answer all questions.`,
      'warn'
    );
    return;
  }

  quizSubmitted = true;

  const performance = score === 5
    ? 'Excellent!'
    : score >= 3
      ? 'Good effort!'
      : 'Keep learning!';

  showResult(
    $('quizResult'),
    `Your score: <strong>${score}/5</strong><p>${performance}</p>
     <p>You can now retake the quiz with five new random questions.</p>`,
    score >= 3 ? 'good' : 'warn',
    true
  );

  $('submitQuiz').textContent = 'Retake Quiz';
});

// Start the first quiz automatically.
startQuiz();

// =====================================
// 6. COMMON RESULT AND HTML FUNCTIONS
// =====================================

function showResult(element, html, type, allowHtml = false) {
  element.className = `result ${type}`;

  if (allowHtml) {
    element.innerHTML = html;
  } else {
    element.textContent = html;
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[ch]);
}

// =====================================
// 7. PROGRESSIVE WEB APP SERVICE WORKER
// =====================================

if (
  'serviceWorker' in navigator &&
  (
    location.protocol === 'https:' ||
    location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1'
  )
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./service-worker.js')
      .catch(error => console.log('Service worker registration failed:', error));
  });
}