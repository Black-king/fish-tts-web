import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ExternalLink,
  Eye,
  EyeOff,
  History,
  KeyRound,
  Loader2,
  Mic,
  Radar,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  FISH_ENGINE_MODELS,
  evaluateModelEligibility,
  isModelFreeById,
} from '../lib/models';
import type { AccountWalletSummary, ModelProbeResult, VoiceModel } from '../types';

interface TopBarProps {
  apiKey: string;
  rememberKey: boolean;
  wallet: AccountWalletSummary | null;
  checkingAccount: boolean;
  accountError: string | null;
  selectedModel: string;
  probes: Record<string, ModelProbeResult>;
  probingAll: boolean;
  selectedVoice: VoiceModel | null;
  manualReferenceId: string;
  historyCount: number;
  onApiKeyChange: (key: string) => void;
  onRememberKeyChange: (remember: boolean) => void;
  onCheckAccount: () => void;
  onClearKey: () => void;
  onSelectModel: (modelId: string) => void;
  onProbeModel: (modelId: string) => void;
  onProbeFreeModels: () => void;
  onOpenVoiceDrawer: () => void;
  onOpenHistoryDrawer: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  apiKey,
  rememberKey,
  wallet,
  checkingAccount,
  accountError,
  selectedModel,
  probes,
  probingAll,
  selectedVoice,
  manualReferenceId,
  historyCount,
  onApiKeyChange,
  onRememberKeyChange,
  onCheckAccount,
  onClearKey,
  onSelectModel,
  onProbeModel,
  onProbeFreeModels,
  onOpenVoiceDrawer,
  onOpenHistoryDrawer,
}) => {
  const [openMenu, setOpenMenu] = useState<'model' | 'key' | null>(null);
  const [showKey, setShowKey] = useState(false);
  const [customModel, setCustomModel] = useState('');
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const isFreeSelected = isModelFreeById(selectedModel);
  const activeProbe = probes[selectedModel];
  const freeModels = FISH_ENGINE_MODELS.filter((m) => m.tier === 'free');
  const paidModels = FISH_ENGINE_MODELS.filter((m) => m.tier === 'paid');

  const voiceLabel = selectedVoice?.title
    ? selectedVoice.title
    : manualReferenceId.trim()
      ? `ID:${manualReferenceId.trim().slice(0, 6)}…`
      : '默认人声';

  const voiceAvatar = selectedVoice?.cover_image
    ? selectedVoice.cover_image.startsWith('http')
      ? selectedVoice.cover_image
      : `https://public-platform.r2.fish.audio/${selectedVoice.cover_image}`
    : null;

  return (
    <header className="top-bar" ref={barRef}>
      <div className="brand-pill">
        <div className="brand-dot-logo" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 12C6.8 7.5 12.2 6.2 18 10.2C19.1 11 19.8 11.5 20 12C19.8 12.5 19.1 13 18 13.8C12.2 17.8 6.8 16.5 4 12Z"
              fill="#fff"
            />
            <path d="M4 12L1 8.5V15.5L4 12Z" fill="#5ce1d6" />
          </svg>
        </div>
        <span className="brand-name">Fish Audio</span>
        <span className="brand-tag">Studio</span>
        <span className="brand-divider" aria-hidden="true" />
        <a
          href="https://github.com/Black-king/fish-tts-web"
          target="_blank"
          rel="noopener noreferrer"
          className="brand-repo-link"
          title="开源仓库 · Black-king/fish-tts-web"
          aria-label="在 GitHub 查看开源仓库 Black-king/fish-tts-web"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
          </svg>
        </a>
      </div>

      <div className="top-controls">
        {/* 1. Compact Model Dropdown */}
        <div className="popover-anchor">
          <button
            type="button"
            className={`pill-trigger ${openMenu === 'model' ? 'is-open' : ''}`}
            onClick={() => setOpenMenu((m) => (m === 'model' ? null : 'model'))}
            aria-expanded={openMenu === 'model'}
          >
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>
              {selectedModel}
            </span>
            <span className={isFreeSelected ? 'badge-free' : 'badge-paid'}>
              {isFreeSelected ? 'FREE' : 'PRO'}
            </span>
            {activeProbe?.status === 'available' && activeProbe.latencyMs && (
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  color: '#0f8a75',
                }}
              >
                {activeProbe.latencyMs}ms
              </span>
            )}
            <ChevronDown size={14} color="#688699" />
          </button>

          {openMenu === 'model' && (
            <div className="popover-panel" role="dialog" aria-label="选择语音引擎">
              <div className="popover-head">
                <span className="popover-title">选择引擎模型</span>
                <button
                  type="button"
                  className="mini-action-btn"
                  disabled={!apiKey.trim() || probingAll}
                  onClick={onProbeFreeModels}
                  title="零成本实测免费模型可用性与延迟"
                >
                  {probingAll ? (
                    <Loader2 size={11} className="spin" />
                  ) : (
                    <Radar size={11} />
                  )}
                  实测免费档
                </button>
              </div>

              <div className="model-group-title">免费海域 · $0</div>
              {freeModels.map((model) => {
                const probe = probes[model.id];
                const badge = evaluateModelEligibility(model, wallet, probe);
                return (
                  <div
                    key={model.id}
                    className={`model-option ${selectedModel === model.id ? 'is-active' : ''}`}
                    onClick={() => {
                      onSelectModel(model.id);
                      setOpenMenu(null);
                    }}
                  >
                    <div className="model-opt-left">
                      <div className="model-opt-id">
                        <span>{model.id}</span>
                        <span className="badge-free">FREE</span>
                      </div>
                      <div className="model-opt-sub">{badge.label}</div>
                    </div>
                    <button
                      type="button"
                      className="mini-action-btn"
                      disabled={!apiKey.trim() || probe?.status === 'probing'}
                      onClick={(e) => {
                        e.stopPropagation();
                        onProbeModel(model.id);
                      }}
                    >
                      {probe?.status === 'probing' ? (
                        <Loader2 size={11} className="spin" />
                      ) : (
                        '实测'
                      )}
                    </button>
                  </div>
                );
              })}

              <div className="model-group-title">付费深海</div>
              {paidModels.map((model) => {
                const probe = probes[model.id];
                const badge = evaluateModelEligibility(model, wallet, probe);
                return (
                  <div
                    key={model.id}
                    className={`model-option ${selectedModel === model.id ? 'is-active' : ''}`}
                    onClick={() => {
                      onSelectModel(model.id);
                      setOpenMenu(null);
                    }}
                  >
                    <div className="model-opt-left">
                      <div className="model-opt-id">
                        <span>{model.id}</span>
                        <span className="badge-paid">{model.priceDisplay}</span>
                      </div>
                      <div className="model-opt-sub">{badge.label}</div>
                    </div>
                    <button
                      type="button"
                      className="mini-action-btn"
                      disabled={!apiKey.trim() || probe?.status === 'probing'}
                      onClick={(e) => {
                        e.stopPropagation();
                        onProbeModel(model.id);
                      }}
                    >
                      {probe?.status === 'probing' ? (
                        <Loader2 size={11} className="spin" />
                      ) : (
                        '实测'
                      )}
                    </button>
                  </div>
                );
              })}

              <div
                style={{
                  display: 'flex',
                  gap: 6,
                  marginTop: 10,
                  paddingTop: 10,
                  borderTop: '1px solid rgba(13,43,62,0.08)',
                }}
              >
                <input
                  type="text"
                  className="clean-input mono"
                  value={customModel}
                  onChange={(e) => setCustomModel(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && customModel.trim()) {
                      onSelectModel(customModel.trim());
                      setCustomModel('');
                      setOpenMenu(null);
                    }
                  }}
                  placeholder="自定义模型 ID…"
                />
                <button
                  type="button"
                  className="solid-btn"
                  disabled={!customModel.trim()}
                  onClick={() => {
                    if (!customModel.trim()) return;
                    onSelectModel(customModel.trim());
                    setCustomModel('');
                    setOpenMenu(null);
                  }}
                >
                  使用
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 2. Voice Picker Pill (opens slide-over gallery) */}
        <button
          type="button"
          className="pill-trigger"
          onClick={() => {
            setOpenMenu(null);
            onOpenVoiceDrawer();
          }}
        >
          <span className="pill-mini-avatar">
            {voiceAvatar ? (
              <img src={voiceAvatar} alt="" />
            ) : (
              <Mic size={12} />
            )}
          </span>
          <span
            style={{
              maxWidth: 112,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {voiceLabel}
          </span>
          <ChevronDown size={14} color="#688699" />
        </button>

        {/* 3. History Drawer Trigger */}
        <button
          type="button"
          className="pill-trigger"
          onClick={() => {
            setOpenMenu(null);
            onOpenHistoryDrawer();
          }}
          title="本次生成的历史音频"
        >
          <History size={15} />
          <span>记录</span>
          {historyCount > 0 && <span className="badge-count">{historyCount}</span>}
        </button>

        {/* 4. API Key Popover Pill */}
        <div className="popover-anchor">
          <button
            type="button"
            className={`pill-trigger ${
              openMenu === 'key' ? 'is-open' : ''
            } ${!wallet && !apiKey.trim() ? 'needs-attention' : ''}`}
            onClick={() => setOpenMenu((m) => (m === 'key' ? null : 'key'))}
            aria-expanded={openMenu === 'key'}
          >
            {wallet ? (
              <>
                <span className="dot-live" />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                  ${wallet.credit.toFixed(2)}
                </span>
              </>
            ) : (
              <>
                <KeyRound size={14} />
                <span>{apiKey.trim() ? '待校验 Key' : '连接 Key'}</span>
              </>
            )}
          </button>

          {openMenu === 'key' && (
            <div className="popover-panel" role="dialog" aria-label="API Key 设置">
              <div className="popover-head">
                <span className="popover-title">Fish Audio API Key</span>
                <a
                  href="https://fish.audio/app/api-keys/"
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    fontSize: 11.5,
                    color: '#0f8a75',
                    textDecoration: 'none',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                  }}
                >
                  获取 Key <ExternalLink size={11} />
                </a>
              </div>

              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <input
                  type={showKey ? 'text' : 'password'}
                  className="clean-input mono"
                  value={apiKey}
                  onChange={(e) => onApiKeyChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && apiKey.trim()) onCheckAccount();
                  }}
                  placeholder="粘贴你的 API Key…"
                  autoComplete="off"
                  spellCheck={false}
                />
                <button
                  type="button"
                  className="icon-circle-btn"
                  onClick={() => setShowKey((s) => !s)}
                  title={showKey ? '隐藏' : '显示'}
                >
                  {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                {apiKey && (
                  <button
                    type="button"
                    className="icon-circle-btn"
                    onClick={onClearKey}
                    title="清空"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: 10,
                }}
              >
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 12,
                    color: '#688699',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={rememberKey}
                    onChange={(e) => onRememberKeyChange(e.target.checked)}
                    style={{ accentColor: '#0f8a75' }}
                  />
                  记住在本机
                </label>

                <button
                  type="button"
                  className="solid-btn mint"
                  disabled={checkingAccount || !apiKey.trim()}
                  onClick={onCheckAccount}
                >
                  {checkingAccount ? (
                    <Loader2 size={13} className="spin" />
                  ) : (
                    <RefreshCw size={13} />
                  )}
                  {wallet ? '刷新余额' : '连接检测'}
                </button>
              </div>

              {wallet && (
                <div
                  style={{
                    marginTop: 10,
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: 'rgba(15, 138, 117, 0.08)',
                    fontSize: 12,
                    fontFamily: 'var(--font-mono)',
                    color: '#0f6a5a',
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 6,
                  }}
                >
                  <span>余额 ${wallet.credit.toFixed(4)}</span>
                  {wallet.packageBalance !== null && (
                    <span>套餐 {wallet.packageBalance}</span>
                  )}
                  {wallet.hasFreeCredit && <span>含免费体验额</span>}
                </div>
              )}

              {accountError && (
                <div
                  style={{
                    marginTop: 8,
                    fontSize: 12,
                    color: '#c4371c',
                  }}
                >
                  {accountError}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
