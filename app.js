/* =========================================
   CotaFácil JCB — Application Logic
   ========================================= */

// --- State ---
let currentStep = 0;
let prefix = ''; // LB or LI
let answers = {};

// --- Cota Descriptions ---
const COTAS = {
  AC: {
    name: 'AC — Ampla Concorrência',
    desc: 'Você concorre pela Ampla Concorrência, sem reserva de vagas por cotas.'
  },
  LB_EP: {
    name: 'LB_EP — Escola Pública / Renda ≤ 1 SM',
    desc: 'Candidato de escola pública com renda familiar per capita ≤ 1 salário mínimo, sem declaração PPI/Quilombola ou PcD.'
  },
  LB_PPI: {
    name: 'LB_PPI — Preto, Pardo ou Indígena / Renda ≤ 1 SM',
    desc: 'Candidato de escola pública, autodeclarado preto, pardo ou indígena, com renda familiar per capita ≤ 1 salário mínimo.'
  },
  LB_Q: {
    name: 'LB_Q — Quilombola / Renda ≤ 1 SM',
    desc: 'Candidato de escola pública, autodeclarado quilombola, com renda familiar per capita ≤ 1 salário mínimo.'
  },
  LB_PCD: {
    name: 'LB_PCD — Pessoa com Deficiência / Renda ≤ 1 SM',
    desc: 'Candidato de escola pública, pessoa com deficiência, com renda familiar per capita ≤ 1 salário mínimo.'
  },
  LI_EP: {
    name: 'LI_EP — Escola Pública / Renda > 1 SM',
    desc: 'Candidato de escola pública com renda familiar per capita acima de 1 salário mínimo, sem declaração PPI/Quilombola ou PcD.'
  },
  LI_PPI: {
    name: 'LI_PPI — Preto, Pardo ou Indígena / Renda > 1 SM',
    desc: 'Candidato de escola pública, autodeclarado preto, pardo ou indígena, com renda familiar per capita acima de 1 salário mínimo.'
  },
  LI_Q: {
    name: 'LI_Q — Quilombola / Renda > 1 SM',
    desc: 'Candidato de escola pública, autodeclarado quilombola, com renda familiar per capita acima de 1 salário mínimo.'
  },
  LI_PCD: {
    name: 'LI_PCD — Pessoa com Deficiência / Renda > 1 SM',
    desc: 'Candidato de escola pública, pessoa com deficiência, com renda familiar per capita acima de 1 salário mínimo.'
  },
};

// --- Questions Flow ---
const QUESTIONS = [
  {
    id: 'escola_publica',
    number: '01',
    text: 'Você estudou todo o ensino fundamental/médio em escola pública?',
    hint: 'Considere toda a sua trajetória escolar, do início ao fim.',
    totalSteps: 4,
    currentStep: 1,
    type: 'yesno',
  },
  {
    id: 'renda',
    number: '02',
    text: 'A renda mensal por pessoa da sua família é menor ou igual a 1 salário mínimo (R$ 1.518,00)?',
    hint: 'Some toda a renda bruta da família e divida pelo número de pessoas que moram na sua casa.',
    totalSteps: 4,
    currentStep: 2,
    type: 'yesno',
  },
  {
    id: 'etnia',
    number: '03',
    text: 'Você se declara preto, pardo, quilombola ou indígena?',
    hint: 'Autodeclaração conforme critérios do edital do vestibular.',
    totalSteps: 4,
    currentStep: 3,
    type: 'yesno',
  },
  {
    id: 'etnia_tipo',
    number: '03b',
    text: 'Qual a sua autodeclaração?',
    hint: 'Selecione a opção que melhor representa sua identidade.',
    totalSteps: 4,
    currentStep: 3,
    type: 'options',
    options: [
      { label: 'Preto, Pardo ou Indígena', value: 'PPI' },
      { label: 'Quilombola', value: 'Q' },
    ],
  },
  {
    id: 'pcd',
    number: '04',
    text: 'Você é pessoa com deficiência (PcD)?',
    hint: 'Deficiência física, auditiva, visual, intelectual ou múltipla.',
    totalSteps: 4,
    currentStep: 4,
    type: 'yesno',
  },
];

// --- DOM Elements ---
function $(id) { return document.getElementById(id); }

const screens = {
  welcome: $('screen-welcome'),
  question: $('screen-question'),
  result: $('screen-result'),
};

// --- Screen Transitions ---
function showScreen(screenName) {
  Object.values(screens).forEach(s => {
    if (s.classList.contains('active')) {
      s.classList.add('screen-exit');
      setTimeout(() => {
        s.classList.remove('active', 'screen-exit');
      }, 300);
    }
  });

  setTimeout(() => {
    screens[screenName].classList.add('active');
  }, 320);
}

