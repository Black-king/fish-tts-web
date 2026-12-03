import React, { useEffect, useRef, useState } from 'react';
import { AquariumCanvas } from './components/AquariumCanvas';
import { ComposerDock } from './components/ComposerDock';
import { FloatingPlayer } from './components/FloatingPlayer';
import { HistoryDrawer } from './components/HistoryDrawer';
import { TopBar } from './components/TopBar';
import { VoiceDrawer } from './components/VoiceDrawer';
import { VoiceMedallion } from './components/VoiceMedallion';
import {
  MAX_VAULT_RECORDINGS,
  clearRecordingVault,
  deleteRecordingFromVault,
  loadRecordingsFromVault,
  renameRecordingInVault,
  saveRecordingToVault,
} from './lib/audioVault';
import {
  FishApiError,
  checkAccount,
  probeEngineModel,
  synthesizeSpeech,
} from './lib/fishApi';
import { FISH_ENGINE_MODELS, isModelFreeById } from './lib/models';
import { DRIFT_BOTTLE_SCRIPTS } from './lib/promptsAndTags';
import {
  loadFavoriteVoices,
  loadManualVoices,
  loadStoredApiKey,
  loadStudioPreferences,
  saveFavoriteVoices,
  saveManualVoices,
  saveStoredApiKey,
  saveStudioPreferences,
} from './lib/storage';
import type {
  AccountWalletSummary,
  AudioFormat,
  ModelProbeResult,
  Mp3Bitrate,
  SpecimenRecording,
  VoiceModel,
} from './types';

