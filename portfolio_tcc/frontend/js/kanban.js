// ── STATE ──
let tasks = JSON.parse(localStorage.getItem('kanban-tasks')) || [];
let dragId = null;

function save() {
  localStorage.setItem('kanban-tasks', JSON.stringify(tasks));
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// ── RENDER ──
function render() {
  const cols = ['todo','doing','done'];

  cols.forEach(col => {
    const container = document.getElementById('cards-' + col);
    const colTasks  = tasks.filter(t => t.col === col);

    document.getElementById('badge-' + col).textContent = colTasks.length;

    if (colTasks.length === 0) {
      const labels = { todo:'Nenhuma tarefa ainda', doing:'Nenhuma tarefa em progresso', done:'Nenhuma tarefa concluída' };
      const icons  = { todo:'📌', doing:'🔧', done:'🎉' };
      container.innerHTML = `<div class="empty-state"><span>${icons[col]}</span>${labels[col]}</div>`;
      return;
    }

    container.innerHTML = '';
    colTasks.forEach(task => {
      const card = document.createElement('div');
      card.className = 'card';
      card.setAttribute('draggable', 'true');
      card.dataset.id = task.id;

      card.innerHTML = `
        <div class="card-top">
          <div class="card-text">${escapeHtml(task.text)}</div>
          <button class="card-del" onclick="deleteCard('${task.id}')" title="Excluir">✕</button>
        </div>
        <div class="card-date">${task.date}</div>
      `;

      card.addEventListener('dragstart', e => {
        dragId = task.id;
        setTimeout(() => card.classList.add('dragging'), 0);
      });
      card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
        dragId = null;
      });

      container.appendChild(card);
    });
  });
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ── ADD ──
function addCard() {
  const input = document.getElementById('cardInput');
  const col   = document.getElementById('colSelect').value;
  const text  = input.value.trim();
  if (!text) return;

  const now = new Date();
  const date = now.toLocaleDateString('pt-BR') + ' ' + now.toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'});

  tasks.push({ id: newId(), text, col, date });
  save();
  render();
  input.value = '';
  input.focus();
}

document.getElementById('cardInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') addCard();
});

// ── DELETE ──
function deleteCard(id) {
  tasks = tasks.filter(t => t.id !== id);
  save();
  render();
}

// ── DRAG & DROP ──
function onDragOver(e) {
  e.preventDefault();
  e.currentTarget.classList.add('drag-over');
}

function onDragLeave(e) {
  e.currentTarget.classList.remove('drag-over');
}

function onDrop(e, targetCol) {
  e.preventDefault();
  e.currentTarget.classList.remove('drag-over');
  if (!dragId) return;
  const task = tasks.find(t => t.id === dragId);
  if (task) { task.col = targetCol; save(); render(); }
}

// ── INIT ──
render();