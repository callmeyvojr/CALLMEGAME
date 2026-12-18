import { supabase } from './supabaseClient.js';

const authCallbacks = new Map();
let authSubscription = null;

function getAppRedirectUrl(hashRoute = '/') {
  if (typeof window === 'undefined') return null;

  const pathname = window.location.pathname;
  const lastSlashIndex = pathname.lastIndexOf('/');
  const hasTrailingSlash = pathname.endsWith('/');
  const basePath = hasTrailingSlash
    ? pathname
    : pathname.substring(0, lastSlashIndex + 1);

  return `${window.location.origin}${basePath}#${hashRoute}`;
}

function validateCredentials(email, password) {
  if (typeof email !== 'string' || !email.trim()) {
    return { error: new Error('L’adresse e-mail est obligatoire.') };
  }
  if (typeof password !== 'string' || !password) {
    return { error: new Error('Le mot de passe est obligatoire.') };
  }
  return null;
}

async function signUp(email, password) {
  const validationError = validateCredentials(email, password);
  if (validationError) return validationError;

  try {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: getAppRedirectUrl('/connexion')
      }
    });

    if (error) return { data, error };

    return {
      data,
      error: null,
      confirmationRequired: Boolean(data.user && !data.session)
    };
  } catch (error) {
    return { data: null, error };
  }
}

async function signIn(email, password) {
  const validationError = validateCredentials(email, password);
  if (validationError) return validationError;

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

async function signInWithGoogle() {
  try {
    if (typeof window === 'undefined') {
      return {
        data: null,
        error: new Error('Connexion Google indisponible dans cet environnement sans navigateur.'),
        redirectTo: null
      };
    }

    const redirectTo = getAppRedirectUrl('/');
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo }
    });
    return { data, error, redirectTo };
  } catch (error) {
    return { data: null, error, redirectTo: null };
  }
}

async function signOut() {
  try {
    const { error } = await supabase.auth.signOut();
    return { error };
  } catch (error) {
    return { error };
  }
}

async function getCurrentSession() {
  try {
    const { data, error } = await supabase.auth.getSession();
    return { session: data?.session || null, error };
  } catch (error) {
    return { session: null, error };
  }
}

async function getCurrentUser() {
  try {
    const { data, error } = await supabase.auth.getUser();
    return { user: data?.user || null, error };
  } catch (error) {
    return { user: null, error };
  }
}

function onAuthStateChange(callback) {
  if (typeof callback !== 'function') {
    return () => {};
  }

  const subscriptionId = Symbol('authCallback');
  authCallbacks.set(subscriptionId, callback);

  if (!authSubscription) {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      for (const authCallback of authCallbacks.values()) {
        try {
          authCallback({ event, session });
        } catch (error) {
          console.error('Erreur dans le callback d’authentification:', error);
        }
      }
    });
    authSubscription = data.subscription;
  }

  let subscribed = true;
  return () => {
    if (!subscribed) return;
    subscribed = false;
    authCallbacks.delete(subscriptionId);

    if (authCallbacks.size === 0 && authSubscription) {
      authSubscription.unsubscribe();
      authSubscription = null;
    }
  };
}

export const authService = {
  signUp,
  signIn,
  signInWithGoogle,
  signOut,
  getCurrentSession,
  getCurrentUser,
  onAuthStateChange
};

export {
  signUp,
  signIn,
  signInWithGoogle,
  signOut,
  getCurrentSession,
  getCurrentUser,
  onAuthStateChange
};
