import React, { useState, useRef } from 'react';
import {
  ScrollView, View, Text, Pressable,
  TextInput, ActivityIndicator, StyleSheet,
} from 'react-native';
import axios, { AxiosError } from 'axios';
import api from '../api/client';
import { tasksApi, Task } from '../api/tasksApi';

// ── Types ────────────────────────────────────────────────────────

interface ResultState<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
}

type ResultsMap = {
  get?: ResultState<{ status: number; duration: string; data: Task[] }>;
  getid?: ResultState<Task>;
  post?: ResultState<Task>;
  put?: ResultState<Task>;
  patch?: ResultState<Task>;
  del?: ResultState<{ message: string }>;
  err?: ResultState<never>;
  cancel?: ResultState<{ searched_for?: string; count?: number; first?: string; cancelled?: boolean; note?: string }>;
  parallel?: ResultState<{ total_time_ms: number; todos: number; users: string[]; posts: number }>;
  upload?: ResultState<{ message: string; id?: number }>;
};

type LoadingMap = Partial<Record<keyof ResultsMap, boolean>>;

// ── Helpers ──────────────────────────────────────────────────────

function parseError(e: unknown): string {
  if (axios.isAxiosError(e)) {
    if (e.response) return `[${e.response.status}] ${JSON.stringify(e.response.data)}`;
    if (e.request)  return 'No response received (network/timeout)';
    return e.message;
  }
  return String(e);
}

// ── Main screen ──────────────────────────────────────────────────

