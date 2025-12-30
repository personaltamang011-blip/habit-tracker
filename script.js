const habitForm = document.getElementById('habit-form');
const habitInput = document.getElementById('habit-input');
const habitList = document.getElementById('habit-list');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');

let habits = JSON.parse(localStorage.getItem('habits')) || [];

function todayDate() {
  return new Date().toISOString().split('T')[0]; // YYYY-MM-DD
}

// Get past N days (for mini calendar)
function getPastDays(n) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    days.push(date.toISOString().split('T')[0]);
  }
  return days;
}

function renderHabits() {
  habitList.innerHTML = '';
  habits.forEach((habit, index) => {
    const li = document.createElement('li');

    const header = document.createElement('div');
    header.className = 'habit-header';

    const name = document.createElement('span');
    name.className = 'habit-name';
    name.textContent = habit.name;

    const streak = document.createElement('span');
    streak.className = 'streak';
    streak.textContent = `🔥 ${habit.streak} day${habit.streak !== 1 ? 's' : ''}`;

    header.appendChild(name);
    header.appendChild(streak);
    li.appendChild(header);

    const checkBtn = document.createElement('button');
    checkBtn.className = 'check-btn';
    checkBtn.textContent = habit.lastChecked === todayDate() ? 'Done ✅' : 'Mark Done';
    checkBtn.classList.toggle('checked', habit.lastChecked === todayDate());
    checkBtn.addEventListener('click', () => markDone(index));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deleteHabit(index));

    li.appendChild(checkBtn);
    li.appendChild(deleteBtn);

    // Mini calendar
    const calendar = document.createElement('div');
    calendar.className = 'calendar';
    const past7Days = getPastDays(7);

    past7Days.forEach(date => {
      const dayDiv = document.createElement('div');
      dayDiv.className = 'day';
      const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 1);

      const mark = document.createElement('div');
      if (habit.completedDates?.includes(date)) {
        mark.textContent = '✅';
        mark.className = 'done';
      } else {
        mark.textContent = '☐';
        mark.className = 'missed';
      }

      const label = document.createElement('span');
      label.textContent = dayName;

      dayDiv.appendChild(mark);
      dayDiv.appendChild(label);
      calendar.appendChild(dayDiv);
    });

    li.appendChild(calendar);
    habitList.appendChild(li);
  });

  updateProgress();
}

function addHabit(name) {
  habits.push({
    name,
    streak: 0,
    lastChecked: null,
    completedDates: [],
  });
  saveHabits();
  renderHabits();
}

function markDone(index) {
  const habit = habits[index];
  const last = habit.lastChecked;

  if (last === todayDate()) {
    alert('You already completed this habit today!');
    return;
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yDate = yesterday.toISOString().split('T')[0];

  if (last === yDate) {
    habit.streak += 1;
  } else {
    habit.streak = 1;
  }

  habit.lastChecked = todayDate();
  if (!habit.completedDates.includes(todayDate())) {
    habit.completedDates.push(todayDate());
  }

  saveHabits();
  renderHabits();
}

function deleteHabit(index) {
  habits.splice(index, 1);
  saveHabits();
  renderHabits();
}

function saveHabits() {
  localStorage.setItem('habits', JSON.stringify(habits));
}

function updateProgress() {
  if (habits.length === 0) {
    progressFill.style.width = '0%';
    progressText.textContent = '0% complete';
    return;
  }

  const completed = habits.filter(h => h.lastChecked === todayDate()).length;
  const percentage = Math.round((completed / habits.length) * 100);
  progressFill.style.width = `${percentage}%`;
  progressText.textContent = `${percentage}% complete`;
}

habitForm.addEventListener('submit', e => {
  e.preventDefault();
  const name = habitInput.value.trim();
  if (name) {
    addHabit(name);
    habitInput.value = '';
  }
});

renderHabits();
