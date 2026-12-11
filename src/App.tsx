import React, { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Flame,
  GraduationCap,
  Home,
  ListChecks,
  MessageCircle,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  CategoryId,
  LearningDirection,
  LearnMode,
  PartnerNote,
  TabId,
  UserProgress,
} from './types';
import {
  getDefaultProgress,
  getLevelInfo,
  getTodayKey,
  loadDirection,
  loadGlobalUserName,
  loadProgress,
  requestPersistentStorage,
  saveDirection,
  saveGlobalUserName,
  saveProgress,
  updateGrammarSynthesisSrs,
  updateSrsMap,
} from './utils/storage';
import { getVocabForDirection } from './data/curriculum';
import { getUiText } from './utils/i18n';
import { stopSpeaking } from './utils/speech';
import {
  claimNewUniqueSyncCode,
  connectMyAccountCloud,
  fetchFullAccountFromCloud,
  generateUniquePersonalSyncCode,
  loadMySyncCode,
  loadPartnerLink,
  mergeProgress,
  normalizeSyncCode,
  PartnerLink,
  pushMyProgressToCloud,
  pushPartnerLinkToCloud,
  saveMySyncCode,
  savePartnerLink,
  sendPartnerNoteToCloud,
  subscribeMyAccountProgress,
  subscribePartnerNotes,
  subscribePartnerReadOnly,
} from './utils/firebaseSync';
import { LaleMascot } from './components/LaleMascot';
import {
  DodoMiniHat,
  InkBook,
  InkChat,
  InkFlower,
  InkHouse,
  InkSpiral,
  InkStarBurst,
} from './components/DodoStampIcons';
import { HomeView } from './components/HomeView';
import { LearnView } from './components/LearnView';
import { GrammarAcademyView } from './components/GrammarAcademyView';
import { ConversationView } from './components/ConversationView';
import { StoriesView } from './components/StoriesView';
import { WordListView } from './components/WordListView';
import { ProgressView } from './components/ProgressView';