// --- Quiz Logic ---
function startQuiz() {
  currentStep = 0;
  prefix = '';
  answers = {};
  showScreen('question');
  setTimeout(() => renderQuestion(0), 350);
}

function renderQuestion(index) {
  const q = QUESTIONS[index];
  $('question-number').textContent = q.number;
  $('question-text').textContent = q.text;
  $('question-hint').textContent = q.hint;

  // Progress
  const progress = (q.currentStep / q.totalSteps) * 100;
  $('progress-bar').style.width = progress + '%';
  $('step-indicator').textContent = `Etapa ${q.currentStep} de ${q.totalSteps}`;

  // Buttons
  const container = $('buttons-container');
  container.innerHTML = '';

  if (q.type === 'yesno') {
    const yesBtn = createButton('✓  SIM', 'btn btn-yes', () => handleAnswer(q.id, true));
    const noBtn = createButton('✗  NÃO', 'btn btn-no', () => handleAnswer(q.id, false));
    container.appendChild(yesBtn);
    container.appendChild(noBtn);
  } else if (q.type === 'options') {
    q.options.forEach(opt => {
      const btn = createButton(opt.label, 'btn btn-option', () => handleAnswer(q.id, opt.value));
      container.appendChild(btn);
    });
  }

  // Re-trigger animation
  const card = $('question-card');
  card.style.animation = 'none';
  card.offsetHeight; // force reflow
  card.style.animation = 'fadeSlideIn 0.4s var(--ease-out) both';
}

function createButton(text, className, onClick) {
  const btn = document.createElement('button');
  btn.textContent = text;
  btn.className = className;
  btn.addEventListener('click', onClick);
  return btn;
}

function handleAnswer(questionId, answer) {
  answers[questionId] = answer;

  switch (questionId) {
    case 'escola_publica':
      if (!answer) {
        showResult('AC');
      } else {
        currentStep = 1; // renda
        renderQuestion(currentStep);
      }
      break;

    case 'renda':
      prefix = answer ? 'LB' : 'LI';
      currentStep = 2; // etnia
      renderQuestion(currentStep);
      break;

    case 'etnia':
      if (answer) {
        currentStep = 3; // etnia_tipo
        renderQuestion(currentStep);
      } else {
        currentStep = 4; // pcd
        renderQuestion(currentStep);
      }
      break;

    case 'etnia_tipo':
      showResult(prefix + '_' + answer); // LB_PPI, LB_Q, LI_PPI, LI_Q
      break;

    case 'pcd':
      if (answer) {
        showResult(prefix + '_PCD');
      } else {
        showResult(prefix + '_EP');
      }
      break;
  }
}

// --- Result ---
function showResult(code) {
  const cota = COTAS[code];
  answers._result = code;

  $('result-code').textContent = code.replace(/_/g, ' ');
  $('result-description').textContent = cota.desc;

  // Details
  const detailsDiv = $('result-details');
  const now = new Date();
  const dateStr = now.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

  detailsDiv.innerHTML = `
    <div class="detail-row">
      <span class="detail-label">Cota identificada</span>
      <span class="detail-value">${code}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Data da consulta</span>
      <span class="detail-value">${dateStr}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Escola pública</span>
      <span class="detail-value">${answers.escola_publica ? 'Sim' : 'Não'}</span>
    </div>
    ${answers.renda !== undefined ? `
    <div class="detail-row">
      <span class="detail-label">Renda ≤ 1 SM</span>
      <span class="detail-value">${answers.renda ? 'Sim' : 'Não'}</span>
    </div>` : ''}
    ${answers.etnia !== undefined ? `
    <div class="detail-row">
      <span class="detail-label">PPI / Quilombola</span>
      <span class="detail-value">${answers.etnia ? (answers.etnia_tipo === 'Q' ? 'Quilombola' : 'Preto/Pardo/Indígena') : 'Não'}</span>
    </div>` : ''}
    ${answers.pcd !== undefined ? `
    <div class="detail-row">
      <span class="detail-label">Pessoa com Deficiência</span>
      <span class="detail-value">${answers.pcd ? 'Sim' : 'Não'}</span>
    </div>` : ''}
  `;

  showScreen('result');
}

