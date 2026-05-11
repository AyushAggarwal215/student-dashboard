// --- Mock Student Data ---
const studentsData = [
    { id: 1, name: "Emily Chen", roll: "CS001", marks: 92, attendance: 95, math: 95, sci: 89, lit: 92 },
    { id: 2, name: "Marcus Johnson", roll: "CS002", marks: 78, attendance: 82, math: 75, sci: 80, lit: 79 },
    { id: 3, name: "Sophia Martinez", roll: "CS003", marks: 88, attendance: 91, math: 86, sci: 90, lit: 88 },
    { id: 4, name: "William Davis", roll: "CS004", marks: 65, attendance: 75, math: 60, sci: 68, lit: 67 },
    { id: 5, name: "Olivia Taylor", roll: "CS005", marks: 95, attendance: 98, math: 98, sci: 92, lit: 95 },
    { id: 6, name: "James Williams", roll: "CS006", marks: 82, attendance: 85, math: 80, sci: 85, lit: 81 },
    { id: 7, name: "Isabella Brown", roll: "CS007", marks: 71, attendance: 78, math: 68, sci: 70, lit: 75 },
    { id: 8, name: "Ethan Jones", roll: "CS008", marks: 89, attendance: 92, math: 90, sci: 88, lit: 89 },
    { id: 9, name: "Mia Garcia", roll: "CS009", marks: 94, attendance: 96, math: 95, sci: 96, lit: 91 },
    { id: 10, name: "Alexander Miller", roll: "CS010", marks: 68, attendance: 72, math: 65, sci: 70, lit: 69 },
    { id: 11, name: "Charlotte Wilson", roll: "CS011", marks: 85, attendance: 88, math: 82, sci: 88, lit: 85 },
    { id: 12, name: "Benjamin Moore", roll: "CS012", marks: 58, attendance: 65, math: 55, sci: 60, lit: 59 },
    { id: 13, name: "Amelia Anderson", roll: "CS013", marks: 91, attendance: 94, math: 92, sci: 90, lit: 91 },
    { id: 14, name: "Lucas Thomas", roll: "CS014", marks: 76, attendance: 80, math: 72, sci: 78, lit: 78 },
    { id: 15, name: "Harper Jackson", roll: "CS015", marks: 83, attendance: 86, math: 85, sci: 80, lit: 84 }
];

// App State
let state = {
    students: [...studentsData],
    filters: { search: "", grade: "all", status: "all" },
    sort: { key: null, asc: true }
};

function initApp() {
    // Hide Loader
    setTimeout(() => {
        const loader = document.getElementById('loader');
        if (loader) loader.classList.add('hidden');
        showToast("Welcome to StudentPerf Dashboard", "success");
    }, 800);

    // Initial Render
    calculateGradesAndStatuses();
    updateDashboard();

    // Event Listeners
    setupEventListeners();
}

// Ensure the script runs even if DOM is already fully loaded
if (document.readyState === 'loading') {
    document.addEventListener("DOMContentLoaded", initApp);
} else {
    initApp();
}

// --- Utility Functions ---
function calculateGradesAndStatuses() {
    state.students.forEach(s => {
        if (s.marks >= 90) s.grade = "A";
        else if (s.marks >= 80) s.grade = "B";
        else if (s.marks >= 70) s.grade = "C";
        else if (s.marks >= 60) s.grade = "D";
        else s.grade = "F";

        s.status = s.marks >= 60 ? "Pass" : "Fail";
    });
}

