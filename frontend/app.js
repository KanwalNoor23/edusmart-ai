// Simple frontend routing + calls to backend
document.addEventListener('click', (e) => {
  if(e.target.matches('#summarize-link')) showPanel('summarize');
  if(e.target.matches('#notes-link')) showPanel('notes');
  if(e.target.matches('#quiz-link')) showPanel('quiz');
  if(e.target.matches('#home-link')) showPanel('home');
  if(e.target.matches('#card-summarize')) showPanel('summarize');
  if(e.target.matches('#card-notes')) showPanel('notes');
  if(e.target.matches('#card-quiz')) showPanel('quiz');
});

function showPanel(id){
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// Summarize PDF
const summarizeBtn = document.getElementById('summarize-btn');
summarizeBtn.addEventListener('click', async () => {
  const fileInput = document.getElementById('pdf-file');
  if (!fileInput.files.length) return alert('Choose a PDF file');
  const file = fileInput.files[0];
  // Read PDF as ArrayBuffer
  const arrayBuffer = await file.arrayBuffer();
  // Send to backend as base64 (small hack; for large PDFs use multipart)
  const b64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
  const level = document.getElementById('summary-level').value;
  const res = await fetch('/api/summarize', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({pdf_base64: b64, level})
  });
  const data = await res.json();
  document.getElementById('summary-output').textContent = data.summary || JSON.stringify(data, null, 2);
});

// Notes generator
document.getElementById('notes-btn').addEventListener('click', async () => {
  const text = document.getElementById('notes-input').value.trim();
  if(!text) return alert('Paste some text');
  const res = await fetch('/api/notes', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({text})
  });
  const data = await res.json();
  document.getElementById('notes-output').textContent = data.notes || JSON.stringify(data, null, 2);
});

// Quiz generator
document.getElementById('quiz-btn').addEventListener('click', async () => {
  const text = document.getElementById('quiz-input').value.trim();
  if(!text) return alert('Paste some text for quiz');
  const difficulty = document.getElementById('difficulty').value;
  const res = await fetch('/api/quiz', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({text, difficulty})
  });
  const data = await res.json();
  document.getElementById('quiz-output').textContent = data.quiz || JSON.stringify(data, null, 2);
});
