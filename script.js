const API_URL = "https://fedskillstest.coalitiontechnologies.workers.dev";
const USER = "coalition";
const PASS = "skills-test";
const AUTH = "Basic " + btoa(`${USER}:${PASS}`);

const patientList = document.getElementById("patientList");
const patientName = document.getElementById("patientName");
const patientMeta = document.getElementById("patientMeta");
const profilePic = document.getElementById("profilePic");
const insuranceChip = document.getElementById("insuranceChip");
const emergencyChip = document.getElementById("emergencyChip");
const ageChip = document.getElementById("ageChip");
const respRate = document.getElementById("respRate");
const temp = document.getElementById("temp");
const heartRate = document.getElementById("heartRate");
const diagnosticList = document.getElementById("diagnosticList");
const labResults = document.getElementById("labResults");

let chart = null;

async function fetchPatients() {
  try {
    const res = await fetch(API_URL, {
      headers: { "Authorization": AUTH }
    });
    const data = await res.json();

    populateSidebar(data);
    const jessica = data.find(p => p.name === "Jessica Taylor");
    if (jessica) displayPatient(jessica);
  } catch (err) {
    console.error("Error fetching patients:", err);
  }
}

function populateSidebar(patients) {
  patients.slice(0, 8).forEach(p => {
    const div = document.createElement("div");
    div.className = "p-item";
    div.innerHTML = `
      <img class="avatar" src="${p.profile_picture}" alt="${p.name}">
      <div class="p-meta">
        <div class="name">${p.name}</div>
        <div class="age">${p.gender} • ${p.age}</div>
      </div>`;
    div.onclick = () => displayPatient(p);
    patientList.appendChild(div);
  });
}

function displayPatient(p) {
  patientName.textContent = p.name;
  profilePic.src = p.profile_picture;
  patientMeta.textContent = `DOB: ${p.date_of_birth} • Phone: ${p.phone_number}`;
  insuranceChip.textContent = `Insurance: ${p.insurance_type}`;
  emergencyChip.textContent = `Emergency: ${p.emergency_contact}`;
  ageChip.textContent = `Age: ${p.age}`;

  const latest = p.diagnosis_history[p.diagnosis_history.length - 1];
  respRate.textContent = `${latest.respiratory_rate.value} bpm`;
  temp.textContent = `${latest.temperature.value} °F`;
  heartRate.textContent = `${latest.heart_rate.value} bpm`;

  diagnosticList.innerHTML = "";
  p.diagnostic_list.forEach(d => {
    const li = document.createElement("li");
    li.textContent = `${d.name} — ${d.status}`;
    diagnosticList.appendChild(li);
  });

  labResults.innerHTML = "";
  p.lab_results.forEach(l => {
    const li = document.createElement("li");
    li.textContent = l;
    labResults.appendChild(li);
  });

  const labels = p.diagnosis_history.map(d => `${d.month} ${d.year}`);
  const systolic = p.diagnosis_history.map(d => d.blood_pressure.systolic.value);
  const diastolic = p.diagnosis_history.map(d => d.blood_pressure.diastolic.value);
  renderChart(labels, systolic, diastolic);
}

function renderChart(labels, systolic, diastolic) {
  const ctx = document.getElementById("bpChart").getContext("2d");
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Systolic",
          data: systolic,
          borderColor: "#ff6b6b",
          tension: 0.4,
        },
        {
          label: "Diastolic",
          data: diastolic,
          borderColor: "#36a2eb",
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: "bottom" },
      },
      scales: {
        y: { beginAtZero: false },
      },
    },
  });
}

fetchPatients();