// Keep the saved-journal editor mounted while using the current operations build.
export function JournalOperationsPanel({ React }) {
  const host = React.useRef(null);
  const [message, setMessage] = React.useState('거점 운영현황을 여는 중이에요.');
  React.useLayoutEffect(() => {
    const journalStyle = document.getElementById('journal-page-style');
    const operationsStyle = document.getElementById('operations-page-style');
    journalStyle.media = 'not all';
    operationsStyle.media = 'all';
    let active = true;
    let unmount;
    import('./main-BueG-RpV.js?operationsOnly=20261210-saved').then(({ mountCenterOperations }) => {
      if (!active) return;
      unmount = mountCenterOperations(host.current);
      setMessage('');
    }).catch(() => {
      if (active) setMessage('거점 운영현황을 열 수 없어요. 화면을 다시 열어 주세요.');
    });
    return () => {
      active = false;
      journalStyle.media = 'all';
      operationsStyle.media = 'not all';
      if (unmount) queueMicrotask(unmount);
    };
  }, []);
  return React.createElement(React.Fragment, null,
    message && React.createElement('p', { role: 'status' }, message),
    React.createElement('div', { ref: host, style: { display: 'contents' } }));
}
