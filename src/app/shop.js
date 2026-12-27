// Shop with a fitting room: tap any item to try it on the duck, then buy or wear it.
// One item per slot (hat, glasses, neck, wing, scenery) — they combine.
import { ChipScroll } from '../components/kit';
import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { Alert, toast } from '../services/dialog';
import { useStore } from '../store';
import { useTheme, fonts, radius, elevation, fs, ART, tnum, type } from '../theme';
import { Screen, T, Button, Chip } from '../components/ui';
import Duck, { DuckAvatar } from '../components/Duck';
import { ItemArt, MotifIcon } from '../components/art/illustration';
import { SHOP, SLOT_NAMES, SLOT_ORDER, wornOf, isOwned } from '../store/logic';
import { fx } from '../services/feedback';
import Icon from '../components/Icon';

const CATS = [['all', 'Tudo'], ...SLOT_ORDER.map((k) => [k, SLOT_NAMES[k]]), ['items', 'Itens']];

export default function Shop() {
  const { state, actions } = useStore();
  const t = useTheme();
  const [cat, setCat] = useState('all');
  const [trying, setTrying] = useState(null); // item id being previewed
  const worn = wornOf(state.inventory);
  const tryItem = trying && SHOP.find((x) => x.id === trying);
  const preview = useMemo(() => (tryItem?.slot ? { ...worn, [tryItem.slot]: tryItem.id } : worn), [worn, tryItem]);
  const list = SHOP.filter((i) => i.kind !== 'info' && (cat === 'all' || (cat === 'items' ? i.kind === 'freeze' : i.slot === cat)));
  const wornItems = SLOT_ORDER.map((k) => worn[k] && SHOP.find((x) => x.id === worn[k])).filter(Boolean);

  // 6.7: toda compra mostra preço, saldo antes/depois e efeito antes de confirmar; depois, Desfazer por 5 s.
  const buy = (item) => {
    const effect = item.kind === 'freeze' ? 'Protege sua ofensiva em um dia sem estudo.' : 'O pato passa a usar o item no avatar, na home e no feedback.';
    Alert.alert(`Comprar ${item.title}?`, `${item.price} euros · seu saldo vai de ${state.coins} para ${state.coins - item.price}.\n${effect}`, [
      { text: 'Agora não', style: 'cancel' },
      { text: `Comprar por ${item.price}`, onPress: () => {
        const before = { coins: state.coins, inventory: state.inventory, freezes: state.streak.freezes || 0 };
        const ok = actions.buy(item.id);
        if (!ok) return;
        fx.chest();
        setTrying(null);
        toast(item.kind === 'freeze' ? 'Croissant guardado.' : `${item.title}: comprado e em uso.`, 'success', {
          label: 'Desfazer',
          onPress: () => actions.set((s) => ({ coins: before.coins, inventory: before.inventory, streak: { ...s.streak, freezes: before.freezes } })),
        });
      } },
    ]);
  };

  const tap = (item) => {
    fx.tap?.();
    if (item.kind === 'freeze') return;
    if (isOwned(state, item)) {
      setTrying(null);
      actions.equip(item.id);
    } else setTrying(trying === item.id ? null : item.id);
  };

  return (
    <Screen title="Loja do Canard" scroll={false} right={<Chip icon="euro" label={`${state.coins} euros`} />}>
      {/* PROVADOR: o pato grande (180) de óculos por padrão; o item provado entra na hora. Vitrine creme no claro,
          marinho com halo âmbar no escuro (sem prato claro). */}
      <View style={{ borderRadius: radius.xl, overflow: 'hidden', backgroundColor: t.mode === 'dark' ? t.sceneBg : t.surface2, borderWidth: 1, borderColor: t.hairline }}>
        <View style={{ alignItems: 'center', paddingTop: 12 }}>
          <View style={{ borderRadius: radius.xl, overflow: 'hidden' }}>
            <Duck size={180} mood={tryItem ? 'celebrate' : 'happy'} outfit={preview} scene />
          </View>
        </View>
        <View style={{ padding: 12, paddingTop: 4, minHeight: 52, justifyContent: 'center' }}>
          {tryItem ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <T v="small" color={t.text} style={{ flex: 1 }}>Provando: <Text style={{ fontFamily: fonts.bodyHeavy }}>{tryItem.title}</Text></T>
              <Button title="Tirar" small variant="secondary" onPress={() => setTrying(null)} />
              {tryItem.unlock ? <Chip icon="lock" label={tryItem.unlock.label} /> : <Button title={`Comprar · ${tryItem.price} €`} small disabled={state.coins < tryItem.price} onPress={() => buy(tryItem)} />}
            </View>
          ) : wornItems.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              {wornItems.map((it) => (
                <Pressable key={it.id} onPress={() => actions.equip(it.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 4, paddingRight: 10, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: t.surface }}>
                  {['held', 'ground'].includes(it.slot) ? <ItemArt id={it.id} size={24} style={{ marginLeft: 4 }} /> : <DuckAvatar size={24} outfit={{ [it.slot]: it.id }} />}
                  <Icon name="close" size={12} color={t.text2} stroke={2.6} />
                </Pressable>
              ))}
              <Pressable onPress={() => actions.undressAll()} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}>
                <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: fs.xs, color: t.text3, marginLeft: 4 }}>Tirar tudo</Text>
              </Pressable>
            </View>
          ) : (
            <T v="small" center>Seu pato começa sem nada. Toque num item para provar.</T>
          )}
        </View>
      </View>

      {/* CATEGORIES */}
      <ChipScroll style={{ marginTop: 12 }} bleed={20} pad={20}>
        {CATS.map(([k, l]) => (
          <Pressable key={k} onPress={() => setCat(k)} accessibilityRole="button" accessibilityState={{ selected: cat === k }}
            style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: cat === k ? t.accent : 'transparent', borderWidth: 1, borderColor: cat === k ? t.accent : t.borderStrong }}>
            {cat === k ? <Icon name="check" size={14} color={t.onAccent} stroke={2.6} /> : null}
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: cat === k ? t.onAccent : t.text }}>{l}</Text>
          </Pressable>
        ))}
      </ChipScroll>

      {/* ITEMS */}
      <ScrollView style={{ flex: 1, marginTop: 10 }} contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 40 }}>
        {/* Reserva da ofensiva (croissant) em destaque âmbar, separada dos cosméticos. */}
        {list.some((i) => i.kind === 'freeze') && list.some((i) => i.kind !== 'freeze') ? <Text style={[type.eyebrow, { width: '100%', color: t.xpText }]}>Reserva da ofensiva</Text> : null}
        {[...list.filter((i) => i.kind === 'freeze'), ...list.filter((i) => i.kind !== 'freeze')].map((item, idx, arr) => {
          const firstCosmetic = item.kind !== 'freeze' && idx > 0 && arr[idx - 1].kind === 'freeze';
          const has = isOwned(state, item);
          const drawn = ['head', 'eyes', 'face', 'neck', 'scene'].includes(item.slot);
          const wearing = item.slot && worn[item.slot] === item.id;
          const isTry = trying === item.id;
          const missing = Math.max(0, item.price - state.coins);
          return (
            <React.Fragment key={item.id}>
            {firstCosmetic ? <Text style={[type.eyebrow, { width: '100%', color: t.text3, marginTop: 8 }]}>Visual do pato</Text> : null}
            <Pressable onPress={() => tap(item)} style={{ ...elevation(t, 1), width: '48%', flexGrow: 1, borderRadius: radius.lg, padding: 12, gap: 4, backgroundColor: item.kind === 'freeze' ? t.goldSoft : t.surface, borderWidth: item.kind === 'freeze' ? 1.5 : wearing || isTry ? 1.5 : 0, borderColor: item.kind === 'freeze' ? t.xp : t.text }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                {drawn ? (
                  <DuckAvatar size={40} outfit={{ [item.slot]: item.id }} />
                ) : (
                  <View style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
                    {item.kind === 'freeze' ? <MotifIcon name="croissant" size={40} plate={false} /> : <ItemArt id={item.id} size={40} />}
                  </View>
                )}
                {wearing ? <Chip label="Usando" /> : has ? (
                  // Item comprado ganha o selo VALIDÉ (carimbo rouge).
                  <View style={{ paddingHorizontal: 6, paddingVertical: 2, borderWidth: 2, borderColor: ART.stamp[t.mode], borderRadius: radius.xs, transform: [{ rotate: '-6deg' }] }}>
                    <Text style={{ fontFamily: fonts.stat, fontSize: fs.xs, letterSpacing: 0.6, color: ART.stamp[t.mode] }}>VALIDÉ</Text>
                  </View>
                ) : item.unlock ? <Chip label="Exclusivo" /> : <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.fr, color: t.xpText }, tnum]}>{item.price} €</Text>}
              </View>
              <T v="bodyBold">{item.title}</T>
              <T v="caption">{item.kind === 'freeze' ? `${item.desc}${state.streak.freezes ? ` · você tem ${state.streak.freezes}` : ''}` : item.desc}</T>
              {item.kind === 'freeze' ? (
                // Item em destaque: o único "Comprar" rouge cheio. Provando um item, o destaque passa para a vitrine.
                <Button title={state.coins < item.price ? `Faltam ${item.price - state.coins} €` : 'Comprar'} small variant={tryItem ? 'outline' : 'primary'} disabled={state.coins < item.price} onPress={() => buy(item)} />
              ) : has ? (
                <Button title={wearing ? 'Tirar' : 'Vestir'} small variant={wearing ? 'ghost' : 'outline'} onPress={() => actions.equip(item.id)} />
              ) : item.unlock ? (
                <View style={{ paddingVertical: 8, alignItems: 'center' }}>
                  <T v="caption" center>{item.unlock.label}</T>
                </View>
              ) : (
                // Sem saldo: diz quanto falta no lugar do botão, sem bloco cinza pesado.
                missing ? <View style={{ minHeight: 44, justifyContent: 'center' }}><T v="small" center color={t.text2} style={tnum}>Faltam {missing} €</T></View>
                  : <Button title="Comprar" small variant="outline" onPress={() => buy(item)} />
              )}
            </Pressable>
            </React.Fragment>
          );
        })}
      </ScrollView>
    </Screen>
  );
}