export default function AxiosDemoScreen(): React.JSX.Element {
  const [results, setResults]         = useState<ResultsMap>({});
  const [loading, setLoading]         = useState<LoadingMap>({});
  const [searchTerm, setSearchTerm]   = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const cancelCtrl = useRef<AbortController | null>(null);

  const setResult = <K extends keyof ResultsMap>(key: K, val: ResultsMap[K]) =>
    setResults(p => ({ ...p, [key]: val }));

  const setLoad = (key: keyof LoadingMap, val: boolean) =>
    setLoading(p => ({ ...p, [key]: val }));

async function run<K extends keyof ResultsMap>(
  key: K,
  // Wrap ResultsMap[K] with NonNullable to strip out the "undefined" caused by the "?"
  fn: () => Promise<NonNullable<ResultsMap[K]> extends ResultState<infer D> ? D : never>
): Promise<void> {
  setLoad(key, true);
  setResult(key, undefined);
  try {
    const data = await fn();
    setResult(key, { ok: true, data } as ResultsMap[K]);
  } catch (e) {
    setResult(key, { ok: false, error: parseError(e) } as ResultsMap[K]);
  } finally {
    setLoad(key, false);
  }
}

  // ─── ① GET with query params ─────────────────────────────────
  const fetchTasks = (): Promise<void> =>
    run('get', async () => {
      const res = await api.get<Task[]>('/todos', { params: { _limit: 5 } });
      return { status: res.status, duration: res.duration + 'ms', data: res.data };
    });

  // ─── ② GET by ID ─────────────────────────────────────────────
  const fetchById = (): Promise<void> => run('getid', () => tasksApi.getById(1));

  // ─── ③ POST ──────────────────────────────────────────────────
  const createTask = (): Promise<void> =>
    run('post', () => tasksApi.create({ title: 'My New Task', completed: false, userId: 1 }));

  // ─── ④ PUT (full replace) ─────────────────────────────────────
  const putTask = (): Promise<void> =>
    run('put', () =>
      tasksApi.update(1, { id: 1, title: 'Full replace via PUT', completed: true, userId: 1 })
    );

  // ─── ⑤ PATCH (partial) ───────────────────────────────────────
  const patchTask = (): Promise<void> =>
    run('patch', () => tasksApi.patch(1, { completed: true }));

  // ─── ⑥ DELETE ────────────────────────────────────────────────
  const deleteTask = (): Promise<void> =>
    run('del', async () => {
      await tasksApi.remove(1);
      return { message: 'Deleted successfully ✓' };
    });

  // ─── ⑦ Error handling ────────────────────────────────────────
  const triggerError = (): Promise<void> =>
    run('err', async () => {
      try {
        await api.get('/nonexistent-route-404');
      } catch (e) {
        const axiosErr = e as AxiosError;
        if (axiosErr.response) {
          throw new Error(`error.response → ${axiosErr.response.status}: ${JSON.stringify(axiosErr.response.data)}`);
        } else if (axiosErr.request) {
          throw new Error('error.request → No response received');
        } else {
          throw new Error(`error.message → ${axiosErr.message}`);
        }
      }
      return undefined as never;
    });

  // ─── ⑧ AbortController — cancellation ────────────────────────
  const handleSearch = async (term: string): Promise<void> => {
    setSearchTerm(term);
    cancelCtrl.current?.abort();
    if (!term.trim()) { setResult('cancel', undefined); return; }

    cancelCtrl.current = new AbortController();
    try {
      const res = await api.get<Task[]>('/todos', {
        params: { _limit: 5 },
        signal: cancelCtrl.current.signal,
      });
      setResult('cancel', {
        ok: true,
        data: { searched_for: term, count: res.data.length, first: res.data[0]?.title },
      });
    } catch (e) {
      const err = e as AxiosError;
      if (axios.isCancel?.(e) || err.code === 'ERR_CANCELED' || err.name === 'CanceledError') {
        setResult('cancel', {
          ok: true,
          data: { cancelled: true, note: 'Previous request cancelled by new keystroke' },
        });
      }
    }
  };

  // ─── ⑨ Parallel requests ─────────────────────────────────────
  const fetchParallel = (): Promise<void> =>
    run('parallel', async () => {
      const t = Date.now();
      const [todos, users, posts] = await Promise.all([
        api.get<Task[]>('/todos?_limit=3').then(r => r.data),
        api.get<{ name: string }[]>('/users?_limit=3').then(r => r.data),
        api.get<unknown[]>('/posts?_limit=3').then(r => r.data),
      ]);
      return {
        total_time_ms: Date.now() - t,
        todos: todos.length,
        users: users.map(u => u.name),
        posts: posts.length,
      };
    });

  // ─── ⑩ File upload with progress ─────────────────────────────
  const uploadFile = async (): Promise<void> => {
    setUploadProgress(0);
    const formData = new FormData();
    formData.append('title', 'Uploaded Task');
    formData.append('completed', 'false');

    try {
      const res = await api.post<Task>('/todos', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (e.total) {
            const pct = Math.round((e.loaded * 100) / e.total);
            setUploadProgress(pct);
          }
        },
      });
      setResult('upload', { ok: true, data: { message: 'Upload complete!', id: res.data.id } });
    } catch (e) {
      setResult('upload', { ok: false, error: parseError(e) });
    } finally {
      setUploadProgress(100);
    }
  };

  // ─── Render ───────────────────────────────────────────────────
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Axios — Full Demo</Text>
        <Text style={styles.headerSubtitle}>Every concept, real API calls</Text>
      </View>

      <View style={styles.contentWrapper}>

        <Card title="① GET with query params" label="Run GET"
          onPress={fetchTasks} loading={!!loading.get} result={results.get} />

        <Card title="② GET by ID" label="Run GET /todos/1"
          onPress={fetchById} loading={!!loading.getid} result={results.getid} />

        <Card title="③ POST — create" label="Run POST"
          onPress={createTask} loading={!!loading.post} result={results.post} />

        <Card title="④ PUT — full replace" label="Run PUT"
          onPress={putTask} loading={!!loading.put} result={results.put} />

        <Card title="⑤ PATCH — partial update" label="Run PATCH"
          onPress={patchTask} loading={!!loading.patch} result={results.patch} />

        <Card title="⑥ DELETE" label="Run DELETE"
          onPress={deleteTask} loading={!!loading.del} result={results.del} danger />

        <Card title="⑦ Error handling — trigger 404" label="Trigger error"
          onPress={triggerError} loading={!!loading.err} result={results.err} danger />

        {/* ⑧ Cancellation */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>⑧ AbortController — cancellation</Text>
          <Text style={styles.cardSubtitle}>Each keystroke cancels the previous request</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Type to search..."
            value={searchTerm}
            onChangeText={handleSearch}
          />
          {results.cancel && <ResultBox result={results.cancel} />}
        </View>

        <Card title="⑨ Promise.all — parallel" label="Run 3 in parallel"
          onPress={fetchParallel} loading={!!loading.parallel} result={results.parallel} />

        {/* ⑩ Upload */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { marginBottom: 12 }]}>⑩ File upload + progress</Text>
          <Pressable 
            onPress={uploadFile} 
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          >
            <Text style={styles.buttonText}>Simulate upload</Text>
          </Pressable>
          {uploadProgress > 0 && (
            <View style={styles.progressContainer}>
              <View style={styles.progressLabelRow}>
                <Text style={styles.progressText}>Uploading...</Text>
                <Text style={styles.progressPercentage}>{uploadProgress}%</Text>
              </View>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${uploadProgress}%` }]} />
              </View>
            </View>
          )}
          {results.upload && <ResultBox result={results.upload} />}
        </View>

      </View>
    </ScrollView>
  );
}

// ── Sub-components ───────────────────────────────────────────────

interface CardProps {
  title: string;
  label: string;
  onPress: () => void;
  loading: boolean;
  result?: ResultState<unknown>;
  danger?: boolean;
}

function Card({ title, label, onPress, loading, result, danger }: CardProps): React.JSX.Element {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Pressable
        onPress={onPress}
        disabled={loading}
        style={({ pressed }) => [
          styles.button,
          danger ? styles.buttonDanger : styles.buttonPrimary,
          loading && styles.buttonDisabled,
          pressed && styles.buttonPressed,
        ]}
      >
        {loading
          ? <ActivityIndicator color="#fff" size="small" />
          : <Text style={styles.buttonText}>{label}</Text>}
      </Pressable>
      {result && <ResultBox result={result} />}
    </View>
  );
}

function ResultBox({ result }: { result: ResultState<unknown> }): React.JSX.Element {
  return (
    <View style={[styles.resultBox, result.ok ? styles.resultBoxSuccess : styles.resultBoxError]}>
      <Text style={[styles.resultStatusText, result.ok ? styles.textSuccess : styles.textError]}>
        {result.ok ? '✓ Success' : '✗ Error'}
      </Text>
      <Text style={[styles.resultBodyText, result.ok ? styles.textBodySuccess : styles.textBodyError]}>
        {result.ok ? JSON.stringify(result.data, null, 2) : result.error}
      </Text>
    </View>
  );
}

// ── StyleSheet ────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: '#210B2C',
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 24,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#d8b4fe',
    fontSize: 14,
    marginTop: 4,
  },
  contentWrapper: {
    padding: 16,
    gap: 12, // React Native supports gap layout for mapping margins nicely
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  cardTitle: {
    fontWeight: '600',
    color: '#210B2C',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
  },
  button: {
    paddingVertical: 10,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: '#210B2C',
  },
  buttonDanger: {
    backgroundColor: '#dc2626',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  // Upload Bar Components
  progressContainer: {
    marginTop: 12,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#6b7280',
  },
  progressPercentage: {
    fontSize: 12,
    fontWeight: '600',
    color: '#210B2C',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 9999,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#210B2C',
    borderRadius: 9999,
  },
  // Result Box Theme
  resultBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
  },
  resultBoxSuccess: {
    backgroundColor: '#f0fdf4',
  },
  resultBoxError: {
    backgroundColor: '#fef2f2',
  },
  resultStatusText: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  textSuccess: {
    color: '#15803d',
  },
  textError: {
    color: '#b91c1c',
  },
  resultBodyText: {
    fontSize: 12,
    fontFamily: 'Courier' 
  },
  textBodySuccess: {
    color: '#166534',
  },
  textBodyError: {
    color: '#991b1b',
  },
});