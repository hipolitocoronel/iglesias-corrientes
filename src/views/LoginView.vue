<template>
  <div class="login-screen">
   <div class="login-card">

    <!-- ── Zona superior: ilustración ─────────────────────────── -->
    <div class="login-top">
      <!-- Destellos de luz -->
      <div class="glow glow-1"></div>
      <div class="glow glow-2"></div>

      <!-- Ventana ojival SVG -->
      <svg class="arch-svg" viewBox="0 0 200 260" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Arco exterior -->
        <path
          d="M20 260 L20 100 Q20 20 100 20 Q180 20 180 100 L180 260"
          stroke="rgba(255,255,255,0.18)" stroke-width="2" fill="none"
        />
        <!-- Arco medio -->
        <path
          d="M40 260 L40 110 Q40 50 100 50 Q160 50 160 110 L160 260"
          stroke="rgba(255,255,255,0.12)" stroke-width="1.5" fill="none"
        />
        <!-- Arco interior -->
        <path
          d="M60 260 L60 120 Q60 80 100 80 Q140 80 140 120 L140 260"
          stroke="rgba(255,255,255,0.10)" stroke-width="1" fill="none"
        />
        <!-- Parteluz inferior (líneas arquitectónicas sutiles) -->
        <line x1="100" y1="150" x2="100" y2="260" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
        <line x1="70"  y1="200" x2="130" y2="200" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
      </svg>

      <div class="brand">
        <div class="login-logo">
          <svg viewBox="0 0 24 24" class="login-logo-icon" aria-hidden="true">
            <path d="M11.1 1.8h1.8v1.6h1.6v1.8h-1.6v1.6h-1.8V5.2H9.5V3.4h1.6z"/>
            <path d="M12 6.4 3.4 13.6V22H9v-3.8a3 3 0 0 1 6 0V22h5.6v-8.4z"/>
          </svg>
        </div>
        <h1 class="brand-title">Iglesias<br/>Corrientes</h1>
        <p class="brand-sub">Nuestro recorrido de fe</p>
      </div>
    </div>

    <!-- ── Panel inferior: formulario ─────────────────────────── -->
    <div class="login-panel">
      <div class="panel-handle"></div>

      <div class="panel-header">
        <h2 class="panel-title">Bienvenidos</h2>
        <p class="panel-desc">Ingresá para continuar con el recorrido</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="field">
          <label class="field-label">Email</label>
          <div class="input-wrap" :class="{ 'input-wrap--focus': focusEmail }">
            <span class="pi pi-envelope input-icon"></span>
            <input
              v-model="email"
              type="email"
              placeholder="tu@email.com"
              :disabled="loading"
              class="native-input"
              @focus="focusEmail = true"
              @blur="focusEmail = false"
            />
          </div>
        </div>

        <div class="field">
          <label class="field-label">Contraseña</label>
          <div class="input-wrap" :class="{ 'input-wrap--focus': focusPass }">
            <span class="pi pi-lock input-icon"></span>
            <input
              v-model="password"
              :type="showPass ? 'text' : 'password'"
              placeholder="••••••••"
              :disabled="loading"
              class="native-input"
              @focus="focusPass = true"
              @blur="focusPass = false"
            />
            <button
              type="button"
              class="eye-btn"
              :aria-label="showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'"
              @click="showPass = !showPass"
              tabindex="-1"
            >
              <span class="pi" :class="showPass ? 'pi-eye-slash' : 'pi-eye'"></span>
            </button>
          </div>
        </div>

        <Transition name="err">
          <div v-if="error" class="error-msg">
            <span class="pi pi-exclamation-circle"></span>
            {{ error }}
          </div>
        </Transition>

        <button type="submit" class="submit-btn" :disabled="loading || !puedeEnviar">
          <span v-if="loading" class="pi pi-spin pi-spinner"></span>
          <span v-else>Ingresar</span>
          <span v-if="!loading" class="pi pi-arrow-right submit-arrow"></span>
        </button>
      </form>

      <p class="login-footer">Hecho con ❤️ para recorrer juntos</p>
    </div>

   </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const email    = ref('')
const password = ref('')
const loading  = ref(false)
const error    = ref('')
const showPass = ref(false)
const focusEmail = ref(false)
const focusPass  = ref(false)

const puedeEnviar = computed(() => email.value.trim() !== '' && password.value !== '')

