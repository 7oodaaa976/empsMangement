
const empImage = document.getElementById("empImage");
const previewImg = document.getElementById("previewImg");
const empName = document.getElementById("empName");
const empAge = document.getElementById("empAge");
const empPhone = document.getElementById("empPhone");
const empCity = document.getElementById("empCity");
const empEmail = document.getElementById("empEmail");
const empDate = document.getElementById("empDate");
const empsBody = document.getElementById("empsBody");
const createBtn = document.getElementById("createBtn");
const updateBtn = document.getElementById("updateBtn");
const searchInput = document.getElementById("searchInput");


let allEmps = JSON.parse(localStorage.getItem("emps")) || [];
let lastImage = "";
let currentUpdateId = null;




function validateField(input, condition) {
  if (!condition) {
    input.style.border = "2px solid red";
    return false;
  }
  input.style.border = "2px solid green";
  return true;
}

function validateEmp() {
  let errors = [];

  let validName = validateField(empName, empName.value.trim().length >= 3);
  if (!validName) errors.push("الاسم يجب أن يكون 3 أحرف على الأقل");

  let age = Number(empAge.value);
  let validAge = validateField(empAge, age >= 18 && age <= 60);
  if (!validAge) errors.push("العمر يجب أن يكون بين 18 و 60");

  let phoneRegex = /^(01)[0-2,5][0-9]{8}$/;
  let validPhone = validateField(empPhone, phoneRegex.test(empPhone.value.trim()));
  if (!validPhone) errors.push("رقم الهاتف غير صالح (رقم مصري)");

  let validCity = validateField(empCity, empCity.value.trim().length >= 2);
  if (!validCity) errors.push("المدينة يجب أن تكون صحيحة");

  let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let validEmail = validateField(empEmail, emailRegex.test(empEmail.value.trim()));
  if (!validEmail) errors.push("البريد الإلكتروني غير صالح");

  let validDate = validateField(empDate, empDate.value.trim() !== "");
  if (!validDate) errors.push("يجب اختيار تاريخ");

  let validImage = validateField(previewImg, lastImage !== "");
  if (!validImage) errors.push("يجب اختيار صورة للموظف");

  if (errors.length > 0) {
    Swal.fire({
      icon: "error",
      title: "خطأ في البيانات",
      html: errors.join("<br>"),
    });
    return false;
  }

  return true;
}



function addEmp() {
  if (!validateEmp()) return;

  const emp = {
    id: Date.now(),
    name: empName.value,
    age: empAge.value,
    phone: empPhone.value,
    city: empCity.value,
    email: empEmail.value,
    date: empDate.value,
    img: lastImage,
  };

  allEmps.push(emp);
  save();
  clearInputs();
  Swal.fire(`تم إضافة الموظف ${emp.name}`, "", "success");
}



function displayEmps(arr = allEmps) {
  let html = arr
    .map(
      (emp) => `
      <tr>
        <td><img src="${emp.img}" class="preview"></td>
        <td>${emp.name}</td>
        <td>${emp.age}</td>
        <td>${emp.phone}</td>
        <td>${emp.city}</td>
        <td>${emp.email}</td>
        <td>${emp.date}</td>

        <td>
          <button class="btn btn-danger" onclick="deleteEmp(${emp.id})">
            <i class="fas fa-trash-alt"></i>
          </button>
        </td>

        <td>
          <button class="btn btn-warning" onclick="openUpdate(${emp.id})" data-bs-toggle="modal" data-bs-target="#empModal">
            <i class="fas fa-pencil-alt"></i>
          </button>
        </td>
      </tr>`
    )
    .join("");

  empsBody.innerHTML = html;
}



function save() {
  localStorage.setItem("emps", JSON.stringify(allEmps));
  displayEmps();
}

function deleteEmp(id) {
  Swal.fire({
    title: "هل أنت متأكد؟",
    showCancelButton: true,
    confirmButtonText: "نعم",
    cancelButtonText: "لا",
  }).then((result) => {
    if (result.isConfirmed) {
      allEmps = allEmps.filter((emp) => emp.id !== id);
      save();
      Swal.fire("تم الحذف!", "", "success");
    }
  });
}



function openUpdate(id) {
  currentUpdateId = id;
  const emp = allEmps.find((e) => e.id === id);

  empName.value = emp.name;
  empAge.value = emp.age;
  empPhone.value = emp.phone;
  empCity.value = emp.city;
  empEmail.value = emp.email;
  empDate.value = emp.date;

  lastImage = emp.img;
  previewImg.src = emp.img;

  createBtn.style.display = "none";
  updateBtn.style.display = "block";
  document.getElementById("modalTitle").textContent = "تحديث موظف";
}

function updateEmp() {
  if (!validateEmp()) return;

  let index = allEmps.findIndex((e) => e.id === currentUpdateId);

  allEmps[index] = {
    ...allEmps[index],
    name: empName.value,
    age: empAge.value,
    phone: empPhone.value,
    city: empCity.value,
    email: empEmail.value,
    date: empDate.value,
    img: lastImage,
  };

  save();
  clearInputs();
  hideModal();
  Swal.fire("تم تحديث الموظف", "", "success");
}



searchInput.addEventListener("input", function (e) {
  let value = e.target.value.trim().toLowerCase();
  if (value === "") return displayEmps(allEmps);

  let results = allEmps.filter((emp) =>
    emp.name.toLowerCase().includes(value)
  );

  displayEmps(results);
});



empImage.addEventListener("change", function (e) {
  let file = e.target.files[0];
  if (!file) return;

  let reader = new FileReader();
  reader.readAsDataURL(file);

  reader.onload = function (event) {
    lastImage = event.target.result;
    previewImg.src = lastImage;
    previewImg.style.border = "2px solid green";
  };
});



function clearInputs() {
  empName.value = "";
  empAge.value = "";
  empPhone.value = "";
  empCity.value = "";
  empEmail.value = "";
  empDate.value = "";
  lastImage = "";
  previewImg.src = "https://placehold.co/400x400";

  // Remove borders
  document.querySelectorAll("input").forEach((inp) => {
    inp.style.border = "1px solid #ccc";
  });

  previewImg.style.border = "none";
}

function hideModal() {
  const modal = bootstrap.Modal.getInstance(
    document.getElementById("empModal")
  );
  modal.hide();
}

function openCreate() {
  clearInputs();
  createBtn.style.display = "block";
  updateBtn.style.display = "none";
  document.getElementById("modalTitle").textContent = "إضافة موظف";
}


// ==========================
// Init
// ==========================
displayEmps(allEmps);
createBtn.addEventListener("click", () => {
  addEmp();
  hideModal();
});

updateBtn.addEventListener("click", updateEmp);