function showToast(message, type="info") {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = type === 'success' 
        ? `<svg viewBox="0 0 24 24" width="18" height="18" stroke="#22c55e" stroke-width="2" fill="none"><polyline points="20 6 9 17 4 12"></polyline></svg>`
        : `<svg viewBox="0 0 24 24" width="18" height="18" stroke="#6ec6ff" stroke-width="2" fill="none"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;

    toast.innerHTML = `${icon} <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// --- Dashboard Logic ---
function updateDashboard() {
    let filtered = applyFilters();
    filtered = applySort(filtered);
    
    renderTable(filtered);
    updateMetrics(filtered);
    
    // Charts
    renderLineChart(filtered); // Performance Trend
    renderPieChart(filtered);  // Grade Dist
    renderBarChart(filtered);  // Top 10 Comparison
}

// --- Metrics & Animations ---
function updateMetrics(data) {
    if(!data.length) return;
    
    const total = data.length;
    const avg = Math.round(data.reduce((acc, curr) => acc + curr.marks, 0) / total) || 0;
    const high = Math.max(...data.map(d => d.marks), 0);
    const attendance = Math.round(data.reduce((acc, curr) => acc + curr.attendance, 0) / total) || 0;

    animateValue("stat-total", parseInt(document.getElementById("stat-total").innerText)||0, total, 1000);
    animateValue("stat-avg", parseInt(document.getElementById("stat-avg").innerText)||0, avg, 1000, "%");
    animateValue("stat-high", parseInt(document.getElementById("stat-high").innerText)||0, high, 1000, "%");
    animateValue("stat-attendance", parseInt(document.getElementById("stat-attendance").innerText)||0, attendance, 1000, "%");
}

function animateValue(id, start, end, duration, suffix = "") {
    if (start === end) return;
    const obj = document.getElementById(id);
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const current = Math.floor(progress * (end - start) + start);
        obj.innerHTML = current + suffix;
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            obj.innerHTML = end + suffix;
        }
    };
    window.requestAnimationFrame(step);
}

