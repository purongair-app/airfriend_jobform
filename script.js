const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbyRUNrL0xQSUV0KOAkQTOh0fXsMbLwaX5G_246mtTbPg51ppOHXKL_6refWgzihCH4/exec";

let currentStep = 1;
const totalSteps = 5;

const form = document.getElementById("applicationForm");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const submitBtn = document.getElementById("submitBtn");
const workHistoryList = document.getElementById("workHistoryList");
const addWorkBtn = document.getElementById("addWorkBtn");
const successModal = document.getElementById("successModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const refreshPageBtn = document.getElementById("refreshPageBtn");

function updateStepper() {
  document.querySelectorAll(".form-step").forEach((el) => {
    el.classList.toggle("active", Number(el.dataset.step) === currentStep);
  });
  document.querySelectorAll(".step-item").forEach((el) => {
    const s = Number(el.dataset.step);
    el.classList.toggle("active", s === currentStep);
    el.classList.toggle("done", s < currentStep);
  });
  prevBtn.style.visibility = currentStep === 1 ? "hidden" : "visible";
  nextBtn.style.display = currentStep === totalSteps ? "none" : "inline-block";
  submitBtn.style.display = currentStep === totalSteps ? "inline-block" : "none";
}

function clearError(step) {
  const el = document.getElementById(`err-step-${step}`);
  if (el) el.textContent = "";
}

function setError(step, msg) {
  const el = document.getElementById(`err-step-${step}`);
  if (el) el.textContent = msg;
}

function calculateAgeFromBE() {
  const day = Number(document.getElementById("birthDay").value);
  const month = Number(document.getElementById("birthMonth").value);
  const yearBE = Number(document.getElementById("birthYearBE").value);
  const ageInput = document.getElementById("age");

  if (!yearBE || yearBE < 2480 || yearBE > 2570) {
    ageInput.value = "";
    return;
  }

  const yearCE = yearBE - 543;
  const now = new Date();
  let age = now.getFullYear() - yearCE;
  if (month && day) {
    const m = now.getMonth() + 1;
    const d = now.getDate();
    if (m < month || (m === month && d < day)) {
      age -= 1;
    }
  }
  ageInput.value = age >= 0 ? String(age) : "";
}

["birthDay", "birthMonth", "birthYearBE"].forEach((id) => {
  document.getElementById(id).addEventListener("input", calculateAgeFromBE);
  document.getElementById(id).addEventListener("change", calculateAgeFromBE);
});

function addWorkEntry(company = "", role = "", period = "") {
  const card = document.createElement("div");
  card.className = "work-card";
  card.innerHTML = `
    <div class="grid-2">
      <div class="field-group">
        <label>ชื่อร้าน / บริษัท</label>
        <input type="text" class="work-company" value="${company}" placeholder="เช่น ร้านแอร์ / บริษัท..." />
      </div>
      <div class="field-group">
        <label>ระยะเวลา</label>
        <input type="text" class="work-period" value="${period}" placeholder="เช่น 2566 - 2568" />
      </div>
    </div>
    <div class="field-group">
      <label>ตำแหน่ง / หน้าที่</label>
      <input type="text" class="work-role" value="${role}" placeholder="เช่น ล้างแอร์ ติดตั้งแอร์" />
    </div>
    <button type="button" class="btn-danger btn-sm remove-work-btn">ลบรายการนี้</button>
  `;
  card.querySelector(".remove-work-btn").addEventListener("click", () => card.remove());
  workHistoryList.appendChild(card);
}

addWorkBtn.addEventListener("click", () => addWorkEntry());
addWorkEntry();

function getCheckedValues(name) {
  return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map((i) => i.value);
}

function validateStep(step) {
  clearError(step);

  if (step === 1) {
    const pos = document.querySelector('input[name="position"]:checked');
    if (!pos) {
      setError(1, "กรุณาเลือกตำแหน่งที่ต้องการสมัคร");
      return false;
    }
    if (getCheckedValues("skill_air").length === 0) {
      setError(1, "กรุณาเลือกความสามารถตำแหน่งช่างแอร์อย่างน้อย 1 ข้อ");
      return false;
    }
    if (getCheckedValues("skill_electric").length === 0) {
      setError(1, "กรุณาเลือกความสามารถตำแหน่งช่างไฟฟ้าอย่างน้อย 1 ข้อ");
      return false;
    }
    if (getCheckedValues("skill_helper").length === 0) {
      setError(1, "กรุณาเลือกความสามารถตำแหน่งผู้ช่วยช่างอย่างน้อย 1 ข้อ");
      return false;
    }
  }

  if (step === 2) {
    if (!document.getElementById("prefix").value) {
      setError(2, "กรุณาเลือกคำนำหน้า");
      return false;
    }
    if (!document.getElementById("fullName").value.trim()) {
      setError(2, "กรุณากรอกชื่อ-นามสกุล");
      return false;
    }
    if (!document.getElementById("nickname").value.trim()) {
      setError(2, "กรุณากรอกชื่อเล่น");
      return false;
    }
    if (!document.getElementById("birthDay").value || !document.getElementById("birthMonth").value || !document.getElementById("birthYearBE").value) {
      setError(2, "กรุณากรอกวัน/เดือน/ปีเกิด (พ.ศ.) ให้ครบ");
      return false;
    }
    const idCard = document.getElementById("idCard").value.replace(/\D/g, "");
    if (idCard.length !== 13) {
      setError(2, "กรุณากรอกเลขประจำตัวประชาชนให้ครบ 13 หลัก");
      return false;
    }
  }

  if (step === 3) {
    const phone = document.getElementById("phone").value.replace(/\D/g, "");
    if (phone.length < 9) {
      setError(3, "กรุณากรอกเบอร์โทรศัพท์ที่ถูกต้อง");
      return false;
    }
    if (!document.getElementById("address").value.trim()) {
      setError(3, "กรุณากรอกที่อยู่ปัจจุบัน");
      return false;
    }
  }

  return true;
}

prevBtn.addEventListener("click", () => {
  if (currentStep > 1) {
    currentStep -= 1;
    updateStepper();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

nextBtn.addEventListener("click", () => {
  if (!validateStep(currentStep)) return;
  if (currentStep < totalSteps) {
    currentStep += 1;
    updateStepper();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

function collectWorkHistoryText() {
  const cards = Array.from(workHistoryList.querySelectorAll(".work-card"));
  const items = cards
    .map((c, idx) => {
      const comp = c.querySelector(".work-company").value.trim();
      const role = c.querySelector(".work-role").value.trim();
      const period = c.querySelector(".work-period").value.trim();
      if (!comp && !role && !period) return "";
      return `${idx + 1}) ${comp || "-"} (${period || "-"}): ${role || "-"}`;
    })
    .filter(Boolean);
  return items.length ? items.join(" | ") : "-";
}

async function submitApplication(payload) {
  const res = await fetch(WEB_APP_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });

  const text = await res.text();
  let data = {};
  try {
    data = JSON.parse(text);
  } catch (_) {}

  if (!res.ok || data.ok === false) {
    throw new Error(data.error || "บันทึกข้อมูลไม่สำเร็จ");
  }
  return data;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  for (let s = 1; s <= totalSteps; s++) {
    if (!validateStep(s)) {
      currentStep = s;
      updateStepper();
      return;
    }
  }

  const d = document.getElementById("birthDay").value.padStart(2, "0");
  const m = document.getElementById("birthMonth").value;
  const y = document.getElementById("birthYearBE").value;

  const selectedSkills = [
    `ช่างแอร์: ${getCheckedValues("skill_air").join(", ")}`,
    `ช่างไฟฟ้า: ${getCheckedValues("skill_electric").join(", ")}`,
    `ผู้ช่วยช่าง: ${getCheckedValues("skill_helper").join(", ")}`
  ].join(" | ");

  const payload = {
    position: document.querySelector('input[name="position"]:checked').value,
    prefix: document.getElementById("prefix").value,
    fullName: document.getElementById("fullName").value.trim(),
    nickname: document.getElementById("nickname").value.trim(),
    birthDate: `${d}/${m}/${y}`,
    age: document.getElementById("age").value,
    idCard: document.getElementById("idCard").value.replace(/\D/g, ""),
    maritalStatus: document.getElementById("maritalStatus").value,
    militaryStatus: document.getElementById("militaryStatus").value,
    phone: document.getElementById("phone").value.replace(/\D/g, ""),
    lineId: document.getElementById("lineId").value.trim(),
    address: document.getElementById("address").value.trim(),
    education: document.getElementById("education").value,
    school: document.getElementById("school").value.trim(),
    major: document.getElementById("major").value.trim(),
    gradYear: document.getElementById("gradYear").value.trim(),
    certText: document.getElementById("certText").value.trim(),
    experienceYears: document.getElementById("experienceYears").value.trim(),
    workHistory: collectWorkHistoryText(),
    canDrive: document.getElementById("canDrive").value,
    hasLicense: document.getElementById("hasLicense").value,
    expectedSalary: document.getElementById("expectedSalary").value.trim(),
    startDate: document.getElementById("startDate").value.trim(),
    idCardUrl: "",
    licenseCertUrl: "",
    photoUrl: "",
    note: selectedSkills
  };

  submitBtn.disabled = true;
  submitBtn.textContent = "กำลังส่งข้อมูล...";
  clearError(5);

  try {
    await submitApplication(payload);
    successModal.style.display = "flex";
  } catch (err) {
    setError(5, `เกิดข้อผิดพลาด: ${err.message}`);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "ส่งใบสมัครงาน ✓";
  }
});

closeModalBtn.addEventListener("click", () => {
  successModal.style.display = "none";
});

refreshPageBtn.addEventListener("click", () => {
  window.location.reload();
});

updateStepper();
