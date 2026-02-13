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
const headerDiv = document.querySelector('.header');

// --- LÓGICA DE SESIÓN ---

// Escuchamos activamente los cambios de estado de autenticación
sbClient.auth.onAuthStateChange(async (event, session) => {
    console.log("Evento de Auth:", event); // Para depuración

    if (event === 'SIGNED_IN' || event === 'PASSWORD_RECOVERY') {
        // El usuario ha llegado correctamente desde el link
        if (session && session.user && session.user.email) {
            emailInput.value = session.user.email;
            emailInput.disabled = true;
            emailInput.style.opacity = '0.7';
            console.log("Sesión activa para:", session.user.email);
        }
    } else if (event === 'SIGNED_OUT') {
        // Si no hay sesión, tal vez el link expiró
        console.warn("No hay sesión activa.");
    }
});

// --- INTERFAZ ---

togglePassword.addEventListener('click', () => {
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    togglePassword.className = type === 'password' ? 'fa-regular fa-eye password-toggle' : 'fa-regular fa-eye-slash password-toggle';
});

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const password = passwordInput.value;

    if (password.length < 6) {
        showMessage("La contraseña debe tener al menos 6 caracteres", "error");
        return;
    }

    setLoading(true);

    try {
        // INTENTO DE SEGURIDAD: Verificar sesión antes de actualizar
        const { data: { session } } = await sbClient.auth.getSession();

        if (!session) {
            throw new Error("La sesión ha expirado. Por favor, solicita un nuevo enlace.");
        }

        // Actualizar contraseña
        const { error } = await sbClient.auth.updateUser({ password: password });

        if (error) throw error;

        showSuccessView();

    } catch (error) {
        console.error(error);
        // Traducir el error común de sesión perdida
        let errorMsg = error.message;
        if (errorMsg.includes("Auth session missing") || errorMsg.includes("session")) {
            errorMsg = "Error de sesión. El enlace puede haber expirado. Pide uno nuevo.";
        }

        showMessage(errorMsg, "error");
        setLoading(false);
    }
});

// --- FUNCIONES VISUALES ---

function showSuccessView() {
    form.style.display = 'none';
    if (headerDiv) headerDiv.style.display = 'none';

    messageDiv.innerHTML = `
        <div class="success-view" style="text-align:center; padding: 2rem 0;">
            <i class="fa-solid fa-circle-check" style="font-size: 4rem; color: #22c55e; margin-bottom: 1rem;"></i>
            <h2 style="color: #1f2937; font-size: 1.5rem; font-weight: bold;">¡Contraseña Actualizada!</h2>
            <p style="color: #4b5563; margin-top: 0.5rem;">Tu contraseña se ha restablecido correctamente.</p>
            <p style="color: #9ca3af; font-size: 0.9rem; margin-top: 1.5rem;">Ya puedes volver a la App e iniciar sesión.</p>
        </div>
    `;
    messageDiv.className = 'message visible';
    messageDiv.style.display = 'block';
}

function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';

    if (type === 'error') {
        setTimeout(() => {
            messageDiv.style.display = 'none';
        }, 6000);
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