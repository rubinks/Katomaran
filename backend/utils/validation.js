export const isValidURL = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidAlias = (alias) => {
  const aliasRegex = /^[a-zA-Z0-9-_]+$/;
  return aliasRegex.test(alias) && alias.length >= 3 && alias.length <= 50;
};