async function handleLogin() {
  if (!puedeEnviar.value) return
  error.value = ''
  loading.value = true
  try {
    await auth.login(email.value.trim(), password.value)
    router.push({ name: 'mapa' })
  } catch {
    error.value = 'Email o contraseña incorrectos'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* ── Layout ──────────────────────────────────────────────────────── */
.login-screen {
  height: 100vh;
  height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #120528;
  overflow: hidden;
}

/* Tarjeta contenedora: pantalla completa en móvil, tarjeta redondeada en desktop */
.login-card {
  position: relative;
  width: 100%;
  max-width: 460px;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: linear-gradient(160deg, #1a0845 0%, #3b0f9e 55%, #6d28d9 100%);
}

@media (min-width: 520px) {
  .login-screen { padding: 1.5rem; }
  .login-card {
    height: min(860px, calc(100dvh - 3rem));
    border-radius: 2rem;
    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.5);
  }
}

/* ── Zona superior ───────────────────────────────────────────────── */
.login-top {
  flex: 1;
  width: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  min-height: 0;
}

/* Destellos tipo bokeh */
.glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  pointer-events: none;
}

.glow-1 {
  width: 260px;
  height: 260px;
  background: rgba(139, 92, 246, 0.4);
  top: -60px;
  right: -60px;
}

.glow-2 {
  width: 200px;
  height: 200px;
  background: rgba(217, 119, 6, 0.2);
  bottom: 20px;
  left: -40px;
}

/* Ventana ojival */
.arch-svg {
  position: absolute;
  width: 280px;
  height: auto;
  opacity: 0.9;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -54%);
}

/* Brand */
.brand {
  position: relative;
  z-index: 1;
  text-align: center;
  margin-top: 108px;
  animation: brand-in 0.6s ease both;
}

.login-logo {
  width: 74px;
  height: 74px;
  border-radius: 50%;
  margin: 0 auto 1.1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.28);
  backdrop-filter: blur(8px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.login-logo-icon {
  width: 40px;
  height: 40px;
  fill: #ffffff;
}

@keyframes brand-in {
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: translateY(0); }
}

.brand-title {
  font-family: var(--font-heading);
  font-size: 2.6rem;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.1;
  letter-spacing: -0.01em;
  text-shadow: 0 2px 20px rgba(0,0,0,0.3);
}

.brand-sub {
  margin-top: 0.5rem;
  font-size: 0.85rem;
  font-weight: 500;
  color: rgba(255,255,255,0.55);
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

/* ── Panel inferior ──────────────────────────────────────────────── */
.login-panel {
  width: 100%;
  background: var(--c-surface);
  border-radius: 1.75rem 1.75rem 0 0;
  padding: 1.25rem 1.75rem 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  box-shadow: 0 -8px 40px rgba(0,0,0,0.25);
  flex-shrink: 0;
  animation: panel-in 0.55s 0.1s ease both;
}

@keyframes panel-in {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}

.panel-handle {
  width: 40px;
  height: 4px;
  background: var(--c-border-strong);
  border-radius: 99px;
  margin: 0 auto;
}

.panel-header {
  text-align: center;
}

.panel-title {
  font-family: var(--font-heading);
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--c-primary-dark);
  margin-bottom: 0.2rem;
}

.panel-desc {
  font-size: 0.825rem;
  color: var(--c-text-light);
}

/* ── Formulario ──────────────────────────────────────────────────── */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--c-text-muted);
  padding-left: 0.1rem;
}

.input-wrap {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  background: var(--c-bg);
  border: 1.5px solid var(--c-border-strong);
  border-radius: var(--radius-md);
  padding: 0 0.9rem;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.input-wrap--focus {
  border-color: var(--c-primary);
  box-shadow: 0 0 0 3px var(--c-primary-alpha);
  background: var(--c-surface);
}

.input-icon {
  font-size: 0.9rem;
  color: var(--c-text-light);
  flex-shrink: 0;
}

.native-input {
  flex: 1;
  border: none;
  background: transparent;
  padding: 0.8rem 0;
  font-family: var(--font-body);
  font-size: 0.95rem;
  color: var(--c-text);
  outline: none;
}

.native-input::placeholder {
  color: var(--c-text-light);
}

.eye-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--c-text-light);
  padding: 0.25rem;
  display: flex;
  align-items: center;
  font-size: 0.9rem;
  transition: color 0.15s;
}

.eye-btn:hover { color: var(--c-text-muted); }

/* Error */
.error-msg {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: var(--radius-sm);
  padding: 0.6rem 0.875rem;
  font-size: 0.825rem;
  color: #dc2626;
  font-weight: 500;
}

.err-enter-active, .err-leave-active { transition: all 0.2s ease; }
.err-enter-from, .err-leave-to { opacity: 0; transform: translateY(-4px); }

/* Submit */
.submit-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  width: 100%;
  padding: 0.9rem;
  background: linear-gradient(135deg, #8b5cf6, #5b21b6);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  font-family: var(--font-body);
  font-size: 0.975rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(109, 40, 217, 0.35);
  transition: opacity 0.15s, transform 0.15s, box-shadow 0.15s;
}

.submit-btn:active:not(:disabled) {
  transform: scale(0.98);
  box-shadow: 0 2px 8px rgba(109, 40, 217, 0.25);
}

.submit-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  box-shadow: none;
}

.submit-arrow {
  font-size: 0.85rem;
  transition: transform 0.2s;
}

.submit-btn:hover:not(:disabled) .submit-arrow {
  transform: translateX(3px);
}

/* Footer */
.login-footer {
  text-align: center;
  font-size: 0.775rem;
  color: var(--c-text-light);
}
</style>
