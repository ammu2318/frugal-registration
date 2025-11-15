// script.js — client-side validation + dynamic dropdowns + UI behavior
console.log('Script loaded');
(() => {
  const form = document.getElementById('regForm');
  const submitBtn = document.getElementById('submitBtn');
  const resetBtn = document.getElementById('resetBtn');
  const successBox = document.getElementById('successBox');
  const alertBox = document.getElementById('formAlert');

  const fields = {
    firstName: document.getElementById('firstName'),
    lastName: document.getElementById('lastName'),
    email: document.getElementById('email'),
    phone: document.getElementById('phone'),
    country: document.getElementById('country'),
    state: document.getElementById('state'),
    city: document.getElementById('city'),
    password: document.getElementById('password'),
    confirmPassword: document.getElementById('confirmPassword'),
    terms: document.getElementById('terms'),
    genderEls: document.getElementsByName('gender'),
  };

  const errors = {
    firstName: document.getElementById('firstNameError'),
    lastName: document.getElementById('lastNameError'),
    email: document.getElementById('emailError'),
    phone: document.getElementById('phoneError'),
    country: document.getElementById('countryError'),
    state: document.getElementById('stateError'),
    city: document.getElementById('cityError'),
    password: document.getElementById('passwordError'),
    confirmPassword: document.getElementById('confirmPasswordError'),
    terms: document.getElementById('termsError'),
    gender: document.getElementById('genderError'),
  };

  // Disposable domains blacklist
  const disposableDomains = ['tempmail.com','10minutemail.com','mailinator.com','guerrillamail.com'];

  // Country -> state -> city sample data
  const data = {
    IN: {
      'Delhi': ['New Delhi','North Delhi'],
      'Maharashtra': ['Mumbai','Pune']
    },
    US: {
      'California': ['Los Angeles','San Francisco'],
      'Texas': ['Austin','Dallas']
    }
  };

  // Utility
  function setError(el, msg){
    el.classList.add('invalid');
    const id = el.id || el.name;
    if (errors[id]) errors[id].textContent = msg;
  }
  function clearError(el){
    el.classList.remove('invalid');
    const id = el.id || el.name;
    if (errors[id]) errors[id].textContent = '';
  }

  function checkDisposable(email){
    const domain = email.split('@')[1] || '';
    return disposableDomains.includes(domain.toLowerCase());
  }

  function getSelectedGender(){
    for(const r of fields.genderEls) if(r.checked) return r.value;
    return null;
  }

  // Password strength
  const pwStrengthText = document.getElementById('pwStrengthText');
  function evaluatePassword(pw){
    let score = 0;
    if(pw.length >= 8) score++;
    if(/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if(/\d/.test(pw)) score++;
    if(/[^A-Za-z0-9]/.test(pw)) score++;
    if(score <= 1) return 'Weak';
    if(score === 2 || score === 3) return 'Medium';
    return 'Strong';
  }

  // Populate states/cities
  function populateStates(country){
    const state = fields.state;
    const city = fields.city;
    state.innerHTML = '<option value="">Select state</option>';
    city.innerHTML = '<option value="">Select city</option>';
    if(!country || !data[country]) return;
    const states = Object.keys(data[country]);
    states.forEach(s => {
      const opt = document.createElement('option'); opt.value = s; opt.textContent = s;
      state.appendChild(opt);
    });
  }
  function populateCities(country, stateName){
    const city = fields.city;
    city.innerHTML = '<option value="">Select city</option>';
    if(!country || !data[country] || !data[country][stateName]) return;
    data[country][stateName].forEach(c => {
      const opt = document.createElement('option'); opt.value = c; opt.textContent = c;
      city.appendChild(opt);
    });
  }

  // Field validators
  function validateFirstName(){ const v = fields.firstName.value.trim(); if(!v){ setError(fields.firstName,'First name is required'); return false } clearError(fields.firstName); return true }
  function validateLastName(){ const v = fields.lastName.value.trim(); if(!v){ setError(fields.lastName,'Last name is required'); return false } clearError(fields.lastName); return true }
  function validateEmail(){
    const v = fields.email.value.trim();
    if(!v){ setError(fields.email,'Email is required'); return false }
    if(!/^\S+@\S+\.\S+$/.test(v)){ setError(fields.email,'Enter a valid email'); return false }
    if(checkDisposable(v)){ setError(fields.email,'Disposable email not allowed'); return false }
    clearError(fields.email); return true;
  }
  function validatePhone(){
    const v = fields.phone.value.trim();
    if(!v){ setError(fields.phone,'Phone number is required'); return false }
    // enforce country code when country selected
    const country = fields.country.value;
    if(country === 'IN' && !/^\+91/.test(v)){ setError(fields.phone,'India numbers must start with +91'); return false }
    if(country === 'US' && !/^\+1/.test(v)){ setError(fields.phone,'US numbers must start with +1'); return false }
    if(!/^\+\d[\d\- ]{6,}$/.test(v)){ setError(fields.phone,'Phone should start with + and have digits'); return false }
    clearError(fields.phone); return true;
  }
  function validateCountry(){ if(!fields.country.value){ setError(fields.country,'Country is required'); return false } clearError(fields.country); return true }
  function validateState(){ if(!fields.state.value){ setError(fields.state,'State is required'); return false } clearError(fields.state); return true }
  function validateCity(){ if(!fields.city.value){ setError(fields.city,'City is required'); return false } clearError(fields.city); return true }
  function validateGender(){ if(!getSelectedGender()){ errors.gender.textContent = 'Gender is required'; return false } errors.gender.textContent = ''; return true }
  function validatePassword(){
    const v = fields.password.value;
    if(!v){ setError(fields.password,'Password is required'); return false }
    if(v.length < 6){ setError(fields.password,'Password must be at least 6 characters'); return false }
    clearError(fields.password); return true;
  }
  function validateConfirmPassword(){
    if(fields.confirmPassword.value !== fields.password.value){ setError(fields.confirmPassword,'Passwords do not match'); return false }
    clearError(fields.confirmPassword); return true;
  }
  function validateTerms(){ if(!fields.terms.checked){ setError(fields.terms,'You must accept terms'); return false } clearError(fields.terms); return true }

  // main validation that controls submit enabled state
 function validateAll(){
  const results = [
    validateFirstName(),
    validateLastName(),
    validateEmail(),
    validatePhone(),
    validateCountry(),
    validateState(),
    validateCity(),
    validateGender(),
    validatePassword(),
    validateConfirmPassword(),
    validateTerms()
  ];
  
  return results.every(x => x);   // DO NOT disable submit here
}

  // event wiring
  fields.country.addEventListener('change', (e) => {
    const c = e.target.value;
    populateStates(c);
    validateCountry();
    validateState();
    validateCity();
    validatePhone();
    validateAll();
  });
  fields.state.addEventListener('change', e => {
    populateCities(fields.country.value, e.target.value);
    validateState();
    validateCity();
    validateAll();
  });
  fields.city.addEventListener('change', () => { validateCity(); validateAll(); });

  fields.firstName.addEventListener('input', () => { clearError(fields.firstName); validateAll(); });
  fields.lastName.addEventListener('input', () => { clearError(fields.lastName); validateAll(); });
  fields.email.addEventListener('input', () => { clearError(fields.email); validateAll(); });
  fields.phone.addEventListener('input', () => { clearError(fields.phone); validateAll(); });

  for(const r of fields.genderEls) r.addEventListener('change', () => { validateGender(); validateAll(); });

  fields.password.addEventListener('input', (e) => {
    const text = evaluatePassword(e.target.value);
    pwStrengthText.textContent = text;
    validatePassword();
    validateConfirmPassword();
    validateAll();
  });

  fields.confirmPassword.addEventListener('input', () => { validateConfirmPassword(); validateAll(); });
  fields.terms.addEventListener('change', () => { validateTerms(); validateAll(); });

  resetBtn.addEventListener('click', () => {
    form.reset();
    pwStrengthText.textContent = '—';
    successBox.classList.add('hidden');
    alertBox.classList.add('hidden');
    // clear errors
    Object.values(errors).forEach(el => el.textContent = '');
    document.querySelectorAll('.invalid').forEach(n => n.classList.remove('invalid'));
    populateStates(fields.country.value);
    submitBtn.disabled = true;
  });

  // final submit
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    alertBox.classList.add('hidden');
    successBox.classList.add('hidden');

    // final validation
    const ok = validateAll();
    if(!ok){
      alertBox.textContent = 'Please fix highlighted errors and submit again.';
      alertBox.classList.remove('hidden');
      return;
    }

    // Simulate submission (no backend)
    successBox.classList.remove('hidden');
    form.reset();
    pwStrengthText.textContent = '—';
    submitBtn.disabled = true;
  });

  // on load
  populateStates(fields.country.value);
})();
