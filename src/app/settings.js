import React, { useState } from 'react';
import { View, Text, Switch, Pressable, TextInput, Share, ActivityIndicator, Linking } from 'react-native';
import { Alert, toast } from '../services/dialog';
import { router } from 'expo-router';
import { setAiOverride, testAi, loadAiKey } from '../services/ai';
import { setAiKey, maskKey } from '../services/secrets';
import { exportBackupFile, buildBackup, pickBackupFile, parseBackup, summaryText, summarize } from '../services/backup';
import { TactileActionButton } from '../components/kit';
import { useStore, getStateSnapshotForCloud } from '../store';
import { useTheme, fonts, radius } from '../theme';
import { Screen, T, Card, Button, Row, Sheet, Chip } from '../components/ui';
import Icon from '../components/Icon';
import Duck, { DuckAvatar } from '../components/Duck';
import { signInWithGoogle, desktopLogin, desktopLoginReady } from '../services/auth';
import { pushProgress, fetchBackup, fetchLegacy } from '../services/cloud';
import { checkForUpdates, applyOta, openApk, updateInfo } from '../services/updates';
import { INTERFACE_VERSION } from '../version';
import * as Updates from 'expo-updates';
import { CONFIG } from '../services/config';
import { defaultReminders } from '../services/notifications';
import { fx } from '../services/feedback';
import { voiceStatus } from '../services/speech';
import { avatarOf } from '../services/photo';
import PhotoSheet from '../components/PhotoSheet';
import { isNetworkError, markOffline } from '../services/net';
import { diagnosticsReport, clearErrors } from '../services/diagnostics';
import * as Clipboard from 'expo-clipboard';
import { isWeb, isDesktopApp } from '../services/webfile';
import { DesktopVoiceRow } from '../components/desktop';

