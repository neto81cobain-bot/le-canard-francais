import React, { useState } from 'react';
import { View, Text, Switch, Pressable, TextInput, Share, ActivityIndicator, Linking, ScrollView } from 'react-native';
import { Alert, toast } from '../services/dialog';
import { router } from 'expo-router';
import { exportBackupFile, buildBackup, pickBackupFile, parseBackup, summaryText, summarize } from '../services/backup';
import { TactileActionButton } from '../components/kit';
import AiSettingsPanel from '../components/AiSettings';
import { useStore, getStateSnapshotForCloud } from '../store';
import { useTheme, fonts, radius, ART, fs, palettes } from '../theme';
import { Screen, T, Card, Button, Row, Sheet } from '../components/ui';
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
import { isNetworkError, markOffline, useOnline } from '../services/net';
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
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.md, color: t.error }}>{p > 0 ? 'Continue segurando…' : label}</Text>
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
    <Row icon={icon} title={title} subtitle={subtitle} last={last} onPress={() => onChange(!value)} right={<Switch value={!!value} onValueChange={onChange} accessibilityLabel={title} trackColor={{ true: t.accent, false: t.inputBorder }} thumbColor={ART.onSolid} />} />
  );
}

// Segmentado único (5.11/6.8): meta, velocidade, tema e tamanho de fonte usam o MESMO componente.
// Colunas de largura igual, sem órfão: até 3 opções numa linha; 4 ou 5 viram linha rolável de células iguais
// (a 1,3× de fonte nada quebra para uma segunda linha sozinho). Selecionado = menta + check.
function syncWhen(ts) {
  const d = new Date(ts);
  const hm = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const today = new Date().toDateString() === d.toDateString();
  return today ? `hoje ${hm}` : `${d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} ${hm}`;
}

// Tema com prévia em miniatura: creme + rouge e marinho + âmbar (para ver a noite sem verde antes de escolher).
function ThemePreviewChoice({ value, onChange }) {
  const t = useTheme();
  const mini = (p) => (
    <View style={{ height: 56, alignSelf: 'stretch', borderRadius: radius.sm, backgroundColor: p.bg, padding: 6, gap: 4, borderWidth: 1, borderColor: p.border, overflow: 'hidden' }}>
      <View style={{ height: 6, flexDirection: 'row' }}>{[0, 1, 2, 3, 4, 5].map((i) => <View key={i} style={{ flex: 1, backgroundColor: ART.awning[p.mode][i % 2] }} />)}</View>
      <View style={{ height: 8, width: '70%', borderRadius: 4, backgroundColor: p.surface }} />
      <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
        <View style={{ height: 12, flex: 1, borderRadius: 4, backgroundColor: p.accent }} />
        <View style={{ height: 12, width: 12, borderRadius: 6, backgroundColor: p.xp }} />
      </View>
    </View>
  );
  const opts = [['light', 'Claro', [palettes.light]], ['dark', 'Escuro', [palettes.dark]], ['system', 'Igual ao celular', [palettes.light, palettes.dark]]];
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {opts.map(([v, l, ps]) => {
        const on = value === v;
        return (
          <Pressable key={v} onPress={() => onChange(v)} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`Tema ${l}`}
            style={{ flex: 1, gap: 6, padding: 6, borderRadius: radius.md, borderWidth: on ? 2 : 1, borderColor: on ? t.accent : t.border, alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', gap: 4, alignSelf: 'stretch' }}>{ps.map((p) => <View key={p.mode} style={{ flex: 1 }}>{mini(p)}</View>)}</View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              {on ? <Icon name="check" size={14} color={t.accentText} stroke={2.6} /> : null}
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: on ? t.text : t.text2, textAlign: 'center' }}>{l}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

function Choice({ options, value, onChange }) {
  const t = useTheme();
  const scroll = options.length > 3;
  const cell = (v, l) => {
    const on = value === v;
    return (
      <Pressable key={String(v)} onPress={() => onChange(v)} accessibilityRole="radio" accessibilityState={{ checked: on }}
        style={{ flex: scroll ? undefined : 1, minWidth: scroll ? 76 : undefined, minHeight: 48, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, paddingHorizontal: 12, borderRadius: radius.md, borderWidth: on ? 2 : 1, borderColor: on ? t.primary : t.border, backgroundColor: on ? t.primarySoft : 'transparent' }}>
        {on ? <Icon name="check" size={14} color={t.primary} stroke={2.6} /> : null}
        <Text style={{ fontFamily: fonts.bodyBold, color: on ? t.primary : t.text2, fontSize: fs.sm }}>{l}</Text>
      </Pressable>
    );
  };
  if (scroll) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 14, paddingBottom: 14 }}>
        {options.map(([v, l]) => cell(v, l))}
      </ScrollView>
    );
  }
  return <View style={{ flexDirection: 'row', gap: 8, padding: 14, paddingTop: 0 }}>{options.map(([v, l]) => cell(v, l))}</View>;
}

