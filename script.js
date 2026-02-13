// script.js
import { CONFIG } from './config.js';

const { createClient } = supabase;
const sbClient = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);

const form = document.getElementById('resetForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const submitBtn = document.getElementById('submitBtn');
const messageDiv = document.getElementById('message');
const togglePassword = document.getElementById('togglePassword');
const headerDiv = document.querySelector('.header'); // Seleccionamos el header para ocultarlo al final

// 1. Rellenar email (si existe sesión)
async function checkUser() {
    const { data: { user } } = await sbClient.auth.getUser();
    if (user && user.email) {
        emailInput.value = user.email;
        emailInput.disabled = true;
        emailInput.style.opacity = '0.7';
    }
}

// 2. Mostrar/Ocultar contraseña
togglePassword.addEventListener('click', () => {
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    togglePassword.className = type === 'password' ? 'fa-regular fa-eye password-toggle' : 'fa-regular fa-eye-slash password-toggle';
});

// 3. Manejar el envío
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const password = passwordInput.value;

    if (password.length < 6) {
        showMessage("La contraseña debe tener al menos 6 caracteres", "error");
        return;
    }

    setLoading(true);

    try {
        const { error } = await sbClient.auth.updateUser({ password: password });
        if (error) throw error;

        // ¡ÉXITO! -> Cambiamos la vista
        showSuccessView();

    } catch (error) {
        console.error(error);
        showMessage("Error: " + error.message, "error");
        setLoading(false);
    }
});

// --- FUNCIONES VISUALES ---

function showSuccessView() {
    // Ocultamos el formulario y el título original
    form.style.display = 'none';
    headerDiv.style.display = 'none';

    // Inyectamos el HTML de éxito
    messageDiv.innerHTML = `
        <div class="success-view">
            <i class="fa-solid fa-circle-check success-icon"></i>
            <h2 class="success-title">¡Contraseña Actualizada!</h2>
            <p>Tu contraseña se ha restablecido correctamente.</p>
            <p class="success-hint">Ya puedes cerrar esta ventana e iniciar sesión en tu App.</p>
        </div>
    `;
    messageDiv.className = 'message visible'; // Mostramos el contenedor
}

function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`; // 'message error' o 'message success'

    // Si es error, lo borramos a los 5 segundos
    if (type === 'error') {
        setTimeout(() => {
            messageDiv.className = 'message'; // Ocultar
        }, 5000);
    }
}

function setLoading(isLoading) {
    if (isLoading) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Guardando...';
    } else {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Restablecer <i class="fa-solid fa-arrow-right-to-bracket"></i>';
    }
}

checkUser();