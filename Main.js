// Main.js
        // DOM Elements
        const studentForm = document.getElementById('studentForm');
        const toggleDisplayBtn = document.getElementById('toggleDisplay');
        const studentRecords = document.getElementById('studentRecords');
        const recordsTable = document.getElementById('recordsTable');
        const recordsBody = document.getElementById('recordsBody');
        const noRecords = document.getElementById('noRecords');
        const resetBtn = document.getElementById('resetBtn');

        // Form inputs
        const studentNameInput = document.getElementById('studentName');
        const studentIdInput = document.getElementById('studentId');
        const emailInput = document.getElementById('email');
        const contactNumberInput = document.getElementById('contactNumber');

        // Error elements
        const nameError = document.getElementById('nameError');
        const idError = document.getElementById('idError');
        const emailError = document.getElementById('emailError');
        const contactError = document.getElementById('contactError');

        // State variables
        let isEditing = false;
        let editId = null;

        // Initialize the application
        document.addEventListener('DOMContentLoaded', function() {
            loadStudents();
            setupEventListeners();
        });

        // Set up event listeners
        function setupEventListeners() {
            studentForm.addEventListener('submit', handleFormSubmit);
            toggleDisplayBtn.addEventListener('click', toggleDisplay);
            resetBtn.addEventListener('click', resetForm);
            
            // Input validation on blur
            studentNameInput.addEventListener('blur', validateName);
            studentIdInput.addEventListener('blur', validateStudentId);
            emailInput.addEventListener('blur', validateEmail);
            contactNumberInput.addEventListener('blur', validateContactNumber);
        }

        // Toggle display of student records
        function toggleDisplay() {
            const isVisible = studentRecords.classList.contains('show');
            
            if (isVisible) {
                studentRecords.classList.remove('show');
                toggleDisplayBtn.textContent = 'Show Details';
            } else {
                studentRecords.classList.add('show');
                toggleDisplayBtn.textContent = 'Hide Details';
            }
        }

        // Handle form submission
        function handleFormSubmit(e) {
            e.preventDefault();
            
            // Validate all fields
            const isNameValid = validateName();
            const isIdValid = validateStudentId();
            const isEmailValid = validateEmail();
            const isContactValid = validateContactNumber();
            
            if (isNameValid && isIdValid && isEmailValid && isContactValid) {
                const student = {
                    name: studentNameInput.value.trim(),
                    id: studentIdInput.value.trim(),
                    email: emailInput.value.trim(),
                    contact: contactNumberInput.value.trim()
                };
                
                if (isEditing) {
                    updateStudent(editId, student);
                } else {
                    addStudent(student);
                }
                
                resetForm();
            }
        }

        // Add a new student
        function addStudent(student) {
            const students = getStudents();
            const id = Date.now().toString();
            students.push({ id, ...student });
            saveStudents(students);
            renderStudents();
        }

        // Update an existing student
        function updateStudent(id, updatedStudent) {
            const students = getStudents();
            const index = students.findIndex(student => student.id === id);
            
            if (index !== -1) {
                students[index] = { id, ...updatedStudent };
                saveStudents(students);
                renderStudents();
                isEditing = false;
                editId = null;
                document.getElementById('submitBtn').textContent = 'Register Student';
            }
        }

        // Delete a student
        function deleteStudent(id) {
            if (confirm('Are you sure you want to delete this student record?')) {
                const students = getStudents();
                const filteredStudents = students.filter(student => student.id !== id);
                saveStudents(filteredStudents);
                renderStudents();
            }
        }

        // Edit a student
        function editStudent(id) {
            const students = getStudents();
            const student = students.find(student => student.id === id);
            
            if (student) {
                studentNameInput.value = student.name;
                studentIdInput.value = student.id;
                emailInput.value = student.email;
                contactNumberInput.value = student.contact;
                
                isEditing = true;
                editId = id;
                document.getElementById('submitBtn').textContent = 'Update Student';
                
                // Scroll to form
                studentForm.scrollIntoView({ behavior: 'smooth' });
            }
        }

        // Reset form
        function resetForm() {
            studentForm.reset();
            isEditing = false;
            editId = null;
            document.getElementById('submitBtn').textContent = 'Register Student';
            clearErrors();
        }

        // Get students from localStorage
        function getStudents() {
            const studentsJSON = localStorage.getItem('students');
            return studentsJSON ? JSON.parse(studentsJSON) : [];
        }

        // Save students to localStorage
        function saveStudents(students) {
            localStorage.setItem('students', JSON.stringify(students));
        }

        // Load students on page load
        function loadStudents() {
            renderStudents();
        }

        // Render students in the table
        function renderStudents() {
            const students = getStudents();
            
            if (students.length === 0) {
                recordsTable.classList.add('hidden');
                noRecords.classList.remove('hidden');
                return;
            }
            
            recordsTable.classList.remove('hidden');
            noRecords.classList.add('hidden');
            
            recordsBody.innerHTML = '';
            
            students.forEach(student => {
                const row = document.createElement('tr');
                row.className = 'border-b hover:bg-gray-50';
                row.innerHTML = `
                    <td class="py-3 px-4">${student.name}</td>
                    <td class="py-3 px-4">${student.id}</td>
                    <td class="py-3 px-4">${student.email}</td>
                    <td class="py-3 px-4">${student.contact}</td>
                    <td class="py-3 px-4">
                        <button class="edit-btn text-blue-600 hover:text-blue-800 mr-3" data-id="${student.id}">Edit</button>
                        <button class="delete-btn text-red-600 hover:text-red-800" data-id="${student.id}">Delete</button>
                    </td>
                `;
                
                recordsBody.appendChild(row);
            });
            
            // Add event listeners to edit and delete buttons
            document.querySelectorAll('.edit-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    editStudent(this.getAttribute('data-id'));
                });
            });
            
            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    deleteStudent(this.getAttribute('data-id'));
                });
            });
        }

        // Validation functions
        function validateName() {
            const name = studentNameInput.value.trim();
            const nameRegex = /^[A-Za-z\s]+$/;
            
            if (name === '') {
                setError(studentNameInput, nameError, 'Name is required');
                return false;
            } else if (!nameRegex.test(name)) {
                setError(studentNameInput, nameError, 'Name can only contain letters and spaces');
                return false;
            } else {
                clearError(studentNameInput, nameError);
                return true;
            }
        }

        function validateStudentId() {
            const id = studentIdInput.value.trim();
            const idRegex = /^\d+$/;
            
            if (id === '') {
                setError(studentIdInput, idError, 'Student ID is required');
                return false;
            } else if (!idRegex.test(id)) {
                setError(studentIdInput, idError, 'Student ID must contain only numbers');
                return false;
            } else {
                clearError(studentIdInput, idError);
                return true;
            }
        }

        function validateEmail() {
            const email = emailInput.value.trim();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            
            if (email === '') {
                setError(emailInput, emailError, 'Email is required');
                return false;
            } else if (!emailRegex.test(email)) {
                setError(emailInput, emailError, 'Please enter a valid email address');
                return false;
            } else {
                clearError(emailInput, emailError);
                return true;
            }
        }

        function validateContactNumber() {
            const contact = contactNumberInput.value.trim();
            const contactRegex = /^\d+$/;
            
            if (contact === '') {
                setError(contactNumberInput, contactError, 'Contact number is required');
                return false;
            } else if (!contactRegex.test(contact)) {
                setError(contactNumberInput, contactError, 'Contact number must contain only numbers');
                return false;
            } else if (contact.length < 10) {
                setError(contactNumberInput, contactError, 'Contact number must be at least 10 digits');
                return false;
            } else {
                clearError(contactNumberInput, contactError);
                return true;
            }
        }

        // Helper functions for error handling
        function setError(input, errorElement, message) {
            input.classList.add('error');
            errorElement.textContent = message;
        }

        function clearError(input, errorElement) {
            input.classList.remove('error');
            errorElement.textContent = '';
        }

        function clearErrors() {
            clearError(studentNameInput, nameError);
            clearError(studentIdInput, idError);
            clearError(emailInput, emailError);
            clearError(contactNumberInput, contactError);
        }
   