// Ação irreversível: segurar 1,5 s (barra enchendo) em vez de um toque que escapa sem querer (7.10).
function HoldToConfirm({ label, onConfirm }) {
  const t = useTheme();
  const [p, setP] = useState(0);
  const timer = React.useRef(null);
  const start = () => {
    const t0 = Date.now();
    clearInterval(timer.current);
    timer.current = setInterval(() => {
      const v = Math.min(1, (Date.now() - t0) / 1500);
      setP(v);
      if (v >= 1) { clearInterval(timer.current); onConfirm(); }
    }, 50);
  };
  const stop = () => { clearInterval(timer.current); setP(0); };
  return (
    <Pressable onPressIn={start} onPressOut={stop} accessibilityRole="button" accessibilityLabel={label} accessibilityHint="Mantenha pressionado por um segundo e meio"
      onAccessibilityAction={(e) => e.nativeEvent.actionName === 'longpress' && onConfirm()} accessibilityActions={[{ name: 'longpress', label }]}
      style={{ minHeight: 52, borderRadius: radius.md, borderWidth: 1.5, borderColor: t.error, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${p * 100}%`, backgroundColor: t.errorSoft }} />
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: 16, color: t.error }}>{p > 0 ? 'Continue segurando…' : label}</Text>
    </Pressable>
  );
}

function Group({ title, children }) {
  return (
    <View style={{ marginTop: 32 }}>
      <T v="label" accessibilityRole="header" style={{ marginBottom: 8 }}>{title}</T>
      <Card padded={false}>{children}</Card>
    </View>
  );
}

function Toggle({ icon, title, subtitle, value, onChange, last }) {
  const t = useTheme();
  return (
    <Row icon={icon} title={title} subtitle={subtitle} last={last} onPress={() => onChange(!value)} right={<Switch value={!!value} onValueChange={onChange} accessibilityLabel={title} trackColor={{ true: t.ink, false: t.inputBorder }} thumbColor="#fff" />} />
  );
}

function Choice({ options, value, onChange }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 8, padding: 14, paddingTop: 0, flexWrap: 'wrap' }}>
      {options.map(([v, l]) => (
        <Pressable key={String(v)} onPress={() => onChange(v)} accessibilityRole="radio" accessibilityState={{ checked: value === v }} style={{ flexGrow: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, borderWidth: value === v ? 1.5 : 1, borderColor: value === v ? t.text : t.border, backgroundColor: value === v ? t.surface2 : 'transparent' }}>
          <Text style={{ fontFamily: fonts.bodyBold, color: value === v ? t.text : t.text2, fontSize: 14 }}>{l}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function Settings() {
  const { state, actions } = useStore();
  const t = useTheme();
  const [name, setName] = useState(state.profile.name);
  const [busy, setBusy] = useState(null);
  const [update, setUpdate] = useState(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [adv, setAdv] = useState(false);
  const [diag, setDiag] = useState(null);
  const [apiUrl, setApiUrl] = useState(state.settings.apiUrl);
  const [groq, setGroq] = useState('');
  const [aiTest, setAiTest] = useState(null); // { ok, text }
  const [checked, setChecked] = useState(null); // backup conferido antes de importar
  const [wipeOpen, setWipeOpen] = useState(false);
  const [exported, setExported] = useState(false);
  const info = updateInfo();
  const s = state.settings;
  const p = state.profile;

  const login = async () => {
    setBusy('login');
    try {
      const a = await signInWithGoogle();
      actions.setAuth(a);
      const { backup } = await fetchBackup(a).catch(() => ({}));
      if (backup?.state && (backup.state.xp || 0) > state.xp) {
        Alert.alert('Progresso na nuvem', `Encontramos um backup com ${backup.state.xp} XP. Restaurar?`, [
          { text: 'Agora não' },
          { text: 'Restaurar', onPress: () => actions.mergeCloud({ state: backup.state }) },
        ]);
      } else {
        const legacy = await fetchLegacy(a);
        if (legacy?.xp > state.xp) {
          actions.mergeCloud(legacy);
          Alert.alert('Que bom te ver de novo!', `Recuperamos seus ${legacy.xp} XP da versão anterior.`);
        }
      }
    } catch (e) {
      if (e.message !== 'cancelado') Alert.alert('Não foi possível entrar', e.message);
    } finally {
      setBusy(null);
    }
  };

  const syncNow = async () => {
    setBusy('sync');
    try {
      const a = await pushProgress(state.auth, state, getStateSnapshotForCloud(state));
      actions.setAuth(a);
      actions.set({ lastSyncAt: Date.now(), lastSyncError: null });
      Alert.alert('Sincronizado');
    } catch (e) {
      if (e?.code !== 'rules' && isNetworkError(e)) {
        markOffline();
        toast('Sem internet agora. Seu progresso está salvo no celular e sobe sozinho quando a conexão voltar.');
        return;
      }
      actions.set({ lastSyncError: e.message });
      Alert.alert('Não deu para sincronizar', e.message);
    } finally {
      setBusy(null);
    }
  };

  const [lastCheck, setLastCheck] = useState(null);
  const { isUpdatePending, lastCheckForUpdateTimeSinceRestart } = Updates.useUpdates();
  const doCheck = async () => {
    setBusy('update');
    try {
      const r = await checkForUpdates();
      setUpdate(r);
      setLastCheck(new Date());
    } finally {
      setBusy(null);
    }
  };
  const checkedAt = lastCheck || lastCheckForUpdateTimeSinceRestart;
  const fmtWhen = (d) => {
    const x = new Date(d);
    const today = x.toDateString() === new Date().toDateString();
    return `${today ? 'hoje' : x.toLocaleDateString('pt-BR')} ${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}`;
  };

  const [voice, setVoice] = useState(null);
  const [photoOpen, setPhotoOpen] = useState(false);
  const checkVoice = async () => setVoice(await voiceStatus());
  const openTts = async () => {
    try {
      await Linking.sendIntent('com.android.settings.TTS_SETTINGS');
    } catch {
      Linking.openSettings().catch(() => {});
    }
  };

  return (
    <Screen title="Configurações">
      {/* ACCOUNT */}
      <Group title="Conta e sincronização">
        {state.auth ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 }}>
              <Pressable onPress={() => setPhotoOpen(true)} accessibilityRole="button" accessibilityLabel="Trocar foto do perfil" hitSlop={4}><DuckAvatar size={48} photo={avatarOf(state)} /></Pressable>
              <View style={{ flex: 1 }}>
                <T v="bodyBold">{state.auth.name}</T>
                <T v="small" numberOfLines={1}>{state.auth.email}</T>
              </View>
              <Chip label="Online" />
            </View>
            <Row icon="cloud" title="Sincronizar agora" subtitle={state.lastSyncError ? (/trancada/.test(state.lastSyncError) ? 'Nuvem trancada: publique as regras do Firebase' : /internet/.test(state.lastSyncError) ? 'Sem internet na última tentativa. Toque para tentar de novo' : 'Não deu para sincronizar. Toque para tentar de novo') : state.lastSyncAt ? `Última vez: ${new Date(state.lastSyncAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}` : 'Salva todo o progresso na nuvem'} onPress={syncNow} right={busy === 'sync' ? <ActivityIndicator color={t.link} /> : undefined} />
            <Row icon="logout" iconColor={t.error} title="Sair da conta" onPress={() => Alert.alert('Sair?', 'Seu progresso continua salvo neste aparelho.', [{ text: 'Cancelar' }, { text: 'Sair', style: 'destructive', onPress: () => actions.setAuth(null) }])} last />
          </>
        ) : (
          <View style={{ padding: 16, gap: 10 }}>
            {isWeb && !desktopLoginReady() ? (
              <T v="small">{desktopLogin() ? 'O login com Google no PC ainda não foi ativado nesta versão.' : 'No navegador o login com Google não funciona.'} Para levar seu progresso do celular para cá: no celular, Exportar progresso (mande o texto para você mesmo no WhatsApp); aqui, Importar progresso e cole.</T>
            ) : (
              <>
                <T v="small">Entre para salvar seu progresso na nuvem, e estudar junto com amigos no Clube.{desktopLogin() ? ' O navegador vai abrir para você escolher a conta.' : ''}</T>
                <Button title="Entrar com Google" icon="cloud" onPress={login} loading={busy === 'login'} />
              </>
            )}
          </View>
        )}
      </Group>

      {/* PROFILE */}
      <Group title="Perfil">
        <View style={{ padding: 16, gap: 10 }}>
          <T v="caption">Seu nome</T>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TextInput value={name} onChangeText={setName} accessibilityLabel="Seu nome" autoCapitalize="words" style={{ flex: 1, minHeight: 48, backgroundColor: t.bg, borderRadius: radius.md, paddingHorizontal: 14, fontFamily: fonts.bodyBold, fontSize: 16, color: t.text, borderWidth: 1, borderColor: t.inputBorder }} />
            <Button title="Salvar" small onPress={() => { actions.setProfile({ name: name.trim() }); Alert.alert('Salvo!'); }} disabled={!name.trim() || name === p.name} />
          </View>
        </View>
        <Row icon="user" title="Foto do perfil" subtitle="Galeria, Google ou o Canard" onPress={() => setPhotoOpen(true)} last />
      </Group>

      {/* GOAL */}
      <Group title="Meta diária">
        <View style={{ paddingTop: 14 }}>
          <Choice options={[[5, '5 min'], [10, '10 min'], [15, '15 min'], [20, '20 min']]} value={p.dailyMinutes} onChange={(v) => actions.setProfile({ dailyMinutes: v })} />
        </View>
      </Group>

      {/* REMINDERS */}
      <Group title="Lembretes">
        <Row icon="bell" title="Meus lembretes" subtitle={(() => { const rs = (s.reminders || defaultReminders(p.reminder, s.nightly)).filter((r) => r.enabled); return rs.length ? `${rs.length} ativo${rs.length > 1 ? 's' : ''} · ${rs.map((r) => (r.auto ? 'auto' : `${String(r.hour).padStart(2, '0')}:${String(r.minute).padStart(2, '0')}`)).join(', ')}` : 'Nenhum ativo'; })()} onPress={() => router.push('/reminders')} last />
      </Group>

      {/* LEARNING */}
      <Group title="Aprendizado">
        <Toggle icon="volume" title="Áudio automático" subtitle="Toca a frase em francês sozinho" value={s.autoAudio} onChange={(v) => actions.setSettings({ autoAudio: v })} />
        <Row icon="turtle" title="Velocidade da voz" subtitle="Também dá para trocar no botão de velocidade durante os exercícios" />
        <Choice options={[[0.6, '0.6×'], [0.75, '0.75×'], [0.9, '1×'], [1.05, '1.15×'], [1.2, '1.3×']]} value={s.speechRate} onChange={(v) => actions.setSettings({ speechRate: v })} />
        {isDesktopApp ? <DesktopVoiceRow /> : (
          <>
        <Row icon="volume" title="Voz francesa do celular" subtitle={voice ? (voice.error ? 'Não consegui verificar' : voice.fr ? `${voice.fr} voz(es) em francês${voice.local ? ' · funciona sem internet' : ' · baixe a voz para usar sem internet'}` : 'Nenhuma voz francesa instalada. Veja abaixo como baixar') : 'Toque para verificar'} onPress={checkVoice} />
        {voice && (!voice.fr || !voice.local) ? (
          <View style={{ padding: 16, paddingTop: 0, gap: 8 }}>
            {isWeb ? (
              <T v="small">No navegador o áudio usa as vozes do sistema. Se o francês sair com sotaque, instale a voz francesa nas configurações de fala do sistema.</T>
            ) : (
              <>
                <T v="small">O áudio do app usa a voz do próprio celular e funciona sem internet. Instale a voz “Francês (França)” em Configurações → Conversão de texto em voz → Mecanismo do Google → Instalar dados de voz.</T>
                <Button title="Abrir configurações de voz" small variant="secondary" onPress={openTts} />
              </>
            )}
          </View>
        ) : null}
          </>
        )}
        <Row icon="target" title="Teste de nível" subtitle={state.placement ? `Último: ${state.placement.v === 3 ? (state.placement.level || 'iniciante') : 'unidade ' + state.placement.unit} · refazer` : 'Descubra seu nível por habilidade'} onPress={() => router.push('/placement')} />
        <Toggle icon="heart" title="Modo vidas" subtitle="5 vidas: perde uma a cada erro (desafio extra)" value={s.hearts} onChange={(v) => actions.setSettings({ hearts: v })} last />
      </Group>

      {/* SOUND */}
      <Group title="Sons e vibração">
        <Toggle icon="volume" title="Efeitos sonoros" value={s.sounds} onChange={(v) => actions.setSettings({ sounds: v })} />
        {s.sounds ? (
          <>
            <Row icon="sparkles" title="Estilo dos sons" subtitle="Toque para ouvir" />
            <Choice options={[['canard', 'Canard'], ['suave', 'Suave'], ['classico', 'Clássico']]} value={s.soundPack || 'canard'} onChange={(v) => { actions.setSettings({ soundPack: v }); fx.preview(v); }} />
            <Toggle icon="check" title="Som ao marcar opção" subtitle="Um toque curtinho quando você escolhe" value={s.tapSound !== false} onChange={(v) => actions.setSettings({ tapSound: v })} />
          </>
        ) : null}
        <Toggle icon="sparkles" title="Vibração" value={s.haptics} onChange={(v) => actions.setSettings({ haptics: v })} last />
      </Group>

      {/* APPEARANCE & ACCESSIBILITY */}
      <Group title="Aparência e acessibilidade">
        <View style={{ paddingTop: 14 }}>
          <Choice options={[['light', 'Claro'], ['dark', 'Escuro'], ['system', 'Igual ao celular']]} value={s.theme} onChange={(v) => actions.setSettings({ theme: v })} />
        </View>
        <Row icon="edit" title="Tamanho do texto" subtitle="Vale para os textos do app" />
        <Choice options={[[1, 'A'], [1.15, 'A+'], [1.3, 'A++']]} value={s.textScale || 1} onChange={(v) => actions.setSettings({ textScale: v })} />
        <Toggle icon="sparkles" title="Reduzir animações" subtitle="Menos movimento, confete e pulos do pato" value={!!s.reduceMotion} onChange={(v) => actions.setSettings({ reduceMotion: v })} />
        <Toggle icon="home" title="Tela inicial compacta" subtitle="Esconde frase do dia, plano e resumos" value={!!s.compactHome} onChange={(v) => actions.setSettings({ compactHome: v })} last />
      </Group>

      {/* UPDATES */}
      <Group title="Atualizações">
        <View style={{ padding: 16, gap: 12 }}>
          {/* Duas versões, com nome humano (cap. 8.2): o APP (loja/APK) e a INTERFACE (pacote que chega pelo ar). */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Icon name="layers" size={22} color={t.text2} />
            <View style={{ flex: 1 }}>
              <T v="bodyBold">App {info.version}</T>
              <T v="caption">Versão da loja (o APK instalado)</T>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Icon name="download" size={22} color={t.text2} />
            <View style={{ flex: 1 }}>
              <T v="bodyBold">Interface {INTERFACE_VERSION}</T>
              <T v="caption">{info.updateId && !info.embedded ? `Atualizada em ${info.createdAt ? new Date(info.createdAt).toLocaleDateString('pt-BR') : '?'} · pacote ${String(info.updateId).slice(0, 8)}` : 'Já veio no app (nenhum pacote baixado)'}</T>
              {Updates.isEmergencyLaunch ? <T v="caption" color={t.text}>A última interface baixada não abriu; o app voltou sozinho para a anterior.</T> : null}
            </View>
          </View>
          <T v="caption">{checkedAt ? `Última verificação: ${fmtWhen(checkedAt)}` : 'Ainda não verificou nesta abertura'}{' · baixa sozinho só no Wi\u2011Fi'}</T>
          {isUpdatePending ? <Button title="Reiniciar e usar a interface nova" icon="refresh" onPress={() => Updates.reloadAsync().catch(() => {})} /> : null}
          <Button title={busy === 'update' ? 'Verificando…' : 'Verificar agora'} variant={isUpdatePending ? 'secondary' : undefined} icon="refresh" onPress={doCheck} loading={busy === 'update'} />
          {update ? (
            <View style={{ borderLeftWidth: 2, borderLeftColor: update.kind === 'error' ? t.error : t.text, paddingLeft: 12, gap: 8 }}>
              {update.kind === 'none' ? <T v="bodyBold">Você já está na versão mais recente.</T> : null}
              {update.kind === 'error' ? <T v="bodyBold" color={t.error}>{update.message}</T> : null}
              {update.kind === 'ota' ? (
                <>
                  <T v="bodyBold">Nova atualização disponível</T>
                  <T v="small" color={t.text}>Ela é baixada em segundos e o app reinicia sozinho. Seu progresso é mantido.</T>
                  <Button title="Baixar e reiniciar" small loading={busy === 'apply'} onPress={async () => { setBusy('apply'); try { await applyOta(update.pending); } catch (e) { Alert.alert('Erro', e.message); setBusy(null); } }} />
                </>
              ) : null}
              {update.kind === 'apk' ? (
                <>
                  <T v="bodyBold">Versão {update.version} disponível</T>
                  {update.notes ? <T v="small" color={t.text} numberOfLines={6}>{update.notes}</T> : null}
                  <T v="small" color={t.text}>Esta versão traz mudanças maiores: baixe o APK e instale por cima (seu progresso é mantido).</T>
                  <Button title="Baixar APK" small onPress={() => openApk(update.url)} />
                </>
              ) : null}
            </View>
          ) : null}
          {!CONFIG.githubRepo || CONFIG.githubRepo.includes('SEU_USUARIO') ? <T v="caption">Repositório do GitHub ainda não configurado em app.json → extra.githubRepo.</T> : null}
        </View>
      </Group>

      {/* DATA (7.10): backup em arquivo, com texto como alternativa. Apagar mora longe daqui, na zona de perigo. */}
      <Group title="Dados">
        <Row icon="upload" title="Exportar progresso" subtitle="Salva um arquivo .json para guardar no Drive ou mandar para você" onPress={async () => { try { await exportBackupFile(state); } catch (e) { Alert.alert('Não deu para exportar', e.message); } }} />
        <Row icon="copy" title="Copiar como texto" subtitle="Alternativa ao arquivo; texto longo pode quebrar em apps de mensagem" onPress={async () => { await Clipboard.setStringAsync(await buildBackup(state)); toast('Backup copiado. Cole num lugar seguro.'); }} />
        <Row icon="download" title="Importar progresso" subtitle="De um arquivo .json ou de um texto colado. Você confere antes" last onPress={() => { setChecked(null); setImportText(''); setImportOpen(true); }} />
      </Group>

      {/* INTELIGÊNCIA ARTIFICIAL (7.10): nome honesto, passo a passo da chave, teste com resposta em português.
          A chave mora no cofre do celular (Keystore): nunca vai para backup, nuvem, diagnóstico ou log. */}
      <Group title="Inteligência artificial">
        <Row icon="sparkles" title="Avaliação de fala e conversa" subtitle={CONFIG.apiUrl || s.apiUrl ? 'Usando o servidor do projeto' : s.aiKeyHint ? `Sua chave Groq · ${s.aiKeyHint}` : 'Desligada. Toque para ativar'} onPress={() => setAdv(!adv)} right={<Icon name={adv ? 'down' : 'chevron'} size={20} color={t.text3} />} last={!adv} />
        {adv ? (
          <View style={{ padding: 16, gap: 10 }}>
            <T v="small">Com IA, o app dá nota à sua pronúncia, traduz por voz e conversa com você. Sem IA, conversas guiadas, sons e lições continuam funcionando.</T>
            {s.aiKeyHint ? (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Icon name="lock" size={18} color={t.text2} />
                  <T v="bodyBold" style={{ flex: 1 }}>Chave salva: {s.aiKeyHint}</T>
                </View>
                <T v="caption">Fica no cofre do celular. Não vai para backup, nuvem nem diagnóstico. As avaliações usam a sua conta Groq.</T>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Button title="Testar" icon="sparkles" small variant="secondary" style={{ flex: 1 }} onPress={async () => { setAiTest({ busy: true }); try { const r = await testAi(); setAiTest({ ok: true, text: `Funcionando: “bom dia” → ${r}` }); } catch { setAiTest({ ok: false, text: 'Não respondeu. Confira a internet ou se a chave ainda vale no site da Groq.' }); } }} />
                  <Button title="Remover chave" small variant="secondary" style={{ flex: 1 }} onPress={() => Alert.alert('Remover a chave de IA?', 'A avaliação de fala, o tradutor e a conversa param até você colar outra.', [{ text: 'Cancelar', style: 'cancel' }, { text: 'Remover', style: 'destructive', onPress: async () => { await setAiKey(''); setAiOverride({ apiUrl: s.apiUrl, key: '' }); actions.setSettings({ aiKeyHint: '' }); setAiTest(null); } }])} />
                </View>
              </>
            ) : (
              <>
                <T v="bodyBold">Como ativar (uns 2 minutos)</T>
                <T v="small">1. Crie uma chave grátis no site da Groq (botão abaixo).{'\n'}2. Copie a chave (começa com gsk_).{'\n'}3. Cole aqui e toque em Salvar e testar.</T>
                <TextInput value={groq} onChangeText={setGroq} placeholder="gsk_…" placeholderTextColor={t.text3} autoCapitalize="none" autoCorrect={false} secureTextEntry accessibilityLabel="Chave Groq" style={{ minHeight: 48, backgroundColor: t.bg, borderRadius: radius.md, padding: 12, fontFamily: fonts.bodySemi, color: t.text, borderWidth: 1, borderColor: t.inputBorder }} />
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Button title="Salvar e testar" small style={{ flex: 1 }} disabled={!groq.trim()} onPress={async () => {
                    const k = groq.trim();
                    setAiTest({ busy: true });
                    setAiOverride({ apiUrl: s.apiUrl, key: k });
                    try {
                      const r = await testAi();
                      await setAiKey(k);
                      actions.setSettings({ aiKeyHint: maskKey(k) });
                      setGroq('');
                      setAiTest({ ok: true, text: `Funcionando: “bom dia” → ${r}` });
                    } catch {
                      await loadAiKey(s.apiUrl);
                      setAiTest({ ok: false, text: 'Não funcionou. Confira se colou a chave inteira e se há internet. Nada foi salvo.' });
                    }
                  }} />
                  <Button title="Criar chave grátis" small variant="secondary" style={{ flex: 1 }} onPress={() => Linking.openURL('https://console.groq.com/keys')} />
                </View>
              </>
            )}
            {aiTest?.text ? <T v="small" color={aiTest.ok ? t.successText : t.error}>{aiTest.text}</T> : null}
            {aiTest?.busy ? <ActivityIndicator color={t.link} /> : null}
            <Pressable onPress={() => setAdv('url')} accessibilityRole="button" style={{ minHeight: 40, justifyContent: 'center' }}>
              <T v="caption" color={t.link}>Tenho um servidor próprio (avançado)</T>
            </Pressable>
            {adv === 'url' ? (
              <>
                <TextInput value={apiUrl} onChangeText={setApiUrl} placeholder={CONFIG.apiUrl || 'https://seu-servidor…'} placeholderTextColor={t.text3} autoCapitalize="none" autoCorrect={false} accessibilityLabel="Endereço do servidor de IA" style={{ minHeight: 48, backgroundColor: t.bg, borderRadius: radius.md, padding: 12, fontFamily: fonts.bodySemi, color: t.text, borderWidth: 1, borderColor: t.inputBorder }} />
                <Button title="Usar este servidor" small variant="secondary" onPress={() => { actions.setSettings({ apiUrl: apiUrl.trim() }); toast('Servidor salvo'); }} />
              </>
            ) : null}
          </View>
        ) : null}
      </Group>

      <Group title="Ajuda">
        <Row icon="info" title="Diagnóstico" subtitle="Versões, aparelho e últimos erros. Sem chave, nome nem conversas" onPress={async () => setDiag(await diagnosticsReport())} last />
      </Group>

      {/* ZONA DE PERIGO (7.10): no fim da tela, longe de exportar/importar, com título próprio em vermelho. */}
      <View style={{ marginTop: 40 }}>
        <T v="label" accessibilityRole="header" color={t.error} style={{ marginBottom: 8 }}>Zona de perigo</T>
        <Card padded={false}>
          <Row icon="trash" iconColor={t.error} title="Apagar progresso" subtitle="Recomeçar do zero neste aparelho" last onPress={() => { setExported(false); setWipeOpen(true); }} />
        </Card>
      </View>

      <View style={{ alignItems: 'center', marginTop: 30, gap: 6 }}>
        <Duck size={70} mood="happy" />
        <T v="caption">Le canard français · v{info.version}</T>
        <T v="caption">Feito com 🦆 por patoelho34</T>
      </View>

      <Sheet visible={!!diag} onClose={() => setDiag(null)} title="Diagnóstico">
        <Text selectable style={{ marginTop: 0, fontFamily: fonts.bodySemi, fontSize: 12, lineHeight: 17, color: t.text2 }}>{diag?.text}</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <Button title="Compartilhar" icon="send" small style={{ flex: 1 }} onPress={() => Share.share({ message: diag.text })} />
          <Button title="Copiar" icon="copy" small variant="secondary" style={{ flex: 1 }} onPress={() => { Clipboard.setStringAsync(diag.text); toast('Diagnóstico copiado'); }} />
          <Button title="Limpar" icon="trash" small variant="secondary" style={{ flex: 1 }} onPress={async () => { await clearErrors(); setDiag(await diagnosticsReport()); }} />
        </View>
      </Sheet>

      {/* IMPORTAR (7.10): arquivo ou texto → conferência → resumo → só então substituir. */}
      <Sheet visible={importOpen} onClose={() => setImportOpen(false)} title="Importar progresso">
        {!checked?.ok ? (
          <View style={{ gap: 10 }}>
            <Button title="Escolher arquivo .json" icon="download" onPress={async () => { try { const txt = await pickBackupFile(); if (txt != null) setChecked(await parseBackup(txt)); } catch (e) { setChecked({ ok: false, error: e.message }); } }} />
            <T v="caption" center>ou cole o texto do backup</T>
            <TextInput value={importText} onChangeText={setImportText} multiline placeholder="Cole aqui" placeholderTextColor={t.text3} autoCorrect={false} accessibilityLabel="Texto do backup" style={{ height: 120, textAlignVertical: 'top', backgroundColor: t.bg, borderRadius: radius.md, padding: 12, fontFamily: fonts.bodySemi, color: t.text, borderWidth: 1, borderColor: t.inputBorder }} />
            <Button title="Conferir backup" variant="secondary" disabled={!importText.trim()} onPress={async () => setChecked(await parseBackup(importText))} />
            {checked && !checked.ok ? <T v="small" color={t.error}>{checked.error}</T> : null}
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            <T v="bodyBold">Este backup traz:</T>
            <View style={{ padding: 14, borderRadius: radius.lg, backgroundColor: t.surface2, gap: 4 }}>
              {checked.summary.name ? <T v="bodyBold">{checked.summary.name}</T> : null}
              <T v="small" color={t.text}>{summaryText(checked.summary, checked.savedAt)}</T>
            </View>
            {checked.legacy ? <T v="caption">Backup em texto de uma versão anterior: não dá para conferir se veio inteiro. Se algo parecer estranho, exporte de novo como arquivo.</T> : <T v="caption">Conferido: o arquivo está inteiro.</T>}
            <T v="small">Seu progresso atual ({summaryText(summarize(state))}) será substituído. A chave de IA e a conta continuam as deste celular.</T>
            <TactileActionButton title="Substituir meu progresso" variant="danger" onPress={() => { actions.importState({ ...checked.state, auth: state.auth, settings: { ...checked.state.settings, aiKeyHint: s.aiKeyHint, apiUrl: s.apiUrl } }); setImportOpen(false); setChecked(null); toast('Progresso restaurado'); }} />
            <Button title="Cancelar" variant="ghost" onPress={() => setChecked(null)} />
          </View>
        )}
      </Sheet>

      {/* APAGAR (7.10): o que se perde, com números; exportar antes; segurar para confirmar. */}
      <Sheet visible={wipeOpen} onClose={() => setWipeOpen(false)} title="Apagar progresso">
        <View style={{ gap: 12 }}>
          <T v="body">Você vai perder, neste celular:</T>
          <View style={{ padding: 14, borderRadius: radius.lg, backgroundColor: t.errorSoft, gap: 4 }}>
            <T v="bodyBold" color={t.text}>{summaryText(summarize(state))}</T>
            <T v="small" color={t.text}>Palavras salvas, erros guardados, conquistas e euros também.</T>
          </View>
          {exported ? <T v="small" color={t.successText}>Backup exportado. Guarde o arquivo antes de apagar.</T> : null}
          <TactileActionButton title={exported ? 'Exportar de novo' : 'Exportar backup antes'} icon="upload" variant={exported ? 'secondary' : 'primary'} onPress={async () => { try { await exportBackupFile(state); setExported(true); } catch (e) { Alert.alert('Não deu para exportar', e.message); } }} />
          <HoldToConfirm label="Segure para apagar tudo" onConfirm={() => { setWipeOpen(false); actions.resetProgress(); router.replace('/(tabs)'); toast('Progresso apagado. Recomeçando do zero.'); }} />
          <T v="caption" center>Isso não pode ser desfeito sem um backup.</T>
        </View>
      </Sheet>
      <PhotoSheet visible={photoOpen} onClose={() => setPhotoOpen(false)} />
    </Screen>
  );
}