// --- PDF Generation ---
function generatePDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  const code = answers._result;
  const cota = COTAS[code];
  const now = new Date();
  const dateStr = now.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  const pageW = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentW = pageW - margin * 2;

  // --- Header Bar ---
  doc.setFillColor(27, 140, 61);
  doc.rect(0, 0, pageW, 35, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('cotafaciljcb', margin, 18);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Simulador de Cotas para Vestibular', margin, 27);

  // --- Badge area ---
  let y = 55;
  doc.setFillColor(240, 249, 243);
  doc.roundedRect(margin, y - 10, contentW, 45, 5, 5, 'F');

  doc.setTextColor(6, 78, 28);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Cota identificada:', pageW / 2, y, { align: 'center' });

  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text(code, pageW / 2, y + 18, { align: 'center' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(85, 91, 102);
  const splitDesc = doc.splitTextToSize(cota.desc, contentW - 20);
  doc.text(splitDesc, pageW / 2, y + 28, { align: 'center' });

  // --- Details ---
  y = 110;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 29, 33);
  doc.text('Resumo da Simulação', margin, y);
  y += 8;

  doc.setDrawColor(209, 213, 219);
  doc.setLineWidth(0.3);
  doc.line(margin, y, pageW - margin, y);
  y += 7;

  const details = [
    ['Data da consulta', `${dateStr} às ${timeStr}`],
    ['Escola pública', answers.escola_publica ? 'Sim' : 'Não'],
  ];

  if (answers.renda !== undefined) {
    details.push(['Renda ≤ 1 salário mínimo', answers.renda ? 'Sim' : 'Não']);
  }

  if (answers.etnia !== undefined) {
    details.push([
      'PPI / Quilombola',
      answers.etnia
        ? (answers.etnia_tipo === 'Q' ? 'Quilombola' : 'Preto/Pardo/Indígena')
        : 'Não'
    ]);
  }

  if (answers.pcd !== undefined) {
    details.push(['Pessoa com Deficiência', answers.pcd ? 'Sim' : 'Não']);
  }

  doc.setFontSize(10);
  details.forEach(([label, value]) => {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(110, 117, 130);
    doc.text(label, margin, y);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(45, 49, 57);
    doc.text(value, pageW - margin, y, { align: 'right' });

    y += 7;
  });

  // --- Disclaimer ---
  y += 10;
  doc.setFillColor(255, 248, 225);
  const disclaimerText = 'AVISO LEGAL: Esta é apenas uma simulação com finalidade orientativa, baseada nas modalidades de cotas previstas em edital de vestibular. O resultado não garante direito à vaga. Consulte o edital oficial para confirmação.';
  const splitDisclaimer = doc.splitTextToSize(disclaimerText, contentW - 16);
  const boxH = splitDisclaimer.length * 5 + 10;
  doc.roundedRect(margin, y, contentW, boxH, 3, 3, 'F');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(146, 102, 10);
  doc.text(splitDisclaimer, margin + 8, y + 8);

  // --- Footer ---
  const footerY = doc.internal.pageSize.getHeight() - 12;
  doc.setFontSize(7);
  doc.setTextColor(176, 181, 191);
  doc.text('cotafaciljcb © 2026 — Simulador educacional. Documento gerado automaticamente.', pageW / 2, footerY, { align: 'center' });

  // Save the PDF
  doc.save(`cotafaciljcb-resultado-${code}.pdf`);
}

// --- WhatsApp ---
function sendWhatsApp() {
  const nameInput = $('student-name');
  const name = nameInput.value.trim();

  if (!name) {
    nameInput.style.borderColor = '#EF4444';
    nameInput.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.15)';
    nameInput.setAttribute('placeholder', 'Por favor, digite seu nome');
    nameInput.focus();
    setTimeout(() => {
      nameInput.style.borderColor = '';
      nameInput.style.boxShadow = '';
      nameInput.setAttribute('placeholder', 'Digite seu nome completo');
    }, 2500);
    return;
  }

  const code = answers._result;
  const cota = COTAS[code];
  const message = `Olá! Sou o aluno ${name} e meu resultado de cota no cotafaciljcb foi: ${code} (${cota.name}).`;
  const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');
}

// --- Share via Web Share API ---
function shareResult() {
  const code = answers._result;
  const cota = COTAS[code];
  const nameInput = $('student-name');
  const name = nameInput.value.trim();
  const nameStr = name ? `Aluno: ${name}\n` : '';

  const shareText = `${nameStr}Resultado da simulação de cotas (cotafaciljcb):\n\nCota: ${code}\n${cota.desc}\n\nSimulação realizada em ${new Date().toLocaleDateString('pt-BR')}.`;

  if (navigator.share) {
    navigator.share({
      title: 'Resultado cotafáciljcb',
      text: shareText,
    }).catch(() => { });
  } else {
    // Fallback: copy to clipboard
    navigator.clipboard.writeText(shareText).then(() => {
      const btn = document.querySelector('.btn-share span');
      const original = btn.textContent;
      btn.textContent = 'Copiado! ✓';
      setTimeout(() => { btn.textContent = original; }, 2000);
    }).catch(() => {
      alert(shareText);
    });
  }
}

// --- Restart ---
function restartQuiz() {
  currentStep = 0;
  prefix = '';
  answers = {};
  $('student-name').value = '';
  showScreen('welcome');
}