// --- Table Rendering ---
function renderTable(data) {
    const tbody = document.getElementById("table-body");
    tbody.innerHTML = "";
    document.getElementById("no-data-msg").classList.add("hidden");

    if (data.length === 0) {
        document.getElementById("no-data-msg").classList.remove("hidden");
        return;
    }

    data.forEach(student => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>
                <div style="display:flex; align-items:center; gap:10px;">
                    <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(student.name)}&background=random&rounded=true&size=32" alt="${student.name}">
                    <strong>${student.name}</strong>
                </div>
            </td>
            <td>${student.roll}</td>
            <td><strong>${student.marks}%</strong></td>
            <td>${student.attendance}%</td>
            <td><div class="grade-badge">${student.grade}</div></td>
            <td><span class="status-pill status-${student.status.toLowerCase()}">${student.status}</span></td>
            <td><button class="action-btn" onclick="openProfile(${student.id})">View</button></td>
        `;
        tbody.appendChild(tr);
    });
}

// --- Filters & Sorting ---
function applyFilters() {
    return state.students.filter(student => {
        const matchSearch = student.name.toLowerCase().includes(state.filters.search.toLowerCase()) || 
                            student.roll.toLowerCase().includes(state.filters.search.toLowerCase());
        const matchGrade = state.filters.grade === "all" || student.grade === state.filters.grade;
        let matchStatus = true;
        if (state.filters.status === "Pass") matchStatus = student.marks >= 60;
        if (state.filters.status === "Fail") matchStatus = student.marks < 60;

        return matchSearch && matchGrade && matchStatus;
    });
}

function applySort(data) {
    if (!state.sort.key) return data;
    return data.sort((a, b) => {
        let valA = a[state.sort.key];
        let valB = b[state.sort.key];
        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();
        
        if (valA < valB) return state.sort.asc ? -1 : 1;
        if (valA > valB) return state.sort.asc ? 1 : -1;
        return 0;
    });
}

function handleSort(e) {
    const th = e.target.closest('th[data-sort]');
    if (!th) return;
    
    const key = th.getAttribute('data-sort');
    if (state.sort.key === key) {
        state.sort.asc = !state.sort.asc;
    } else {
        state.sort.key = key;
        state.sort.asc = true;
    }
    updateDashboard();
}

// --- PURE JS CHARTS IMPLEMENTATION ---

// 1. Line Chart (Pure Canvas Array Drawing)
function renderLineChart(data) {
    const canvas = document.getElementById("lineChartCanvas");
    const ctx = canvas.getContext("2d");
    
    // Setup high DPI canvas
    const rect = canvas.parentNode.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);
    
    const width = rect.width;
    const height = rect.height;
    
    ctx.clearRect(0, 0, width, height);
    if(data.length < 2) return;

    // We'll plot the last 6 students' marks to simulate a trend (or up to 10)
    const plotData = data.slice(0, 10);
    
    const padding = 20;
    const maxMark = 100;
    const minMark = 40;
    
    const stepX = (width - padding * 2) / (plotData.length - 1);
    
    // Draw Grid Lines
    ctx.strokeStyle = "rgba(150, 150, 150, 0.1)";
    ctx.lineWidth = 1;
    for(let i=0; i<=4; i++) {
        const y = padding + (height - padding*2) * (i/4);
        ctx.beginPath(); ctx.moveTo(padding, y); ctx.lineTo(width-padding, y); ctx.stroke();
    }

    // Draw Line
    ctx.beginPath();
    ctx.strokeStyle = "#ff8fc7"; // Soft Pink
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    
    plotData.forEach((d, i) => {
        const x = padding + (i * stepX);
        const yRange = maxMark - minMark;
        const normalizedY = (d.marks - minMark) / yRange;
        const y = height - padding - (normalizedY * (height - padding * 2));
        
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();
    
    // Draw Area under line mapping gradient
    ctx.lineTo(width - padding, height - padding);
    ctx.lineTo(padding, height - padding);
    ctx.closePath();
    
    let gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "rgba(255, 143, 199, 0.3)");
    gradient.addColorStop(1, "rgba(255, 143, 199, 0)");
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw Points
    plotData.forEach((d, i) => {
        const x = padding + (i * stepX);
        const yRange = maxMark - minMark;
        const normalizedY = (d.marks - minMark) / yRange;
        const y = height - padding - (normalizedY * (height - padding * 2));
        
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#0f172a";
        ctx.fill();
        ctx.strokeStyle = "#6ec6ff";
        ctx.lineWidth = 2;
        ctx.stroke();
    });
}

// 2. Pie Chart (Pure CSS Conic Gradient generated by JS)
function renderPieChart(data) {
    if(!data.length) return;
    
    const grades = { "A": 0, "B": 0, "C": 0, "D": 0, "F": 0 };
    data.forEach(d => grades[d.grade]++);
    
    const total = data.length;
    let currentDegree = 0;
    
    // Colors for grades
    const colors = {
        "A": "#22c55e", // Green
        "B": "#6ec6ff", // Blue
        "C": "#a855f7", // Purple
        "D": "#f59e0b", // Yellow/Orange
        "F": "#ef4444"  // Red
    };

    let gradientStops = [];
    const legendContainer = document.getElementById("pieLegend");
    legendContainer.innerHTML = "";

    Object.keys(grades).forEach(grade => {
        if(grades[grade] > 0) {
            const percentage = (grades[grade] / total) * 100;
            const startColor = colors[grade];
            
            // For CSS Conic Gradient: color start% end%
            gradientStops.push(`${startColor} ${currentDegree}% ${currentDegree + percentage}%`);
            currentDegree += percentage;

            // Build Legend
            legendContainer.innerHTML += `
                <div class="legend-item">
                    <div class="legend-color" style="background:${startColor}"></div>
                    <span>${grade} (${Math.round(percentage)}%)</span>
                </div>
            `;
        }
    });

    const pieElement = document.getElementById("gradePieChart");
    if(gradientStops.length > 0) {
        pieElement.style.background = `conic-gradient(${gradientStops.join(", ")})`;
    } else {
        pieElement.style.background = "#333";
    }
}

// 3. Bar Chart (Pure DOM flexbox implementation)
function renderBarChart(data) {
    const container = document.getElementById("barChartContainer");
    container.innerHTML = "";
    
    // Top 10 comparison
    const topStudents = [...data].sort((a,b)=> b.marks - a.marks).slice(0, 10);
    
    if(topStudents.length === 0) return;

    topStudents.forEach((student, idx) => {
        const barWrap = document.createElement("div");
        barWrap.className = "bar-wrapper";
        
        // Height relative to 100%
        const heightPercent = student.marks + "%";
        
        // Alternate colors for visual interest (using classes or inline styles)
        const isTop3 = idx < 3;
        const bg = isTop3 ? "var(--pink-gradient)" : "var(--blue-gradient)";
        
        barWrap.innerHTML = `
            <div class="bar-value">${student.marks}</div>
            <div class="bar" style="height: 0; background: ${bg};" data-height="${heightPercent}"></div>
            <div class="bar-label" title="${student.name}">${student.name.split(' ')[0]}</div>
        `;
        container.appendChild(barWrap);
    });

    // Animate bars growing
    setTimeout(() => {
        const bars = container.querySelectorAll('.bar');
        bars.forEach(bar => {
            bar.style.height = bar.getAttribute('data-height');
        });
    }, 100);
}

// --- Interactions ---
function setupEventListeners() {
    // Topbar Search
    document.getElementById("global-search").addEventListener("input", (e) => {
        state.filters.search = e.target.value;
        updateDashboard();
    });

    // Filters
    document.getElementById("filter-grade").addEventListener("change", (e) => {
        state.filters.grade = e.target.value;
        updateDashboard();
    });

    document.getElementById("filter-status").addEventListener("change", (e) => {
        state.filters.status = e.target.value;
        updateDashboard();
    });

    // Sorting
    document.querySelectorAll("th[data-sort]").forEach(th => {
        th.addEventListener("click", handleSort);
    });

    // Modal Close
    document.getElementById("close-modal").addEventListener("click", closeModal);
    document.getElementById("profile-modal").addEventListener("click", (e) => {
        if(e.target.id === "profile-modal") closeModal();
    });

    // Theme Toggle
    document.getElementById("theme-toggle").addEventListener("click", toggleTheme);

    // CSV Export
    document.getElementById("export-csv").addEventListener("click", exportCSV);
    
    // Window resize redraws canvas
    window.addEventListener("resize", () => {
        renderLineChart(applySort(applyFilters()));
    });
    
    // Wire up sidebar links to show toast instead of doing nothing
    document.querySelectorAll(".nav-item").forEach(item => {
        item.addEventListener("click", (e) => {
            e.preventDefault();
            document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
            e.currentTarget.classList.add("active");
            showToast("Navigated to " + e.currentTarget.innerText.trim(), "info");
        });
    });

    const contactBtn = document.querySelector(".btn-outline");
    if(contactBtn) {
        contactBtn.addEventListener("click", () => {
            showToast("Support request initiated!", "success");
        });
    }
}

// --- Features ---
function openProfile(id) {
    const student = state.students.find(s => s.id === id);
    if(!student) return;

    document.getElementById("modal-name").innerText = student.name;
    document.getElementById("modal-roll").innerText = student.roll;
    document.getElementById("modal-score").innerText = student.marks + "%";
    document.getElementById("modal-grade").innerText = student.grade;
    document.getElementById("modal-status").innerText = student.status;
    document.getElementById("modal-attendance").innerText = student.attendance + "%";
    document.getElementById("modal-avatar").src = `https://ui-avatars.com/api/?name=${encodeURIComponent(student.name)}&background=random&size=128`;
    
    document.getElementById("score-math").innerText = student.math;
    document.getElementById("score-sci").innerText = student.sci;
    document.getElementById("score-lit").innerText = student.lit;

    document.getElementById("profile-modal").classList.add("active");

    // Animate progress bar
    setTimeout(() => {
        document.getElementById("modal-progress").style.width = student.marks + "%";
    }, 300);
}

function closeModal() {
    document.getElementById("profile-modal").classList.remove("active");
    // reset progress for next open
    setTimeout(() => {
        document.getElementById("modal-progress").style.width = "0%";
    }, 400);
}

function toggleTheme() {
    const body = document.body;
    body.classList.toggle("light-theme");
    const isLight = body.classList.contains("light-theme");
    
    document.querySelector('.sun-icon').style.display = isLight ? "none" : "block";
    document.querySelector('.moon-icon').style.display = isLight ? "block" : "none";
    
    showToast(isLight ? "Switched to Light Mode" : "Switched to Dark Mode", "success");
}

function exportCSV() {
    const data = applySort(applyFilters());
    if(!data.length) {
        showToast("No data to export", "info");
        return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Name,Roll Number,Marks,Attendance,Grade,Status\n";

    data.forEach(row => {
        csvContent += `"${row.name}","${row.roll}",${row.marks},${row.attendance},"${row.grade}","${row.status}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "student_performance.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast("CSV Downloaded Successfully", "success");
}
