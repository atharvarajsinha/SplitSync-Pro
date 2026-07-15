import { useCallback, useState } from 'react';

/**
 * useConfirm — programmatic confirmation dialog state
 */
export function useConfirm() {
  const [state, setState] = useState({ open: false, title: '', message: '', onConfirm: null });

  const confirm = useCallback((title, message) =>
    new Promise(resolve => {
      setState({
        open: true,
        title,
        message,
        onConfirm: () => { setState(s => ({ ...s, open: false })); resolve(true); },
        onCancel:  () => { setState(s => ({ ...s, open: false })); resolve(false); },
      });
    }),
  []);

  return { confirmState: state, confirm };
}
