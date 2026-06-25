import { ref, computed } from 'vue';

const token = ref(localStorage.getItem('token') || '');
const user = ref(JSON.parse(localStorage.getItem('user') || 'null'));

export function useAuth() {
  const isLoggedIn = computed(() => Boolean(token.value));

  function setSession(session) {
    token.value = session.token;
    user.value = session.user;
    localStorage.setItem('token', session.token);
    localStorage.setItem('user', JSON.stringify(session.user));
  }

  function clearSession() {
    token.value = '';
    user.value = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  return {
    token,
    user,
    isLoggedIn,
    setSession,
    clearSession,
  };
}
