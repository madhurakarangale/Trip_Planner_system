// ============================================================
// SCRUMFLOW PRO · PRODUCTION-READY APPLICATION
// Multi-tenant Scrum Management with Supabase Backend
// ============================================================

(function() {
  'use strict';

  // ---------- CONFIGURATION ----------
  // Replace with your Supabase credentials
  const SUPABASE_URL = '';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRhc3h0ZWRzc2lhd3Ftbm92cGxrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU5NDE2MjUsImV4cCI6MjEwMTUxNzYyNX0.D-QsPZ5WI3wDz98Fp-20OpyRgwQZKWd1JdUWWmdVSOY';
  const supabase = supabaseJs.createClient(SUPABASE_URL, SUPABASE_KEY);

  // ---------- STATE ----------
  let stories = [];
  let nextId = 1;
  let historyEvents = [];
  let tenantId = 'acme-corp'; // Multi-tenant identifier

  // ---------- DOM REFS ----------
  const storyListEl = document.getElementById('storyListContainer');
  const todoListEl = document.getElementById('todoList');
  const inprogressListEl = document.getElementById('inprogressList');
  const doneListEl = document.getElementById('doneList');
  const todoCountEl = document.getElementById('todoCount');
  const inprogressCountEl = document.getElementById('inprogressCount');
  const doneCountEl = document.getElementById('doneCount');
  const velocityDisplay = document.getElementById('velocityDisplay');
  const velocityValue = document.getElementById('velocityValue');
  const historyListEl = document.getElementById('historyList');
  const storyCountEl = document.getElementById('storyCount');
  const totalTasksEl = document.getElementById('totalTasksCount');

  const addBtn = document.getElementById('addStoryBtn');
  const titleInput = document.getElementById('storyTitleInput');
  const pointsSelect = document.getElementById('storyPointsSelect');
  const resetBtn = document.getElementById('resetAllBtn');
  const syncBtn = document.getElementById('syncSupabaseBtn');
  const loadHistoryBtn = document.getElementById('loadHistoryBtn');
  const exportBtn = document.getElementById('exportJsonBtn');

  // ---------- HELPERS ----------
  function getStatusCounts() {
    const todo = stories.filter(s => s.status === 'todo').length;
    const inprogress = stories.filter(s => s.status === 'inprogress').length;
    const done = stories.filter(s => s.status === 'done').length;
    return { todo, inprogress, done };
  }

  function calculateVelocity() {
    return stories.filter(s => s.status === 'done').reduce((sum, s) => sum + s.points, 0);
  }

  function addHistoryEvent(action, details) {
    historyEvents.unshift({
      action,
      details,
      timestamp: new Date().toLocaleTimeString(),
      full: new Date().toISOString()
    });
    if (historyEvents.length > 50) historyEvents.pop();
    renderHistory();
  }

  function renderHistory() {
    if (historyEvents.length === 0) {
      historyListEl.innerHTML = `<div class="history-item" style="opacity:0.6;"><span>No activity yet</span></div>`;
      return;
    }
    let html = '';
    historyEvents.slice(0, 25).forEach(ev => {
      html += `<div class="history-item"><span>${escapeHtml(ev.action)}: ${escapeHtml(ev.details)}</span><span class="time">${ev.timestamp}</span></div>`;
    });
    historyListEl.innerHTML = html;
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // ---------- RENDER FUNCTIONS ----------
  function renderAll() {
    renderStoryList();
    renderTaskBoard();
    updateVelocity();
    updateCounts();
  }

  function renderStoryList() {
    if (stories.length === 0) {
      storyListEl.innerHTML = `<div class="empty-state"><i class="fas fa-inbox"></i>No stories yet — add one above.</div>`;
      return;
    }
    let html = '';
    stories.forEach(story => {
      const statusClass = story.status === 'todo' ? 'todo' : (story.status === 'inprogress' ? 'inprogress' : 'done');
      const statusLabel = story.status === 'todo' ? 'To do' : (story.status === 'inprogress' ? 'In progress' : 'Done');
      html += `
        <div class="story-item" data-id="${story.id}">
          <div class="story-info">
            <span class="story-title">${escapeHtml(story.title)}</span>
            <span class="story-points"><i class="fas fa-weight-hanging" style="font-size:0.6rem;"></i> ${story.points}</span>
            <span class="status-badge ${statusClass}">${statusLabel}</span>
          </div>
          <div class="story-actions">
            <button class="delete-btn" data-id="${story.id}" title="Delete"><i class="fas fa-trash-alt"></i></button>
          </div>
        </div>
      `;
    });
    storyListEl.innerHTML = html;

    document.querySelectorAll('.story-item .delete-btn').forEach(btn => {
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        const id = parseInt(this.dataset.id);
        deleteStory(id);
      });
    });
  }

  function renderTaskBoard() {
    todoListEl.innerHTML = '';
    inprogressListEl.innerHTML = '';
    doneListEl.innerHTML = '';

    const todoItems = stories.filter(s => s.status === 'todo');
    const inprogressItems = stories.filter(s => s.status === 'inprogress');
    const doneItems = stories.filter(s => s.status === 'done');

    function createTaskHTML(story) {
      return `
        <div class="task-item" data-id="${story.id}">
          <span class="task-title">${escapeHtml(story.title)}</span>
          <span class="task-point">${story.points}</span>
          <div class="task-actions">
            ${story.status !== 'todo' ? `<button class="move-left" data-id="${story.id}" title="Move left"><i class="fas fa-chevron-left"></i></button>` : ''}
            ${story.status !== 'done' ? `<button class="move-right" data-id="${story.id}" title="Move right"><i class="fas fa-chevron-right"></i></button>` : ''}
          </div>
        </div>
      `;
    }

    todoItems.forEach(s => { todoListEl.innerHTML += createTaskHTML(s); });
    inprogressItems.forEach(s => { inprogressListEl.innerHTML += createTaskHTML(s); });
    doneItems.forEach(s => { doneListEl.innerHTML += createTaskHTML(s); });

    const counts = getStatusCounts();
    todoCountEl.textContent = counts.todo;
    inprogressCountEl.textContent = counts.inprogress;
    doneCountEl.textContent = counts.done;

    // Move event listeners
    document.querySelectorAll('.move-right').forEach(btn => {
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        const id = parseInt(this.dataset.id);
        moveStory(id, 1);
      });
    });
    document.querySelectorAll('.move-left').forEach(btn => {
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        const id = parseInt(this.dataset.id);
        moveStory(id, -1);
      });
    });

    if (todoItems.length === 0) todoListEl.innerHTML = `<div class="empty-state" style="padding:0.8rem 0; font-size:0.75rem;">No tasks</div>`;
    if (inprogressItems.length === 0) inprogressListEl.innerHTML = `<div class="empty-state" style="padding:0.8rem 0; font-size:0.75rem;">No tasks</div>`;
    if (doneItems.length === 0) doneListEl.innerHTML = `<div class="empty-state" style="padding:0.8rem 0; font-size:0.75rem;">No tasks</div>`;
  }

  function updateVelocity() {
    const vel = calculateVelocity();
    velocityDisplay.textContent = vel;
    velocityValue.textContent = vel;
  }

  function updateCounts() {
    storyCountEl.textContent = stories.length;
    totalTasksEl.textContent = stories.length;
  }

  // ---------- CRUD OPERATIONS ----------
  function moveStory(id, delta) {
    const story = stories.find(s => s.id === id);
    if (!story) return;
    const statuses = ['todo', 'inprogress', 'done'];
    const idx = statuses.indexOf(story.status);
    const newIdx = Math.min(Math.max(idx + delta, 0), statuses.length - 1);
    if (newIdx === idx) return;
    const oldStatus = story.status;
    story.status = statuses[newIdx];
    addHistoryEvent('Move', `"${story.title}" ${oldStatus} → ${story.status}`);
    renderAll();
  }

  function deleteStory(id) {
    const story = stories.find(s => s.id === id);
    if (!story) return;
    addHistoryEvent('Delete', `"${story.title}" (${story.points} pts)`);
    stories = stories.filter(s => s.id !== id);
    renderAll();
  }

  function addStory(title, points) {
    if (!title.trim()) {
      alert('Please enter a story title.');
      return;
    }
    const newStory = {
      id: nextId++,
      title: title.trim(),
      points: parseInt(points, 10),
      status: 'todo'
    };
    stories.push(newStory);
    addHistoryEvent('Create', `"${newStory.title}" (${newStory.points} pts)`);
    renderAll();
    titleInput.value = '';
    pointsSelect.value = '2';
    titleInput.focus();
  }

  function resetAll() {
    if (stories.length === 0) return;
    if (confirm('⚠️ Reset all stories and tasks?')) {
      addHistoryEvent('Reset', `Cleared ${stories.length} items`);
      stories = [];
      nextId = 1;
      renderAll();
    }
  }

  // ---------- EXPORT ----------
  function exportJson() {
    const data = {
      tenant: tenantId,
      exportedAt: new Date().toISOString(),
      stories: stories,
      velocity: calculateVelocity(),
      history: historyEvents.slice(0, 20)
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scrumflow-${tenantId}-${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addHistoryEvent('Export', `Exported ${stories.length} stories`);
  }

  // ---------- SUPABASE INTEGRATION ----------
  async function syncToSupabase() {
    if (!supabase) {
      alert('⚠️ Supabase not configured. Set SUPABASE_URL and SUPABASE_KEY.');
      return;
    }
    try {
      const payload = {
        tenant_id: tenantId,
        action: 'SYNC_SNAPSHOT',
        details: `Stories: ${stories.length}, velocity: ${calculateVelocity()}`,
        snapshot: JSON.stringify(stories),
        created_at: new Date().toISOString()
      };
      const { data, error } = await supabase
        .from('scrum_events')
        .insert([payload]);
      if (error) throw error;
      alert('✅ Synced to Supabase successfully!');
      addHistoryEvent('Sync', `Snapshot pushed (${stories.length} stories)`);
    } catch (err) {
      alert('❌ Sync error: ' + err.message);
      console.error(err);
    }
  }

  async function loadHistoryFromSupabase() {
    if (!supabase) {
      alert('⚠️ Supabase not configured.');
      return;
    }
    try {
      const { data, error } = await supabase
        .from('scrum_events')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false })
        .limit(20);
      if (error) throw error;
      if (!data || data.length === 0) {
        historyListEl.innerHTML = `<div class="history-item" style="opacity:0.6;"><span>No history in Supabase for this tenant.</span></div>`;
        return;
      }
      let html = '';
      data.forEach(ev => {
        const time = new Date(ev.created_at).toLocaleTimeString();
        html += `<div class="history-item"><span>${escapeHtml(ev.action)}: ${escapeHtml(ev.details)}</span><span class="time">${time}</span></div>`;
      });
      historyListEl.innerHTML = html;
      addHistoryEvent('Load', 'Fetched history from Supabase');
    } catch (err) {
      alert('❌ Load error: ' + err.message);
      console.error(err);
    }
  }

  // ---------- SEED DEMO DATA ----------
  function seedDemo() {
    const demo = [
      { title: 'User login with OAuth', points: 5 },
      { title: 'Dashboard analytics', points: 8 },
      { title: 'Profile picture upload', points: 3 },
      { title: 'Password reset flow', points: 2 },
      { title: 'Email notification system', points: 5 },
    ];
    demo.forEach((d, index) => {
      const statuses = ['todo', 'inprogress', 'done'];
      const status = statuses[index % statuses.length];
      stories.push({
        id: nextId++,
        title: d.title,
        points: d.points,
        status: status
      });
    });
    renderAll();
    addHistoryEvent('Seed', 'Loaded demo stories');
  }

  // ---------- EVENT LISTENERS ----------
  addBtn.addEventListener('click', () => addStory(titleInput.value, pointsSelect.value));

  titleInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addStory(titleInput.value, pointsSelect.value);
    }
  });

  resetBtn.addEventListener('click', resetAll);
  syncBtn.addEventListener('click', syncToSupabase);
  loadHistoryBtn.addEventListener('click', loadHistoryFromSupabase);
  exportBtn.addEventListener('click', exportJson);

  // ---------- INITIALIZE ----------
  seedDemo();

})();