export default function Settings() {
  const { state, actions } = useStore();
  const t = useTheme();
  const online = useOnline();
  const [syncInfo, setSyncInfo] = useState(false);
  const [voiceHelp, setVoiceHelp] = useState(false);
  const [name, setName] = useState(state.profile.name);
  const [busy, setBusy] = useState(null);
  const [update, setUpdate] = useState(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [adv, setAdv] = useState(false);
  const [diag, setDiag] = useState(null);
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
              <Pressable onPress={() => setPhotoOpen(true)} accessibilityRole="button" accessibilityLabel="Trocar foto do perfil" hitSlop={4}><DuckAvatar size={40} photo={avatarOf(state)} /></Pressable>
              <View style={{ flex: 1 }}>
                <T v="bodyBold">{state.auth.name}</T>
                {/* E-mail em até 2 linhas; o status diz quando sincronizou (5.11). */}
                <T v="small">{state.auth.email}</T>
                <T v="caption" color={state.lastSyncError ? t.error : t.successText}>{state.lastSyncError ? 'Não sincronizou · toque em Sincronizar agora' : state.lastSyncAt ? `Sincronizado · ${syncWhen(state.lastSyncAt)}` : 'Ainda não sincronizado'}</T>
                {/* Offline é nota dentro do cartão de sincronização, nunca pílula flutuante. */}
                {!online ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}><Icon name="cloudOff" size={14} color={t.text3} /><T v="caption" color={t.text2}>Sem internet agora · sincroniza quando a conexão voltar</T></View> : null}
              </View>
            </View>
            <Row icon="cloud" title="Sincronizar agora" subtitle={state.lastSyncError ? (/internet/.test(state.lastSyncError) ? 'Sem internet. Toque para tentar de novo' : 'Não sincronizou. Toque para tentar de novo') : state.lastSyncAt ? `Última vez: ${new Date(state.lastSyncAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}` : 'Salva todo o progresso na nuvem'} onPress={syncNow} right={busy === 'sync' ? <ActivityIndicator color={t.link} /> : undefined} />
            <Row icon="logout" iconColor={t.error} title="Sair da conta" onPress={() => Alert.alert('Sair?', 'Seu progresso continua salvo neste aparelho.', [{ text: 'Cancelar' }, { text: 'Sair', style: 'destructive', onPress: () => actions.setAuth(null) }])} last />
          </>
        ) : (
          // Sincronização é uma entrada limpa: título curto e uma linha. O detalhe (e qualquer caminho alternativo)
          // fica dentro da folha dela, nunca na tela principal.
          <Row icon="cloud" title="Sincronização" subtitle="Salve o progresso na nuvem" onPress={() => setSyncInfo(true)} last />
        )}
      </Group>

      {/* PROFILE */}
      <Group title="Perfil">
        <View style={{ padding: 16, gap: 10 }}>
          <T v="caption">Seu nome</T>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TextInput value={name} onChangeText={setName} accessibilityLabel="Seu nome" autoCapitalize="words" style={{ flex: 1, minWidth: 0, minHeight: 48, backgroundColor: t.bg, borderRadius: radius.md, paddingHorizontal: 14, fontFamily: fonts.bodyBold, fontSize: fs.md, color: t.text, borderWidth: 1, borderColor: t.inputBorder }} />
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
        <Row icon="turtle" title="Velocidade da voz" subtitle="Também muda durante os exercícios" />
        <Choice options={[[0.6, '0.6×'], [0.75, '0.75×'], [0.9, '1×'], [1.05, '1.15×'], [1.2, '1.3×']]} value={s.speechRate} onChange={(v) => actions.setSettings({ speechRate: v })} />
        {isDesktopApp ? <DesktopVoiceRow /> : (
          <>
        <Row icon="volume" title="Voz francesa do celular" subtitle={voice ? (voice.error ? 'Não consegui verificar' : voice.fr ? `${voice.fr} voz(es) em francês${voice.local ? ' · funciona sem internet' : ' · baixe a voz para usar sem internet'}` : 'Voz francesa não instalada') : 'Toque para verificar'} onPress={checkVoice} />
        {/* O passo a passo de instalar a voz mora numa folha, não na tela principal. */}
        {voice && (!voice.fr || !voice.local) ? <Row icon="info" title="Como instalar a voz francesa" subtitle="Funciona sem internet depois" onPress={() => setVoiceHelp(true)} /> : null}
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
          </>
        ) : null}
        <Toggle icon="sparkles" title="Vibração" value={s.haptics} onChange={(v) => actions.setSettings({ haptics: v })} last />
      </Group>

      {/* APPEARANCE & ACCESSIBILITY */}
      <Group title="Aparência e acessibilidade">
        <View style={{ paddingTop: 14 }}>
          <ThemePreviewChoice value={s.theme} onChange={(v) => actions.setSettings({ theme: v })} />
        </View>
        <Row icon="edit" title="Tamanho do texto" subtitle="Vale para os textos do app" />
        <Choice options={[[1, 'A'], [1.15, 'A+'], [1.3, 'A++']]} value={s.textScale || 1} onChange={(v) => actions.setSettings({ textScale: v })} />
        <Toggle icon="sparkles" title="Reduzir animações" subtitle="Menos movimento, confete e pulos do pato" value={!!s.reduceMotion} onChange={(v) => actions.setSettings({ reduceMotion: v })} />
        <Toggle icon="home" title="Tela inicial compacta" subtitle="Esconde a frase do dia e a lista Depois desta" value={!!s.compactHome} onChange={(v) => actions.setSettings({ compactHome: v })} last />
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
                  {update.notes ? <T v="small" color={t.text}>{update.notes}</T> : null}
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
        <Row icon="upload" title="Exportar progresso" subtitle="Um arquivo com todo o seu progresso" onPress={async () => { try { await exportBackupFile(state); } catch (e) { Alert.alert('Não deu para exportar', e.message); } }} />
        <Row icon="copy" title="Copiar como texto" subtitle="Para guardar num lugar seguro" onPress={async () => { await Clipboard.setStringAsync(await buildBackup(state)); toast('Backup copiado. Cole num lugar seguro.'); }} />
        <Row icon="download" title="Importar progresso" subtitle="De um arquivo ou de um texto colado" last onPress={() => { setChecked(null); setImportText(''); setImportOpen(true); }} />
      </Group>

      {/* INTELIGÊNCIA ARTIFICIAL (7.10): nome honesto, passo a passo da chave, teste com resposta em português.
          A chave mora no cofre do celular (Keystore): nunca vai para backup, nuvem, diagnóstico ou log. */}
      <Group title="Inteligência artificial">
        <Row icon="sparkles" title="Avaliação de fala e conversa" subtitle={CONFIG.apiUrl || s.apiUrl ? 'Usando o servidor do projeto' : s.aiKeyHint ? `Sua chave Groq · ${s.aiKeyHint}` : 'Desligada. Toque para ativar'} onPress={() => setAdv(!adv)} right={<Icon name={adv ? 'down' : 'chevron'} size={20} color={t.text3} />} last={!adv} />
        {adv ? <AiSettingsPanel /> : null}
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

      {/* Bastidores discretos: sem toldo, sem mascote grande (só o selo de 40dp). */}
      <View style={{ alignItems: 'center', marginTop: 30, gap: 6 }}>
        <Duck head size={40} mood="happy" />
        <T v="caption">Le Canard · v{info.version}</T>
        <T v="caption">Feito com 🦆 por patoelho34</T>
      </View>

      <Sheet visible={voiceHelp} onClose={() => setVoiceHelp(false)} title="Voz francesa">
        <View style={{ gap: 12 }}>
          {isWeb ? (
            <T v="body">No navegador o áudio usa as vozes do sistema. Se o francês sair com sotaque, instale a voz francesa nas configurações de fala do sistema.</T>
          ) : (
            <>
              <T v="body">O áudio do app usa a voz do próprio celular e funciona sem internet.</T>
              <T v="small">Instale a voz “Francês (França)” em Configurações → Conversão de texto em voz → Mecanismo do Google → Instalar dados de voz.</T>
              <Button title="Abrir configurações de voz" variant="secondary" onPress={openTts} />
            </>
          )}
        </View>
      </Sheet>

      <Sheet visible={syncInfo} onClose={() => setSyncInfo(false)} title="Sincronização">
        <View style={{ gap: 12 }}>
          {isWeb && !desktopLoginReady() ? (
            <>
              <T v="body">{desktopLogin() ? 'O login com Google no computador ainda não está disponível nesta versão.' : 'O login com Google não funciona no navegador.'}</T>
              <T v="small">Para trazer seu progresso do celular: lá, use Exportar progresso; aqui, Importar progresso e cole o texto.</T>
            </>
          ) : (
            <>
              <T v="body">Entre para salvar seu progresso na nuvem e estudar com amigos no Clube.{desktopLogin() ? ' O navegador vai abrir para você escolher a conta.' : ''}</T>
              <Button title="Entrar com Google" icon="cloud" onPress={() => { setSyncInfo(false); login(); }} loading={busy === 'login'} />
            </>
          )}
        </View>
      </Sheet>

      <Sheet visible={!!diag} onClose={() => setDiag(null)} title="Diagnóstico">
        <Text selectable style={{ marginTop: 0, fontFamily: fonts.bodySemi, fontSize: fs.xs, lineHeight: 17, color: t.text2 }}>{diag?.text}</Text>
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
          <HoldToConfirm label="Segure para apagar tudo" onConfirm={() => {
            // Desfazer por 5 s (7.10): guarda o estado de antes só em memória e oferece voltar no toast.
            const before = state;
            setWipeOpen(false);
            actions.resetProgress();
            router.replace('/(tabs)');
            toast('Progresso apagado.', 'info', { label: 'Desfazer', onPress: () => { actions.importState(before); toast('Progresso de volta.', 'success'); } });
          }} />
          <T v="caption" center>Isso não pode ser desfeito sem um backup.</T>
        </View>
      </Sheet>
      <PhotoSheet visible={photoOpen} onClose={() => setPhotoOpen(false)} />
    </Screen>
  );
}