function sanitizeFilename(input: string): string {
  return input
    .replace(/[\\/:*?"<>|\s]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 36);
}

export const App: React.FC = () => {
  const initialStored = loadStoredApiKey();
  const initialPrefs = loadStudioPreferences();
  const [apiKey, setApiKey] = useState(initialStored.key);
  const [rememberKey, setRememberKey] = useState(initialStored.remember);

  // Wallet & engine state
  const [wallet, setWallet] = useState<AccountWalletSummary | null>(null);
  const [checkingAccount, setCheckingAccount] = useState(false);
  const [accountError, setAccountError] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<string>(
    initialPrefs.selectedModel,
  );
  const [probes, setProbes] = useState<Record<string, ModelProbeResult>>({});
  const [probingAll, setProbingAll] = useState(false);

  // Voice specimen state
  const [selectedVoice, setSelectedVoice] = useState<VoiceModel | null>(
    initialPrefs.selectedVoice,
  );
  const [manualReferenceId, setManualReferenceId] = useState(
    initialPrefs.manualReferenceId,
  );
  const [favorites, setFavorites] = useState<VoiceModel[]>(() => loadFavoriteVoices());
  const [manualVoices, setManualVoices] = useState<VoiceModel[]>(() =>
    loadManualVoices(),
  );

  // Drawers & editor mode
  const [voiceDrawerOpen, setVoiceDrawerOpen] = useState(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [editorExpanded, setEditorExpanded] = useState(false);

  // Script & acoustic settings
  const [text, setText] = useState<string>(DRIFT_BOTTLE_SCRIPTS[0].text);
  const [format, setFormat] = useState<AudioFormat>(initialPrefs.format);
  const [mp3Bitrate, setMp3Bitrate] = useState<Mp3Bitrate>(
    initialPrefs.mp3Bitrate,
  );
  const [speed, setSpeed] = useState<number>(initialPrefs.speed);
  const [volume, setVolume] = useState<number>(initialPrefs.volume);
  const [temperature, setTemperature] = useState<number>(
    initialPrefs.temperature,
  );
  const [normalizeLoudness, setNormalizeLoudness] = useState<boolean>(
    initialPrefs.normalizeLoudness,
  );
  const [autoPlayAfterSynth, setAutoPlayAfterSynth] = useState<boolean>(
    initialPrefs.autoPlayAfterSynth,
  );

  // Live audio reactivity & bubble trigger
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playTrigger, setPlayTrigger] = useState(0);
  const [toggleTrigger, setToggleTrigger] = useState(0);
  const [bubbleBurstSeed, setBubbleBurstSeed] = useState(0);
  const orbRef = useRef<HTMLButtonElement | null>(null);

  // Synthesis & session recordings
  const [synthesizing, setSynthesizing] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const [recordings, setRecordings] = useState<SpecimenRecording[]>([]);
  const [activeRecordingId, setActiveRecordingId] = useState<string | null>(null);
  const seqRef = useRef(1);

  // Minimal floating toast
  const [toast, setToast] = useState<{
    kind: 'error' | 'info';
    text: string;
    suggestFree?: boolean;
  } | null>(null);

  useEffect(() => {
    saveStoredApiKey(apiKey, rememberKey);
  }, [apiKey, rememberKey]);

  useEffect(() => {
    saveFavoriteVoices(favorites);
  }, [favorites]);

  useEffect(() => {
    saveManualVoices(manualVoices);
  }, [manualVoices]);

  // Persist user's model, voice, and acoustic preferences across reloads
  useEffect(() => {
    saveStudioPreferences({
      selectedModel,
      selectedVoice,
      manualReferenceId,
      format,
      mp3Bitrate,
      speed,
      volume,
      temperature,
      normalizeLoudness,
      autoPlayAfterSynth,
    });
  }, [
    selectedModel,
    selectedVoice,
    manualReferenceId,
    format,
    mp3Bitrate,
    speed,
    volume,
    temperature,
    normalizeLoudness,
    autoPlayAfterSynth,
  ]);

  // Spacebar play/pause shortcut when focus is not inside a text/control element
  useEffect(() => {
    const handleGlobalSpace = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.metaKey || e.ctrlKey || e.altKey || e.repeat) {
        return;
      }
      const active = document.activeElement as HTMLElement | null;
      if (active) {
        const tag = active.tagName;
        if (
          tag === 'TEXTAREA' ||
          tag === 'INPUT' ||
          tag === 'SELECT' ||
          tag === 'BUTTON' ||
          active.isContentEditable
        ) {
          return;
        }
      }
      if (recordingsRef.current.length === 0) return;
      e.preventDefault();
      setToggleTrigger((n) => n + 1);
    };
    window.addEventListener('keydown', handleGlobalSpace);
    return () => window.removeEventListener('keydown', handleGlobalSpace);
  }, []);

  useEffect(() => {
    if (initialStored.key.trim()) {
      void handleCheckAccount(initialStored.key);
    }
    // Hydrate persisted recordings from browser IndexedDB
    let cancelled = false;
    void loadRecordingsFromVault().then((stored) => {
      if (cancelled || stored.length === 0) {
        if (cancelled) {
          for (const rec of stored) URL.revokeObjectURL(rec.blobUrl);
        }
        return;
      }
      seqRef.current = stored.length + 1;
      setRecordings((prev) => {
        if (prev.length === 0) return stored;
        const existingIds = new Set(prev.map((r) => r.id));
        const merged = [
          ...prev,
          ...stored.filter((r) => !existingIds.has(r.id)),
        ].slice(0, MAX_VAULT_RECORDINGS);
        return merged;
      });
      setActiveRecordingId((prev) => prev ?? stored[0].id);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-dismiss info toasts smoothly
  useEffect(() => {
    if (!toast || toast.kind === 'error') return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const recordingsRef = useRef<SpecimenRecording[]>([]);
  recordingsRef.current = recordings;
  useEffect(() => {
    return () => {
      for (const rec of recordingsRef.current) {
        URL.revokeObjectURL(rec.blobUrl);
      }
    };
  }, []);

  const handleCheckAccount = async (keyOverride?: string) => {
    const keyToUse = (keyOverride ?? apiKey).trim();
    if (!keyToUse) return;
    setCheckingAccount(true);
    setAccountError(null);
    try {
      const summary = await checkAccount(keyToUse);
      setWallet(summary);
      setProbes({});
      setToast({
        kind: 'info',
        text: `Key 已认证 · 余额 $${summary.credit.toFixed(2)}`,
      });
    } catch (err) {
      setWallet(null);
      const msg = err instanceof Error ? err.message : '连接失败';
      setAccountError(msg);
      setToast({ kind: 'error', text: msg });
    } finally {
      setCheckingAccount(false);
    }
  };

  const handleClearKey = () => {
    setApiKey('');
    setWallet(null);
    setAccountError(null);
    setProbes({});
    saveStoredApiKey('', rememberKey);
  };

  const handleProbeModel = async (modelId: string) => {
    if (!apiKey.trim()) return;
    setProbes((prev) => ({ ...prev, [modelId]: { status: 'probing' } }));
    const res = await probeEngineModel(apiKey, modelId);
    setProbes((prev) => ({ ...prev, [modelId]: res }));
  };

  const handleProbeFreeModels = async () => {
    if (!apiKey.trim() || probingAll) return;
    setProbingAll(true);
    try {
      const freeIds = FISH_ENGINE_MODELS.filter((m) => m.tier === 'free').map(
        (m) => m.id,
      );
      for (const id of freeIds) {
        await handleProbeModel(id);
      }
    } finally {
      setProbingAll(false);
    }
  };

  const handleToggleFavorite = (voice: VoiceModel) => {
    setFavorites((prev) => {
      const exists = prev.some((v) => v._id === voice._id);
      return exists ? prev.filter((v) => v._id !== voice._id) : [voice, ...prev];
    });
  };

  const handleSaveManualVoice = (voice: VoiceModel) => {
    setManualVoices((prev) => [
      voice,
      ...prev.filter((v) => v._id !== voice._id),
    ]);
  };

  const handleRemoveManualVoice = (id: string) => {
    setManualVoices((prev) => prev.filter((v) => v._id !== id));
  };

  const handleSynthesize = async () => {
    if (!apiKey.trim()) {
      setToast({ kind: 'error', text: '请先点击右上角「连接 Key」填入 API Key' });
      return;
    }
    if (!text.trim()) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setSynthesizing(true);
    setToast(null);

    const activeRefId = selectedVoice?._id || manualReferenceId.trim() || null;
    const voiceTitle = selectedVoice?.title
      ? selectedVoice.title
      : activeRefId
        ? `ID:${activeRefId.slice(0, 8)}`
        : '默认人声';

    try {
      const result = await synthesizeSpeech(
        apiKey,
        {
          text: text.trim(),
          model: selectedModel,
          referenceId: activeRefId,
          format,
          mp3Bitrate,
          temperature,
          speed,
          volume,
          normalizeLoudness,
        },
        controller.signal,
      );

      const seq = seqRef.current++;
      const blobUrl = URL.createObjectURL(result.blob);
      const rec: SpecimenRecording = {
        id: `rec-${Date.now()}-${seq}`,
        plateNumber: `#${String(seq).padStart(2, '0')}`,
        label: `${voiceTitle} #${seq}`,
        text: text.trim(),
        modelId: selectedModel,
        modelIsFree: isModelFreeById(selectedModel),
        voiceId: activeRefId,
        voiceTitle,
        format,
        sizeBytes: result.blob.size,
        durationHintMs: result.durationHintMs,
        createdAt: Date.now(),
        blobUrl,
        mimeType: result.mimeType,
      };

      setRecordings((prev) => {
        const next = [rec, ...prev];
        if (next.length > MAX_VAULT_RECORDINGS) {
          const evicted = next.slice(MAX_VAULT_RECORDINGS);
          for (const item of evicted) URL.revokeObjectURL(item.blobUrl);
          return next.slice(0, MAX_VAULT_RECORDINGS);
        }
        return next;
      });
      setActiveRecordingId(rec.id);
      void saveRecordingToVault(rec, result.blob);
      if (autoPlayAfterSynth) {
        setPlayTrigger((n) => n + 1);
      }
      setToast({
        kind: 'info',
        text: `合成完成 · ${(result.durationHintMs / 1000).toFixed(1)}s`,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setToast({ kind: 'info', text: '已取消合成' });
      } else if (err instanceof FishApiError) {
        setToast({
          kind: 'error',
          text: err.message,
          suggestFree: err.status === 402 && !isModelFreeById(selectedModel),
        });
      } else {
        setToast({
          kind: 'error',
          text: err instanceof Error ? err.message : '合成失败',
        });
      }
    } finally {
      setSynthesizing(false);
    }
  };

  const handleDownload = (rec: SpecimenRecording) => {
    const safeLabel = sanitizeFilename(rec.label) || 'audio';
    const safeModel = sanitizeFilename(rec.modelId) || 'fish';
    const ts = new Date(rec.createdAt);
    const stamp = `${String(ts.getHours()).padStart(2, '0')}${String(
      ts.getMinutes(),
    ).padStart(2, '0')}${String(ts.getSeconds()).padStart(2, '0')}`;

    const link = document.createElement('a');
    link.href = rec.blobUrl;
    link.download = `fish-${safeModel}-${safeLabel}-${stamp}.${rec.format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRename = (id: string, nextLabel: string) => {
    setRecordings((prev) =>
      prev.map((r) => (r.id === id ? { ...r, label: nextLabel } : r)),
    );
    void renameRecordingInVault(id, nextLabel);
  };

  const handleDelete = (id: string) => {
    setRecordings((prev) => {
      const target = prev.find((r) => r.id === id);
      if (target) URL.revokeObjectURL(target.blobUrl);
      const next = prev.filter((r) => r.id !== id);
      if (activeRecordingId === id) {
        setActiveRecordingId(next[0]?.id ?? null);
      }
      return next;
    });
    void deleteRecordingFromVault(id);
  };

  const handleClearAllRecordings = () => {
    setRecordings((prev) => {
      for (const item of prev) URL.revokeObjectURL(item.blobUrl);
      return [];
    });
    setActiveRecordingId(null);
    void clearRecordingVault();
    setToast({ kind: 'info', text: '已清空本机保存的全部声音记录' });
  };

  const activeRecording =
    recordings.find((r) => r.id === activeRecordingId) ?? recordings[0] ?? null;

  return (
    <div className="stage-root">
      {/* Full-bleed sunlit living aquarium with parallax depth */}
      <AquariumCanvas
        analyser={analyser}
        isPlaying={isPlaying}
        synthesizing={synthesizing}
        bubbleBurstSeed={bubbleBurstSeed}
        orbRef={orbRef}
      />

      {/* Minimalist floating top bar */}
      <TopBar
        apiKey={apiKey}
        rememberKey={rememberKey}
        wallet={wallet}
        checkingAccount={checkingAccount}
        accountError={accountError}
        selectedModel={selectedModel}
        probes={probes}
        probingAll={probingAll}
        selectedVoice={selectedVoice}
        manualReferenceId={manualReferenceId}
        historyCount={recordings.length}
        onApiKeyChange={setApiKey}
        onRememberKeyChange={setRememberKey}
        onCheckAccount={() => void handleCheckAccount()}
        onClearKey={handleClearKey}
        onSelectModel={setSelectedModel}
        onProbeModel={(id) => void handleProbeModel(id)}
        onProbeFreeModels={() => void handleProbeFreeModels()}
        onOpenVoiceDrawer={() => setVoiceDrawerOpen(true)}
        onOpenHistoryDrawer={() => setHistoryDrawerOpen(true)}
      />

      {/* Sculptural centerpiece Voice Medallion Orb (auto-centers in remaining open water) */}
      <VoiceMedallion
        selectedVoice={selectedVoice}
        manualReferenceId={manualReferenceId}
        selectedModel={selectedModel}
        activeRecording={activeRecording}
        isPlaying={isPlaying}
        synthesizing={synthesizing}
        hidden={editorExpanded}
        orbRef={orbRef}
        onTogglePlay={() => setToggleTrigger((n) => n + 1)}
        onOpenVoiceDrawer={() => setVoiceDrawerOpen(true)}
      />

      {/* Floating bottom player & glass composer dock */}
      <div className="bottom-dock-zone">
        {toast && (
          <div
            className={`floating-toast ${toast.kind === 'error' ? 'is-error' : ''}`}
            role="status"
          >
            <span>{toast.text}</span>
            {toast.suggestFree && (
              <button
                type="button"
                className="player-speed-btn"
                onClick={() => {
                  setSelectedModel('s3-pro-free');
                  setToast({ kind: 'info', text: '已切至免费版 s3-pro-free' });
                }}
              >
                切换免费版
              </button>
            )}
            <button
              type="button"
              className="player-speed-btn"
              onClick={() => setToast(null)}
              style={{ padding: '2px 7px' }}
            >
              ×
            </button>
          </div>
        )}

        <FloatingPlayer
          recording={activeRecording}
          playTrigger={playTrigger}
          toggleTrigger={toggleTrigger}
          onDownload={handleDownload}
          onAnalyserReady={setAnalyser}
          onPlayingChange={setIsPlaying}
          onPlaybackError={(msg) => setToast({ kind: 'error', text: msg })}
        />

        <ComposerDock
          text={text}
          selectedModel={selectedModel}
          format={format}
          mp3Bitrate={mp3Bitrate}
          speed={speed}
          volume={volume}
          temperature={temperature}
          normalizeLoudness={normalizeLoudness}
          autoPlayAfterSynth={autoPlayAfterSynth}
          synthesizing={synthesizing}
          canSynthesize={Boolean(apiKey.trim() && text.trim())}
          expanded={editorExpanded}
          onExpandedChange={setEditorExpanded}
          onTextChange={setText}
          onTypingPulse={() => setBubbleBurstSeed((n) => n + 1)}
          onFormatChange={setFormat}
          onMp3BitrateChange={setMp3Bitrate}
          onSpeedChange={setSpeed}
          onVolumeChange={setVolume}
          onTemperatureChange={setTemperature}
          onNormalizeLoudnessChange={setNormalizeLoudness}
          onAutoPlayAfterSynthChange={setAutoPlayAfterSynth}
          onSynthesize={() => void handleSynthesize()}
          onCancelSynthesize={() => abortRef.current?.abort()}
        />
      </div>

      {/* Slide-over Voice Gallery Drawer */}
      <VoiceDrawer
        open={voiceDrawerOpen}
        apiKey={apiKey}
        accountVerified={Boolean(wallet)}
        selectedVoice={selectedVoice}
        manualReferenceId={manualReferenceId}
        favorites={favorites}
        manualVoices={manualVoices}
        onClose={() => setVoiceDrawerOpen(false)}
        onSelectVoice={setSelectedVoice}
        onManualReferenceIdChange={setManualReferenceId}
        onToggleFavorite={handleToggleFavorite}
        onSaveManualVoice={handleSaveManualVoice}
        onRemoveManualVoice={handleRemoveManualVoice}
      />

      {/* Slide-over History Drawer */}
      <HistoryDrawer
        open={historyDrawerOpen}
        recordings={recordings}
        activeRecordingId={activeRecording?.id ?? null}
        isPlaying={isPlaying}
        onClose={() => setHistoryDrawerOpen(false)}
        onSelect={(rec, autoPlay) => {
          setActiveRecordingId(rec.id);
          if (autoPlay) setPlayTrigger((n) => n + 1);
        }}
        onTogglePlay={() => setToggleTrigger((n) => n + 1)}
        onRename={handleRename}
        onDownload={handleDownload}
        onDelete={handleDelete}
        onClearAll={handleClearAllRecordings}
      />
    </div>
  );
};

export default App;