export function App() {
  const [direction, setDirection] = useState<LearningDirection>(() => loadDirection());
  const [progress, setProgress] = useState<UserProgress>(() =>
    loadProgress(loadDirection())
  );
  const [activeTab, setActiveTab] = useState<TabId>('vandaag');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>(() => {
    try {
      const saved = localStorage.getItem('dodo_last_category_v1') as CategoryId | null;
      return saved || 'meest-gebruikt';
    } catch {
      return 'meest-gebruikt';
    }
  });
  const [selectedMode, setSelectedMode] = useState<LearnMode>(() => {
    try {
      const saved = localStorage.getItem('dodo_last_mode_v1') as LearnMode | null;
      return saved || 'slimstampen';
    } catch {
      return 'slimstampen';
    }
  });
  const [learnViewMode, setLearnViewMode] = useState<'categories' | 'session'>(() => {
    try {
      const saved = localStorage.getItem('dodo_learn_screen_v1');
      return saved === 'session' ? 'session' : 'categories';
    } catch {
      return 'categories';
    }
  });
  const [toast, setToast] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState(() => loadGlobalUserName() || progress.userName || '');
  const [onboardingStep, setOnboardingStep] = useState<'name' | 'language'>(() =>
    loadGlobalUserName() ? 'language' : 'name'
  );
  const [onboardingMode, setOnboardingMode] = useState<'new' | 'code'>('new');
  const [onboardingCodeInput, setOnboardingCodeInput] = useState('');
  const [onboardingCodeLoading, setOnboardingCodeLoading] = useState(false);
  const [onboardingCodeError, setOnboardingCodeError] = useState<string | null>(null);
  const [mySyncCode, setMySyncCode] = useState<string>(() =>
    loadMySyncCode(loadGlobalUserName() || progress.userName)
  );
  const [mySyncStatus, setMySyncStatus] = useState<'idle' | 'connecting' | 'synced' | 'error'>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [syncingNow, setSyncingNow] = useState(false);
  const [partnerLink, setPartnerLink] = useState<PartnerLink | null>(() =>
    loadPartnerLink(loadDirection())
  );
  const [partnerSyncStatus, setPartnerSyncStatus] = useState<'idle' | 'connecting' | 'synced' | 'error'>('idle');
  const [partnerProgress, setPartnerProgress] = useState<UserProgress | null>(null);
  const [latestNote, setLatestNote] = useState<PartnerNote | null>(null);
  const [chatSubTab, setChatSubTab] = useState<'dialogues' | 'stories'>('dialogues');
  const applyingCloudRef = useRef(false);

  const ui = getUiText(direction);
  const vocabList = getVocabForDirection(direction);

  useEffect(() => {
    requestPersistentStorage();
  }, []);

  // Save locally + push ONLY your own progress to YOUR personal cloud account (never touches partner!)
  useEffect(() => {
    saveProgress(progress, direction);
    if (mySyncCode && !applyingCloudRef.current) {
      pushMyProgressToCloud(mySyncCode, direction, progress)
        .then(() => {
          setMySyncStatus('synced');
          setLastSyncedAt(Date.now());
        })
        .catch(() => setMySyncStatus('error'));
    }
  }, [progress, direction, mySyncCode]);

  // Automatic retry sync when device comes back online or app returns to foreground!
  const handleForceSyncNow = async (silent = false): Promise<void> => {
    if (!mySyncCode) return;
    if (!silent) setSyncingNow(true);
    setMySyncStatus('connecting');
    try {
      const otherDir: LearningDirection = direction === 'nl-tr' ? 'tr-nl' : 'nl-tr';
      const [activeRes, otherRes] = await Promise.all([
        connectMyAccountCloud(mySyncCode, direction, loadProgress(direction)),
        connectMyAccountCloud(mySyncCode, otherDir, loadProgress(otherDir)),
      ]);
      saveProgress(otherRes.mergedMine, otherDir);
      if (activeRes.cloudPartnerLink) {
        savePartnerLink(direction, activeRes.cloudPartnerLink);
        setPartnerLink(activeRes.cloudPartnerLink);
      }
      applyingCloudRef.current = true;
      setProgress(activeRes.mergedMine);
      setMySyncStatus('synced');
      setLastSyncedAt(Date.now());
      setTimeout(() => {
        applyingCloudRef.current = false;
      }, 150);
      if (!silent) {
        showToast(
          direction === 'tr-nl'
            ? '☁️ Tüm ilerlemen bulutla senkronize edildi!'
            : '☁️ Je voortgang is volledig gesynchroniseerd!'
        );
      }
    } catch {
      setMySyncStatus('error');
      if (!silent) {
        showToast(
          direction === 'tr-nl'
            ? '⚠️ Buluta ulaşılamadı. İnternetini kontrol et.'
            : '⚠️ Kan de cloud niet bereiken. Controleer je internet.'
        );
      }
    } finally {
      if (!silent) setSyncingNow(false);
    }
  };

  useEffect(() => {
    if (!mySyncCode) return;
    const onOnline = () => {
      handleForceSyncNow(true).catch(() => {});
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        handleForceSyncNow(true).catch(() => {});
      }
    };
    window.addEventListener('online', onOnline);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('online', onOnline);
      document.removeEventListener('visibilitychange', onVisible);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mySyncCode, direction]);

  // 1. Real-time personal account sync across all your own devices (for the active language)
  useEffect(() => {
    if (!mySyncCode) {
      setMySyncStatus('idle');
      return;
    }

    setMySyncStatus('connecting');
    let cancelled = false;

    connectMyAccountCloud(mySyncCode, direction, loadProgress(direction))
      .then(({ mergedMine, cloudUserName, cloudPartnerLink }) => {
        if (cancelled) return;
        if (cloudUserName && !loadGlobalUserName()) {
          saveGlobalUserName(cloudUserName);
        }
        if (cloudPartnerLink) {
          savePartnerLink(direction, cloudPartnerLink);
          setPartnerLink((prev) =>
            prev?.code === cloudPartnerLink.code &&
            prev?.partnerLang === cloudPartnerLink.partnerLang
              ? prev
              : cloudPartnerLink
          );
        }
        applyingCloudRef.current = true;
        setProgress(mergedMine);
        setMySyncStatus('synced');
        setLastSyncedAt(Date.now());
        setTimeout(() => {
          applyingCloudRef.current = false;
        }, 120);
      })
      .catch(() => {
        if (!cancelled) setMySyncStatus('error');
      });

    const unsub = subscribeMyAccountProgress(
      mySyncCode,
      direction,
      (myCloudProgress, cloudUserName, cloudPartnerLink, hasCloudPartnerLinksField) => {
        if (cancelled) return;
        setMySyncStatus('synced');
        if (cloudUserName && !loadGlobalUserName()) {
          saveGlobalUserName(cloudUserName);
        }
        if (hasCloudPartnerLinksField) {
          savePartnerLink(direction, cloudPartnerLink ?? null);
          setPartnerLink((prev) => {
            if (!cloudPartnerLink) return prev ? null : prev;
            if (
              prev?.code === cloudPartnerLink.code &&
              prev?.partnerLang === cloudPartnerLink.partnerLang
            ) {
              return prev;
            }
            return cloudPartnerLink;
          });
        }
        if (myCloudProgress) {
          setProgress((prev) => {
            const merged = mergeProgress(prev, myCloudProgress);
            const changed =
              merged.xp !== prev.xp ||
              merged.streak !== prev.streak ||
              merged.learnedWordIds.length !== prev.learnedWordIds.length ||
              merged.spokenWordIds.length !== prev.spokenWordIds.length ||
              (merged.completedGrammarIds?.length || 0) !== (prev.completedGrammarIds?.length || 0);
            if (!changed) return prev;
            applyingCloudRef.current = true;
            setTimeout(() => {
              applyingCloudRef.current = false;
            }, 120);
            return merged;
          });
        }
      },
      () => {
        if (!cancelled) setMySyncStatus('error');
      }
    );

    return () => {
      cancelled = true;
      unsub();
    };
  }, [mySyncCode, direction]);

  // 2. Real-time READ-ONLY partner subscription (independent per language — NEVER writes to partner!)
  useEffect(() => {
    if (!partnerLink) {
      setPartnerSyncStatus('idle');
      setPartnerProgress(null);
      setLatestNote(null);
      return;
    }

    setPartnerSyncStatus('connecting');
    let cancelled = false;

    const unsubPartner = subscribePartnerReadOnly(
      partnerLink,
      (pProg) => {
        if (cancelled) return;
        setPartnerProgress(pProg);
        setPartnerSyncStatus('synced');
      },
      () => {
        if (!cancelled) setPartnerSyncStatus('error');
      }
    );

    const unsubNotes = subscribePartnerNotes(mySyncCode, partnerLink.code, (note) => {
      if (!cancelled) setLatestNote(note);
    });

    return () => {
      cancelled = true;
      unsubPartner();
      unsubNotes();
    };
  }, [partnerLink, mySyncCode]);

  /**
   * Claims a brand-new unique Sync-Code for THIS user's current local progress (refuses duplicates!)
   */
  const handleClaimNewMySyncCode = async (newCode: string): Promise<string | null> => {
    const nlTr = direction === 'nl-tr' ? progress : loadProgress('nl-tr');
    const trNl = direction === 'tr-nl' ? progress : loadProgress('tr-nl');
    const userName = loadGlobalUserName() || progress.userName || '';
    const res = await claimNewUniqueSyncCode(newCode, userName, nlTr, trNl);
    if (!res.ok) {
      if (res.reason === 'taken') {
        return direction === 'tr-nl'
          ? `"${normalizeSyncCode(newCode)}" kodu zaten kullanımda! Lütfen başka benzersiz bir kod seç (veya kendi eski hesabına geçmek için alttaki "Hesaba geç" butonunu kullan).`
          : `De code "${normalizeSyncCode(newCode)}" is al in gebruik! Kies een andere unieke code (of gebruik "Wissel account" hieronder als dit jouw eigen account is).`;
      }
      if (res.reason === 'invalid') {
        return direction === 'tr-nl'
          ? 'En az 4 karakter (harf/rakam) gir.'
          : 'Vul minimaal 4 tekens (letters/cijfers) in.';
      }
      return direction === 'tr-nl'
        ? 'Buluta bağlanılamadı. İnternetini kontrol et.'
        : 'Kon geen verbinding maken met de cloud. Controleer je internet.';
    }
    setMySyncCode(res.code);
    showToast(
      direction === 'tr-nl'
        ? `🔑 Yeni benzersiz kodun "${res.code}" kaydedildi!`
        : `🔑 Jouw nieuwe unieke code "${res.code}" is opgeslagen!`
    );
    return null;
  };

  const handleGenerateFreshSyncCode = async (): Promise<void> => {
    const userName = loadGlobalUserName() || progress.userName || 'dodo';
    const fresh = await generateUniquePersonalSyncCode(userName);
    await handleClaimNewMySyncCode(fresh);
  };

  /**
   * Cleanly switches this device to an existing personal cloud account (NO merging with old local profile!)
   */
  const handleSwitchAccountByCode = async (code: string): Promise<string | null> => {
    const clean = normalizeSyncCode(code);
    if (clean.length < 4) {
      return direction === 'tr-nl'
        ? 'Lütfen en az 4 karakter gir.'
        : 'Vul minimaal 4 tekens in.';
    }
    try {
      const account = await fetchFullAccountFromCloud(clean);
      if (!account.exists) {
        return direction === 'tr-nl'
          ? `"${clean}" koduna ait hesap bulunamadı. Yazımı kontrol et!`
          : `Geen account gevonden voor "${clean}". Controleer de spelling!`;
      }

      const restoredName = account.userName || 'Friend';
      saveGlobalUserName(restoredName);
      setNameInput(restoredName);
      saveMySyncCode(clean);
      setMySyncCode(clean);

      // Cleanly replace local profiles with the cloud account (no mixing with old local data!)
      const freshNlTr: UserProgress = account.nl_tr
        ? { ...getDefaultProgress(), ...account.nl_tr, userName: restoredName, onboarded: true }
        : { ...getDefaultProgress(), userName: restoredName, onboarded: true };
      const freshTrNl: UserProgress = account.tr_nl
        ? { ...getDefaultProgress(), ...account.tr_nl, userName: restoredName, onboarded: true }
        : { ...getDefaultProgress(), userName: restoredName, onboarded: true };

      saveProgress(freshNlTr, 'nl-tr');
      saveProgress(freshTrNl, 'tr-nl');
      savePartnerLink('nl-tr', account.partnerLinks?.nl_tr ?? null);
      savePartnerLink('tr-nl', account.partnerLinks?.tr_nl ?? null);

      const nextActiveProg = direction === 'tr-nl' ? freshTrNl : freshNlTr;
      const nextPartner = direction === 'tr-nl' ? account.partnerLinks?.tr_nl ?? null : account.partnerLinks?.nl_tr ?? null;
      applyingCloudRef.current = true;
      setProgress(nextActiveProg);
      setPartnerLink(nextPartner);
      setTimeout(() => {
        applyingCloudRef.current = false;
      }, 200);

      showToast(
        direction === 'tr-nl'
          ? `🔄 "${restoredName}" (${clean}) hesabına geçildi!`
          : `🔄 Gewisseld naar account "${restoredName}" (${clean})!`
      );
      return null;
    } catch {
      return direction === 'tr-nl'
        ? 'Buluta bağlanılamadı. İnternetini kontrol et.'
        : 'Kon geen verbinding maken met de cloud. Controleer je internet.';
    }
  };

  /**
   * Logs out cleanly on this device (cloud data stays 100% safe!) and returns to Start as new / Start with code
   */
  const handleLogoutDevice = () => {
    stopSpeaking();
    try {
      localStorage.removeItem('lale_turks_progress_v1');
      localStorage.removeItem('lale_turks_progress_backup_v1');
      localStorage.removeItem('dodo_dutch_progress_v1');
      localStorage.removeItem('dodo_dutch_progress_backup_v1');
      localStorage.removeItem('dodo_global_username_v1');
      localStorage.removeItem('dodo_my_sync_code_v1');
      localStorage.removeItem('dodo_partner_link_v2_nl-tr');
      localStorage.removeItem('dodo_partner_link_v2_tr-nl');
    } catch {
      // ignore
    }
    applyingCloudRef.current = true;
    const fresh = getDefaultProgress();
    setProgress(fresh);
    setNameInput('');
    setOnboardingStep('name');
    setOnboardingMode('code');
    setOnboardingCodeInput('');
    setOnboardingCodeError(null);
    setMySyncCode('');
    setPartnerLink(null);
    setPartnerProgress(null);
    setLatestNote(null);
    setActiveTab('vandaag');
    setTimeout(() => {
      applyingCloudRef.current = false;
    }, 200);
  };

  const handleChangeGlobalName = (newName: string) => {
    const clean = newName.trim();
    if (!clean) return;
    saveGlobalUserName(clean);
    setNameInput(clean);
    // Update both languages locally so name is consistent everywhere!
    const otherDir: LearningDirection = direction === 'nl-tr' ? 'tr-nl' : 'nl-tr';
    const otherProg = loadProgress(otherDir);
    saveProgress({ ...otherProg, userName: clean, onboarded: true }, otherDir);
    setProgress((prev) => ({ ...prev, userName: clean, onboarded: true }));
    showToast(
      direction === 'tr-nl'
        ? `✅ Adın tüm diller için "${clean}" olarak güncellendi!`
        : `✅ Je naam is voor alle talen gewijzigd naar "${clean}"!`
    );
  };

  const handleConnectPartner = (link: PartnerLink) => {
    savePartnerLink(direction, link);
    setPartnerLink(link);
    if (mySyncCode) {
      pushPartnerLinkToCloud(mySyncCode, direction, link).catch(() => {});
    }
    showToast(
      direction === 'tr-nl'
        ? `💛 "${link.code}" takip ediliyor (salt okunur)!`
        : `💛 Je volgt nu "${link.code}" (alleen-lezen)!`
    );
  };

  const handleDisconnectPartner = () => {
    savePartnerLink(direction, null);
    setPartnerLink(null);
    setPartnerProgress(null);
    setLatestNote(null);
    setPartnerSyncStatus('idle');
    if (mySyncCode) {
      pushPartnerLinkToCloud(mySyncCode, direction, null).catch(() => {});
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const handleFinishNameStep = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nameInput.trim() || 'Friend';
    saveGlobalUserName(clean);
    setNameInput(clean);
    setOnboardingStep('language');
  };

  const handleStartWithExistingCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = normalizeSyncCode(onboardingCodeInput);
    if (clean.length < 4) {
      setOnboardingCodeError('Please enter at least 4 characters.');
      return;
    }
    setOnboardingCodeLoading(true);
    setOnboardingCodeError(null);
    try {
      const account = await fetchFullAccountFromCloud(clean);
      if (!account.exists) {
        setOnboardingCodeError(
          `No account found for "${clean}". Check the spelling or start as new!`
        );
        setOnboardingCodeLoading(false);
        return;
      }

      // Restore global name + BOTH language tracks locally BEFORE starting!
      const restoredName = account.userName || 'Friend';
      saveGlobalUserName(restoredName);
      setNameInput(restoredName);
      saveMySyncCode(clean);
      setMySyncCode(clean);

      const mergedNlTr = mergeProgress(loadProgress('nl-tr'), account.nl_tr);
      const mergedTrNl = mergeProgress(loadProgress('tr-nl'), account.tr_nl);
      const finalNlTr: UserProgress = { ...mergedNlTr, userName: restoredName, onboarded: true };
      const finalTrNl: UserProgress = { ...mergedTrNl, userName: restoredName, onboarded: true };

      saveProgress(finalNlTr, 'nl-tr');
      saveProgress(finalTrNl, 'tr-nl');
      savePartnerLink('nl-tr', account.partnerLinks?.nl_tr ?? null);
      savePartnerLink('tr-nl', account.partnerLinks?.tr_nl ?? null);

      // Pick the language with the highest XP (or default to nl-tr)
      const bestDir: LearningDirection =
        (finalTrNl.xp || 0) > (finalNlTr.xp || 0) ? 'tr-nl' : 'nl-tr';
      saveDirection(bestDir);
      applyingCloudRef.current = true;
      setDirection(bestDir);
      setProgress(bestDir === 'tr-nl' ? finalTrNl : finalNlTr);
      setPartnerLink(
        bestDir === 'tr-nl'
          ? account.partnerLinks?.tr_nl ?? null
          : account.partnerLinks?.nl_tr ?? null
      );
      setTimeout(() => {
        applyingCloudRef.current = false;
      }, 150);

      showToast(`☁️ Welcome back, ${restoredName}! Progress restored!`);
    } catch {
      setOnboardingCodeError('Could not connect to cloud. Check your internet connection.');
    } finally {
      setOnboardingCodeLoading(false);
    }
  };

  const handlePickOnboardingLanguage = (chosen: LearningDirection) => {
    stopSpeaking();
    const globalName = loadGlobalUserName() || nameInput.trim() || 'Friend';
    saveGlobalUserName(globalName);
    saveDirection(chosen);
    const nextProgress = {
      ...loadProgress(chosen),
      userName: globalName,
      onboarded: true,
    };
    saveProgress(nextProgress, chosen);
    if (!mySyncCode) {
      generateUniquePersonalSyncCode(globalName).then((freshCode) => {
        saveMySyncCode(freshCode);
        setMySyncCode(freshCode);
      });
    }
    setDirection(chosen);
    setProgress(nextProgress);
    setPartnerLink(loadPartnerLink(chosen));
  };

  const handleToggleDirection = () => {
    stopSpeaking();
    const nextDir: LearningDirection = direction === 'nl-tr' ? 'tr-nl' : 'nl-tr';
    saveDirection(nextDir);
    const nextProgress = loadProgress(nextDir);
    setDirection(nextDir);
    setProgress(nextProgress);
    setPartnerLink(loadPartnerLink(nextDir));
    setActiveTab('vandaag');
    showToast(
      nextDir === 'tr-nl'
        ? '🇳🇱 Hollandaca öğrenme moduna geçildi!'
        : '🇹🇷 Terug naar Turks leren!'
    );
  };

  useEffect(() => {
    try {
      localStorage.setItem('dodo_last_category_v1', selectedCategory);
      localStorage.setItem('dodo_last_mode_v1', selectedMode);
      localStorage.setItem('dodo_learn_screen_v1', learnViewMode);
    } catch {
      // ignore
    }
  }, [selectedCategory, selectedMode, learnViewMode]);

  const handleJumpToLearn = (cat: CategoryId, mode: LearnMode) => {
    setSelectedCategory(cat);
    setSelectedMode(mode);
    setLearnViewMode('session');
    setActiveTab('leren');
  };

  const handleOpenCategories = () => {
    setLearnViewMode('categories');
    setActiveTab('leren');
  };

  const handleSendPartnerNote = (targetText: string, nativeText: string) => {
    if (!partnerLink || !mySyncCode) return;
    const note: PartnerNote = {
      id: `${Date.now()}`,
      fromDir: direction,
      fromName: progress.userName || ui.greetings.friend,
      targetText,
      nativeText,
      createdAt: Date.now(),
    };
    setLatestNote(note);
    sendPartnerNoteToCloud(mySyncCode, partnerLink.code, note).catch(() => {});
    showToast(
      direction === 'tr-nl'
        ? '💌 Partnerine gönderildi!'
        : '💌 Verstuurd naar je partner!'
    );
  };

  const handleSrsReview = (wordId: string, remembered: boolean) => {
    setProgress((prev) => {
      const nextSrs = updateSrsMap(prev.srsData, wordId, remembered);
      const xpAdd = remembered ? 10 : 2;
      showToast(
        remembered
          ? direction === 'tr-nl'
            ? '🧠 +10 XP! Hafızanda güçlendi!'
            : '🧠 +10 XP! Sterker in je geheugen!'
          : direction === 'tr-nl'
          ? '🔁 Yarın tekrar karşına çıkacak!'
          : '🔁 Komt morgen weer terug!'
      );
      return {
        ...prev,
        xp: prev.xp + xpAdd,
        srsData: nextSrs,
        dailyCounts: {
          ...prev.dailyCounts,
          srsReviewsDone: (prev.dailyCounts.srsReviewsDone || 0) + 1,
        },
      };
    });
  };

  const handleMarkLearned = (wordId: string) => {
    setProgress((prev) => {
      const already = prev.learnedWordIds.includes(wordId);
      const nextSrs = updateSrsMap(prev.srsData, wordId, true);
      if (already) {
        return { ...prev, srsData: nextSrs };
      }
      showToast(ui.toasts.learned);
      return {
        ...prev,
        xp: prev.xp + 15,
        learnedWordIds: [...prev.learnedWordIds, wordId],
        srsData: nextSrs,
        dailyCounts: {
          ...prev.dailyCounts,
          wordsLearned: prev.dailyCounts.wordsLearned + 1,
        },
      };
    });
  };

  const handleFlashcardResult = (wordId: string, known: boolean) => {
    setProgress((prev) => {
      const learned =
        known && !prev.learnedWordIds.includes(wordId)
          ? [...prev.learnedWordIds, wordId]
          : prev.learnedWordIds;
      const nextSrs = updateSrsMap(prev.srsData, wordId, known);
      const xpAdd = known ? 10 : 3;
      showToast(known ? ui.toasts.flashKnown : ui.toasts.flashReview);
      return {
        ...prev,
        xp: prev.xp + xpAdd,
        learnedWordIds: learned,
        srsData: nextSrs,
        dailyCounts: {
          ...prev.dailyCounts,
          flashcardsDone: prev.dailyCounts.flashcardsDone + 1,
        },
      };
    });
  };

  const handleSpokenSuccess = (wordId: string) => {
    setProgress((prev) => {
      const spoken = prev.spokenWordIds.includes(wordId)
        ? prev.spokenWordIds
        : [...prev.spokenWordIds, wordId];
      const learned = prev.learnedWordIds.includes(wordId)
        ? prev.learnedWordIds
        : [...prev.learnedWordIds, wordId];
      const nextSrs = updateSrsMap(prev.srsData, wordId, true);
      showToast(ui.toasts.spoken);
      return {
        ...prev,
        xp: prev.xp + 20,
        spokenWordIds: spoken,
        learnedWordIds: learned,
        srsData: nextSrs,
        dailyCounts: {
          ...prev.dailyCounts,
          spokenDone: prev.dailyCounts.spokenDone + 1,
        },
      };
    });
  };

  const handleListenAudio = () => {
    setProgress((prev) => ({
      ...prev,
      dailyCounts: {
        ...prev.dailyCounts,
        audioListened: prev.dailyCounts.audioListened + 1,
      },
    }));
  };

  const handleClaimQuest = (questId: string, xpReward: number) => {
    setProgress((prev) => {
      if (prev.dailyCounts.claimedQuestIds.includes(questId)) return prev;
      showToast(ui.toasts.quest(xpReward));
      return {
        ...prev,
        xp: prev.xp + xpReward,
        dailyCounts: {
          ...prev.dailyCounts,
          claimedQuestIds: [...prev.dailyCounts.claimedQuestIds, questId],
        },
      };
    });
  };

  const handleCompleteConversation = (
    scenarioId: string,
    xpReward: number,
    mode?: 'beginner' | 'build' | 'advanced'
  ) => {
    setProgress((prev) => {
      showToast(ui.toasts.chat(xpReward));
      const existing = prev.completedConversations?.[scenarioId];
      const nextModes = mode
        ? Array.from(new Set([...(existing?.modes || []), mode]))
        : existing?.modes || ['beginner'];
      return {
        ...prev,
        xp: prev.xp + xpReward,
        completedConversations: {
          ...(prev.completedConversations || {}),
          [scenarioId]: {
            modes: nextModes,
            lastDate: getTodayKey(),
          },
        },
      };
    });
  };

  const handleCompleteGrammarModule = (moduleId: string, xpReward: number) => {
    setProgress((prev) => {
      const existing = prev.completedGrammarIds || [];
      const isSynthesis = moduleId.includes('-syn-');
      const alreadyDone = existing.includes(moduleId);

      // Regular lessons can only be completed once for XP; Synthesis exams can be re-reviewed after 7/30 days!
      if (alreadyDone && !isSynthesis) return prev;

      const nextGrammarSrs = isSynthesis
        ? updateGrammarSynthesisSrs(prev.grammarSrs, moduleId)
        : prev.grammarSrs;
      const reviewCount = nextGrammarSrs?.[moduleId]?.reviewCount || 1;
      const nextDays = reviewCount === 1 ? 7 : 30;

      showToast(
        isSynthesis
          ? direction === 'tr-nl'
            ? `🏆 Sentez sınavı tamamlandı! +${xpReward} XP • ${nextDays} gün sonra tekrar`
            : `🏆 Meesterproef gehaald! +${xpReward} XP • Herhaling over ${nextDays} dagen`
          : direction === 'tr-nl'
          ? `🎓 Dil bilgisi dersi tamamlandı! +${xpReward} XP`
          : `🎓 Grammatica-module voltooid! +${xpReward} XP`
      );
      return {
        ...prev,
        xp: prev.xp + xpReward,
        completedGrammarIds: alreadyDone ? existing : [...existing, moduleId],
        grammarSrs: nextGrammarSrs,
      };
    });
  };

  const handleFinishOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    setProgress((prev) => ({
      ...prev,
      userName: nameInput.trim() || ui.greetings.friend,
      onboarded: true,
    }));
  };

  const levelInfo = getLevelInfo(progress.xp, direction);
  const fluencyPct = Math.round(
    (progress.learnedWordIds.length / vocabList.length) * 100
  );

  const navItems: {
    id: TabId;
    label: string;
    shortLabel: string;
    icon: React.ElementType;
  }[] = [
    { id: 'vandaag', label: ui.nav.vandaag, shortLabel: ui.nav.vandaag, icon: InkHouse },
    { id: 'leren', label: ui.nav.leren, shortLabel: ui.nav.leren, icon: InkBook },
    {
      id: 'grammatica',
      label: direction === 'tr-nl' ? 'Dil Bilgisi' : 'Grammatica',
      shortLabel: direction === 'tr-nl' ? 'Dil B.' : 'Regels',
      icon: InkSpiral,
    },
    { id: 'gesprek', label: ui.nav.gesprek, shortLabel: ui.nav.gesprek, icon: InkChat },
    {
      id: 'woorden',
      label: ui.nav.woorden,
      shortLabel: direction === 'tr-nl' ? 'Kelime' : 'Lijst',
      icon: InkFlower,
    },
    {
      id: 'voortgang',
      label: ui.nav.voortgang,
      shortLabel: direction === 'tr-nl' ? 'Puan' : 'Score',
      icon: InkStarBurst,
    },
  ];

  return (
    <div className="app-shell">
      {/* XP Toast */}
      {toast && (
        <div className="xp-toast">
          <Sparkles size={15} color="#FFD466" />
          {toast}
        </div>
      )}

      {/* Friendly 2-Step Onboarding Modal (Step 1: Start as New OR Start with Sync-Code, Step 2: Language) */}
      {!progress.onboarded && (
        <div className="onboarding-overlay">
          {onboardingStep === 'name' ? (
            <div className="onboarding-card">
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
                <LaleMascot mood="happy" size={102} />
              </div>
              <span className="mono-label">WELCOME • WELKOM • HOŞ GELDİN</span>
              <h1 className="serif-title" style={{ fontSize: 28, marginTop: 4 }}>
                Hi! I’m Dodo
              </h1>

              {/* Choice Switcher: Start as new vs. Start with existing Sync-Code */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 6,
                  background: 'rgba(31, 30, 28, 0.06)',
                  padding: 4,
                  borderRadius: 16,
                  marginTop: 14,
                }}
              >
                <button
                  type="button"
                  className={`mode-tab ${onboardingMode === 'new' ? 'active' : ''}`}
                  style={{ flexDirection: 'row', justifyContent: 'center', padding: '9px 8px', fontSize: 12.5 }}
                  onClick={() => {
                    setOnboardingMode('new');
                    setOnboardingCodeError(null);
                  }}
                >
                  ✨ Start as new
                </button>
                <button
                  type="button"
                  className={`mode-tab ${onboardingMode === 'code' ? 'active' : ''}`}
                  style={{ flexDirection: 'row', justifyContent: 'center', padding: '9px 8px', fontSize: 12.5 }}
                  onClick={() => {
                    setOnboardingMode('code');
                    setOnboardingCodeError(null);
                  }}
                >
                  🔑 Start with code
                </button>
              </div>

              {onboardingMode === 'new' ? (
                <form onSubmit={handleFinishNameStep}>
                  <p
                    style={{
                      fontSize: 14,
                      color: 'var(--ink-muted)',
                      marginTop: 12,
                      lineHeight: 1.45,
                    }}
                  >
                    What’s your name? Your name will be saved for all languages!
                  </p>
                  <input
                    type="text"
                    className="search-input"
                    style={{ paddingLeft: 18, marginTop: 14, textAlign: 'center' }}
                    placeholder="Your name..."
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="btn-coral"
                    style={{ width: '100%', marginTop: 14, padding: '14px' }}
                    disabled={!nameInput.trim()}
                  >
                    Continue →
                  </button>
                </form>
              ) : (
                <form onSubmit={handleStartWithExistingCode}>
                  <p
                    style={{
                      fontSize: 14,
                      color: 'var(--ink-muted)',
                      marginTop: 12,
                      lineHeight: 1.45,
                    }}
                  >
                    Enter your personal Sync-Code to restore all your progress before starting:
                  </p>
                  <input
                    type="text"
                    className="search-input"
                    style={{
                      paddingLeft: 18,
                      marginTop: 14,
                      textAlign: 'center',
                      fontFamily: 'monospace',
                      fontSize: 16,
                    }}
                    placeholder="e.g. nick-4821"
                    value={onboardingCodeInput}
                    onChange={(e) => {
                      setOnboardingCodeInput(e.target.value);
                      setOnboardingCodeError(null);
                    }}
                    autoFocus
                  />
                  {onboardingCodeError && (
                    <div
                      style={{
                        marginTop: 10,
                        padding: '9px 12px',
                        borderRadius: 12,
                        background: 'var(--coral-soft)',
                        color: '#8A2B18',
                        fontSize: 12.5,
                        fontWeight: 600,
                      }}
                    >
                      {onboardingCodeError}
                    </div>
                  )}
                  <button
                    type="submit"
                    className="btn-dark"
                    style={{ width: '100%', marginTop: 14, padding: '14px' }}
                    disabled={onboardingCodeLoading || normalizeSyncCode(onboardingCodeInput).length < 4}
                  >
                    {onboardingCodeLoading ? 'Restoring progress...' : '🔑 Restore & Start →'}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="onboarding-card">
              <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 4 }}>
                <button
                  type="button"
                  className="btn-soft"
                  style={{ padding: '5px 11px', fontSize: 12 }}
                  onClick={() => setOnboardingStep('name')}
                >
                  ← Back
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                <LaleMascot mood="happy" size={104} />
              </div>
              <span className="mono-label">NICE TO MEET YOU, {(nameInput || 'FRIEND').toUpperCase()}!</span>
              <h1 className="serif-title" style={{ fontSize: 27, marginTop: 4 }}>
                Which language?
              </h1>
              <p
                style={{
                  fontSize: 14,
                  color: 'var(--ink-muted)',
                  marginTop: 6,
                  lineHeight: 1.45,
                }}
              >
                Kies je taal / Dilini seç
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
                <button
                  type="button"
                  onClick={() => handlePickOnboardingLanguage('nl-tr')}
                  style={{
                    background: '#FFD466',
                    border: '1.5px solid var(--ink)',
                    borderRadius: 22,
                    padding: '16px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    textAlign: 'left',
                  }}
                >
                  <span style={{ fontSize: 30 }}>🇹🇷</span>
                  <div>
                    <strong style={{ fontSize: 16, display: 'block' }}>
                      Ik wil Turks leren
                    </strong>
                    <span style={{ fontSize: 12.5, color: 'rgba(31,30,28,0.75)' }}>
                      App in het Nederlands • Vanaf 0
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handlePickOnboardingLanguage('tr-nl')}
                  style={{
                    background: '#A8D5FF',
                    border: '1.5px solid var(--ink)',
                    borderRadius: 22,
                    padding: '16px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    textAlign: 'left',
                  }}
                >
                  <span style={{ fontSize: 30 }}>🇳🇱</span>
                  <div>
                    <strong style={{ fontSize: 16, display: 'block' }}>
                      Hollandaca öğrenmek istiyorum
                    </strong>
                    <span style={{ fontSize: 12.5, color: 'rgba(31,30,28,0.75)' }}>
                      Uygulama Türkçe • Sıfırdan başla
                    </span>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* DESKTOP SIDEBAR (Web Version >= 900px) */}
      <aside className="desktop-sidebar" aria-label="Hoofdmenu">
        <div>
          <div className="brand-mark">
            <LaleMascot mood="happy" size={50} animate={false} />
            <div>
              <div className="brand-title">Dodo</div>
              <div className="mono-label" style={{ fontSize: 10 }}>
                {ui.appTagline}
              </div>
            </div>
          </div>

          {/* Corner Flag Switcher on Desktop */}
          <button
            className="flag-switch-btn"
            style={{ width: '100%', justifyContent: 'center', marginTop: 14 }}
            onClick={handleToggleDirection}
            title="Wissel taalrichting (NL ⇄ TR)"
          >
            {ui.switchLabel}
          </button>

          <nav className="sidebar-nav">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`sidebar-nav-btn ${activeTab === item.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Stats Card — themed by your Level! */}
        <div
          className="sidebar-stats-card"
          style={{
            background: levelInfo.cardBg,
            borderColor: levelInfo.cardBorder,
            cursor: 'pointer',
          }}
          onClick={() => setActiveTab('voortgang')}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="stat-pill streak" style={{ padding: '4px 10px', fontSize: 12 }}>
              <Flame size={13} fill="#FF7862" /> {progress.streak}d
            </div>
            <div className="stat-pill xp" style={{ padding: '4px 10px', fontSize: 12 }}>
              <Zap size={13} fill="#FFD466" /> {progress.xp} XP
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: levelInfo.accentColor }}>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <DodoMiniHat size={16} /> Level {levelInfo.level}
              </strong>
              <span className="mono-label" style={{ color: levelInfo.accentColor }}>
                {levelInfo.currentLevelXp}/{levelInfo.nextLevelXp} XP
              </span>
            </div>
            <div style={{ fontSize: 12, color: levelInfo.accentColor, opacity: 0.9, marginTop: 2, fontWeight: 600 }}>
              {levelInfo.title}
            </div>
            <div className="quest-bar-wrap" style={{ marginTop: 8, background: 'rgba(255,255,255,0.65)' }}>
              <div
                className="quest-bar-fill"
                style={{ width: `${Math.max(levelInfo.percent, 5)}%`, background: levelInfo.accentColor }}
              />
            </div>
          </div>
        </div>
      </aside>

      {/* MOBILE TOP HEADER (< 900px) — clean, uncluttered single-row pills */}
      <header className="top-bar">
        <div className="brand-mark" style={{ flexShrink: 0 }}>
          <LaleMascot mood="happy" size={42} animate={false} />
          <span className="brand-title">Dodo</span>
        </div>
        <div className="header-pills" style={{ gap: 6, flexShrink: 0 }}>
          <button
            type="button"
            className="stat-pill"
            onClick={() => setActiveTab('voortgang')}
            style={{
              background: levelInfo.cardBg,
              borderColor: levelInfo.cardBorder,
              color: levelInfo.accentColor,
              cursor: 'pointer',
              padding: '5px 10px',
              fontSize: 12,
              fontWeight: 800,
              whiteSpace: 'nowrap',
            }}
            title={`Level ${levelInfo.level} • ${progress.xp} XP`}
          >
            <DodoMiniHat size={15} /> Lvl {levelInfo.level}
          </button>
          <div className="stat-pill streak" style={{ padding: '5px 9px', fontSize: 12, whiteSpace: 'nowrap' }}>
            <Flame size={13} fill="#FF7862" />
            {progress.streak}
          </div>
          <button
            className="flag-switch-btn"
            style={{ padding: '5px 10px', whiteSpace: 'nowrap' }}
            onClick={handleToggleDirection}
            title="Wissel taalrichting (NL ⇄ TR)"
            aria-label={ui.switchLabel}
          >
            {ui.switchShort}
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="main-content">
        {activeTab === 'vandaag' && (
          <HomeView
            direction={direction}
            progress={progress}
            mySyncCode={mySyncCode}
            partnerLink={partnerLink}
            partnerSyncStatus={partnerSyncStatus}
            partnerProgress={partnerProgress}
            latestNote={latestNote}
            onConnectPartner={handleConnectPartner}
            onDisconnectPartner={handleDisconnectPartner}
            onSendPartnerNote={handleSendPartnerNote}
            onSrsReview={handleSrsReview}
            onJumpToLearn={handleJumpToLearn}
            onOpenCategories={handleOpenCategories}
            onOpenGrammar={() => setActiveTab('grammatica')}
            onOpenConversations={() => setActiveTab('gesprek')}
            onClaimQuest={handleClaimQuest}
            onListenAudio={handleListenAudio}
          />
        )}

        {activeTab === 'leren' && (
          <LearnView
            direction={direction}
            viewMode={learnViewMode}
            selectedCategory={selectedCategory}
            selectedMode={selectedMode}
            progress={progress}
            onSelectCategory={(cat) => {
              setSelectedCategory(cat);
              setLearnViewMode('session');
            }}
            onShowCategories={() => setLearnViewMode('categories')}
            onSelectMode={setSelectedMode}
            onMarkLearned={handleMarkLearned}
            onFlashcardResult={handleFlashcardResult}
            onSpokenSuccess={handleSpokenSuccess}
            onListenAudio={handleListenAudio}
          />
        )}

        {activeTab === 'grammatica' && (
          <GrammarAcademyView
            direction={direction}
            progress={progress}
            onCompleteModule={handleCompleteGrammarModule}
            onListenAudio={handleListenAudio}
          />
        )}

        {activeTab === 'gesprek' && (
          <div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 6,
                background: 'rgba(31, 30, 28, 0.06)',
                padding: 5,
                borderRadius: 16,
                marginBottom: 16,
                maxWidth: 420,
              }}
            >
              <button
                className={`mode-tab ${chatSubTab === 'dialogues' ? 'active' : ''}`}
                style={{ flexDirection: 'row', justifyContent: 'center', padding: '10px' }}
                onClick={() => setChatSubTab('dialogues')}
              >
                💬 {direction === 'tr-nl' ? 'Sohbetler (16)' : 'Gesprekken (16)'}
              </button>
              <button
                className={`mode-tab ${chatSubTab === 'stories' ? 'active' : ''}`}
                style={{ flexDirection: 'row', justifyContent: 'center', padding: '10px' }}
                onClick={() => setChatSubTab('stories')}
              >
                📖 {direction === 'tr-nl' ? 'Hikayeler (12)' : 'Verhalen (12)'}
              </button>
            </div>

            {chatSubTab === 'dialogues' ? (
              <ConversationView
                direction={direction}
                completedConversations={progress.completedConversations}
                onCompleteConversation={handleCompleteConversation}
                onListenAudio={handleListenAudio}
              />
            ) : (
              <StoriesView
                direction={direction}
                learnedWordIds={progress.learnedWordIds}
                onSaveWordToSrs={(wordId, label) => {
                  setProgress((prev) => {
                    const learned = prev.learnedWordIds.includes(wordId)
                      ? prev.learnedWordIds
                      : [...prev.learnedWordIds, wordId];
                    const nextSrs = {
                      ...(prev.srsData || {}),
                      [wordId]: {
                        level: 0,
                        nextReviewDate: getTodayKey(),
                      },
                    };
                    return {
                      ...prev,
                      xp: prev.xp + 5,
                      learnedWordIds: learned,
                      srsData: nextSrs,
                    };
                  });
                  showToast(
                    direction === 'tr-nl'
                      ? `🔖 "${label}" SRS tekrarına eklendi! (+5 XP)`
                      : `🔖 "${label}" toegevoegd aan je SRS-herhaling! (+5 XP)`
                  );
                }}
                onCompleteStory={handleCompleteConversation}
                onListenAudio={handleListenAudio}
              />
            )}
          </div>
        )}

        {activeTab === 'woorden' && (
          <WordListView
            direction={direction}
            progress={progress}
            onStartLearning={() => handleJumpToLearn('meest-gebruikt', 'les')}
            onListenAudio={handleListenAudio}
            onMarkLearned={handleMarkLearned}
          />
        )}

        {activeTab === 'voortgang' && (
          <ProgressView
            direction={direction}
            progress={progress}
            mySyncCode={mySyncCode}
            mySyncStatus={mySyncStatus}
            lastSyncedAt={lastSyncedAt}
            syncingNow={syncingNow}
            onForceSyncNow={() => handleForceSyncNow(false)}
            partnerLink={partnerLink}
            partnerSyncStatus={partnerSyncStatus}
            partnerProgress={partnerProgress}
            latestNote={latestNote}
            onSwitchAccountByCode={handleSwitchAccountByCode}
            onClaimNewMySyncCode={handleClaimNewMySyncCode}
            onGenerateFreshSyncCode={handleGenerateFreshSyncCode}
            onLogoutDevice={handleLogoutDevice}
            onChangeGlobalName={handleChangeGlobalName}
            onConnectPartner={handleConnectPartner}
            onDisconnectPartner={handleDisconnectPartner}
            onSendPartnerNote={handleSendPartnerNote}
            onRestoreProgress={(restored) => {
              setProgress(restored);
              showToast(ui.toasts.restored);
            }}
          />
        )}
      </main>

      {/* MOBILE FLOATING BOTTOM NAV (< 900px) */}
      <div className="bottom-nav-wrap">
        <nav className="bottom-nav" aria-label="Mobiele navigatie">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={18} />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default App;
