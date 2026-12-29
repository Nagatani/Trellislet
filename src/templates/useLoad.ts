import { useCallback, useEffect, useState } from 'react';

/**
 * データを読み込み、読み込み中・失敗・完了を見分ける。
 * `load` は、描画のたびに作り直さない関数を渡す（コンポーネントの外に置くか、useCallback で包む）。
 */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<{ data?: T; failed: boolean }>({ failed: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ failed: false });
    load().then(
      (data) => active && setState({ data, failed: false }),
      () => active && setState({ failed: true }),
    );
    return () => {
      active = false;
    };
  }, [load, attempt]);

  return {
    data: state.data,
    failed: state.failed,
    loading: !state.failed && state.data === undefined,
    reload: useCallback(() => setAttempt((count) => count + 1), []),
    /** 読み込んだ後の値を書き換える。 */
    setData: useCallback((update: (data: T) => T) => {
      setState((prev) => (prev.data === undefined ? prev : { ...prev, data: update(prev.data) }));
    }, []),
  };
}

/** 見本用の待ち時間。実際の通信に置き換えたら消してよい。 */
export const wait = (ms = 700) => new Promise<void>((resolve) => setTimeout(resolve, ms));
