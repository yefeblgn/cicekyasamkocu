let toastCallback = null;

export const registerToastCallback = (cb) => {
  toastCallback = cb;
};

export const toast = {
  success: (msg) => {
    if (toastCallback) {
      toastCallback(msg, 'success');
    } else {
      console.log('Success Toast:', msg);
    }
  },
  error: (msg) => {
    if (toastCallback) {
      toastCallback(msg, 'error');
    } else {
      console.error('Error Toast:', msg);
    }
  },
  info: (msg) => {
    if (toastCallback) {
      toastCallback(msg, 'info');
    } else {
      console.log('Info Toast:', msg);
    }
  },
  warning: (msg) => {
    if (toastCallback) {
      toastCallback(msg, 'warning');
    } else {
      console.warn('Warning Toast:', msg);
    }
  }
};
