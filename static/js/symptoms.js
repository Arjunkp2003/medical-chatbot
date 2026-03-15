// =============================================
// MEDIASSIST AI — Symptoms Checker JavaScript
// =============================================

const selectedSymptoms = new Set();
const symptomsGrid = document.getElementById('symptomsGrid');
const selectedList = document.getElementById('selectedList');
const symptomCount = document.getElementById('symptomCount');
const analyzeBtn = document.getElementById('analyzeBtn');
const resultsPlaceholder = document.getElementById('resultsPlaceholder');
const resultsContent = document.getElementById('resultsContent');
const loadingState = document.getElementById('loadingState');
const analysisText = document.getElementById('analysisText');
const analyzedSymptoms = document.getElementById('analyzedSymptoms');
const customInput = document.getElementById('customSymptomInput');
const addCustomBtn = document.getElementById('addCustomBtn');

// ===== SYMPTOM TAG SELECTION =====
document.querySelectorAll('.symptom-tag').forEach(tag => {
  tag.addEventListener('click', () => {
    const symptom = tag.textContent.trim();
    if (tag.classList.contains('selected')) {
      tag.classList.remove('selected');
      selectedSymptoms.delete(symptom);
    } else {
      tag.classList.add('selected');
      selectedSymptoms.add(symptom);
    }
    updateSelectedList();
  });
});

// ===== FILTER BUTTONS =====
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const system = btn.dataset.system;
    document.querySelectorAll('.symptom-tag').forEach(tag => {
      if (system === 'all' || tag.dataset.system === system) {
        tag.classList.remove('hidden');
      } else {
        tag.classList.add('hidden');
      }
    });
  });
});

// ===== CUSTOM SYMPTOM =====
addCustomBtn.addEventListener('click', addCustomSymptom);
customInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addCustomSymptom();
});

function addCustomSymptom() {
  const value = customInput.value.trim();
  if (!value) return;

  // Create a new tag
  const tag = document.createElement('button');
  tag.classList.add('symptom-tag', 'selected');
  tag.dataset.system = 'custom';
  tag.textContent = value;
  tag.addEventListener('click', () => {
    if (tag.classList.contains('selected')) {
      tag.classList.remove('selected');
      selectedSymptoms.delete(value);
    } else {
      tag.classList.add('selected');
      selectedSymptoms.add(value);
    }
    updateSelectedList();
  });

  symptomsGrid.insertBefore(tag, symptomsGrid.firstChild);
  selectedSymptoms.add(value);
  customInput.value = '';
  updateSelectedList();
}

// ===== UPDATE SELECTED LIST =====
function updateSelectedList() {
  symptomCount.textContent = selectedSymptoms.size;
  analyzeBtn.disabled = selectedSymptoms.size === 0;

  if (selectedSymptoms.size === 0) {
    selectedList.innerHTML = '<p class="empty-state">No symptoms selected yet</p>';
    return;
  }

  selectedList.innerHTML = '';
  selectedSymptoms.forEach(symptom => {
    const chip = document.createElement('div');
    chip.classList.add('selected-chip');
    chip.innerHTML = `
      <span>${symptom}</span>
      <span class="remove-chip" data-symptom="${symptom}">×</span>
    `;
    chip.querySelector('.remove-chip').addEventListener('click', () => {
      selectedSymptoms.delete(symptom);
      // Deselect the tag if exists
      document.querySelectorAll('.symptom-tag').forEach(tag => {
        if (tag.textContent.trim() === symptom) tag.classList.remove('selected');
      });
      updateSelectedList();
    });
    selectedList.appendChild(chip);
  });
}

// ===== ANALYZE SYMPTOMS =====
analyzeBtn.addEventListener('click', analyzeSymptoms);

async function analyzeSymptoms() {
  if (selectedSymptoms.size === 0) return;

  // Show loading
  resultsPlaceholder.style.display = 'none';
  resultsContent.style.display = 'none';
  loadingState.style.display = 'flex';

  // Animate steps
  const steps = loadingState.querySelectorAll('.step');
  let currentStep = 0;
  const stepInterval = setInterval(() => {
    steps.forEach(s => s.classList.remove('active'));
    if (currentStep < steps.length) {
      steps[currentStep].classList.add('active');
      currentStep++;
    }
  }, 700);

  try {
    const response = await fetch('/api/quick-symptoms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symptoms: [...selectedSymptoms] })
    });

    const data = await response.json();
    clearInterval(stepInterval);

    if (response.ok) {
      showResults(data);
    } else {
      showError(data.error);
    }
  } catch (err) {
    clearInterval(stepInterval);
    showError('Network error. Please try again.');
  }
}

function showResults(data) {
  loadingState.style.display = 'none';
  resultsContent.style.display = 'block';

  // Show analyzed symptoms
  analyzedSymptoms.innerHTML = '';
  data.symptoms.forEach(s => {
    const chip = document.createElement('div');
    chip.classList.add('analyzed-chip');
    chip.textContent = s;
    analyzedSymptoms.appendChild(chip);
  });

  // Format and show analysis
  analysisText.innerHTML = formatAnalysis(data.analysis);

  // Check for emergency keywords
  const emergencyKeywords = ['emergency', 'immediately', 'urgent', '911', '112', 'critical', 'life-threatening'];
  const isEmergency = emergencyKeywords.some(kw => data.analysis.toLowerCase().includes(kw));
  document.getElementById('emergencyBanner').style.display = isEmergency ? 'flex' : 'none';
}

function showError(message) {
  loadingState.style.display = 'none';
  resultsContent.style.display = 'block';
  analysisText.innerHTML = `<p style="color:var(--danger)">❌ ${message}</p>`;
  analyzedSymptoms.innerHTML = '';
}

function formatAnalysis(text) {
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/^\d+\. (.+)$/gm, '<p><strong>$1</strong></p>');
  html = html.replace(/^\s*[-•] (.+)$/gm, '<p style="padding-left:16px">• $1</p>');

  return html.split('\n').filter(l => l.trim()).map(l => {
    if (l.startsWith('<p>') || l.startsWith('<strong>')) return l;
    return `<p>${l}</p>`;
  }).join('');
}

// ===== NEW ANALYSIS =====
document.getElementById('newAnalysis').addEventListener('click', () => {
  // Reset everything
  selectedSymptoms.clear();
  document.querySelectorAll('.symptom-tag').forEach(t => t.classList.remove('selected'));
  updateSelectedList();
  resultsContent.style.display = 'none';
  resultsPlaceholder.style.display = 'flex';
});
