// Shop with a fitting room: tap any item to try it on the duck, then buy or wear it.
// One item per slot (hat, glasses, neck, wing, scenery) — they combine.
import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { Alert, toast } from '../services/dialog';
import { useStore } from '../store';
import { useTheme, fonts, radius, elevation, fs } from '../theme';
import { Screen, T, Button, Chip } from '../components/ui';
import Duck, { DuckAvatar } from '../components/Duck';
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
      {/* FITTING ROOM */}
      <View style={{ borderRadius: radius.xl, overflow: 'hidden', backgroundColor: t.primarySoft, borderWidth: 1, borderColor: t.border }}>
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 46, backgroundColor: `rgba(${t.inkRgb},0.12)` }} />
        <View style={{ alignItems: 'center', paddingTop: 12 }}>
          <View style={{ borderRadius: radius.xl, overflow: 'hidden' }}>
            <Duck size={180} mood={tryItem ? 'celebrate' : 'happy'} noBadge outfit={preview} scene />
          </View>
        </View>
        <View style={{ padding: 12, paddingTop: 4, minHeight: 52, justifyContent: 'center' }}>
          {tryItem ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <T v="small" color={t.text} style={{ flex: 1 }}>Provando: <Text style={{ fontFamily: fonts.bodyHeavy }}>{tryItem.emoji} {tryItem.title}</Text></T>
              <Button title="Tirar" small variant="secondary" onPress={() => setTrying(null)} />
              {tryItem.unlock ? <Chip icon="lock" label={tryItem.unlock.label} /> : <Button title={`${tryItem.price} euros`} small disabled={state.coins < tryItem.price} onPress={() => buy(tryItem)} />}
            </View>
          ) : wornItems.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              {wornItems.map((it) => (
                <Pressable key={it.id} onPress={() => actions.equip(it.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 4, paddingRight: 10, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: t.surface }}>
                  {['held', 'ground'].includes(it.slot) ? <Text style={{ marginLeft: 4 }}>{it.emoji}</Text> : <DuckAvatar size={24} outfit={{ [it.slot]: it.id }} />}
                  <Icon name="close" size={12} color={t.text2} stroke={2.6} />
                </Pressable>
              ))}
              <Pressable onPress={() => actions.undressAll()} hitSlop={6}>
                <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: fs.xs, color: t.text3, marginLeft: 4 }}>Tirar tudo</Text>
              </Pressable>
            </View>
          ) : (
            <T v="small" center>Seu pato começa sem nada. Toque num item para provar.</T>
          )}
        </View>
      </View>

      {/* CATEGORIES */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginTop: 12 }} contentContainerStyle={{ gap: 6 }}>
        {CATS.map(([k, l]) => (
          <Pressable key={k} onPress={() => setCat(k)} accessibilityRole="button" accessibilityState={{ selected: cat === k }}
            style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: cat === k ? t.primarySoft : t.surface, borderWidth: cat === k ? 2 : 1, borderColor: cat === k ? t.primary : t.border }}>
            {cat === k ? <Icon name="check" size={14} color={t.primary} stroke={2.6} /> : null}
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: cat === k ? t.primary : t.text2 }}>{l}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* ITEMS */}
      <ScrollView style={{ flex: 1, marginTop: 10 }} contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 40 }}>
        {list.map((item) => {
          const has = isOwned(state, item);
          const drawn = ['head', 'eyes', 'face', 'neck', 'scene'].includes(item.slot);
          const wearing = item.slot && worn[item.slot] === item.id;
          const isTry = trying === item.id;
          const missing = Math.max(0, item.price - state.coins);
          return (
            <Pressable key={item.id} onPress={() => tap(item)} style={{ ...elevation(t, 1), width: '48%', flexGrow: 1, borderRadius: radius.lg, padding: 12, gap: 6, backgroundColor: t.surface, borderWidth: wearing || isTry ? 1.5 : 0, borderColor: t.text }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                {drawn ? (
                  <DuckAvatar size={56} outfit={{ [item.slot]: item.id }} />
                ) : (
                  <View style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: fs.num }}>{item.emoji}</Text>
                  </View>
                )}
                {wearing ? <Chip label="Usando" /> : has ? <Chip label="Seu" /> : item.unlock ? <Chip label="Exclusivo" /> : null}
              </View>
              <T v="bodyBold">{item.title}</T>
              <T v="caption" numberOfLines={2}>{item.kind === 'freeze' ? `${item.desc} · você tem ${state.streak.freezes || 0}` : item.desc}</T>
              {item.kind === 'freeze' ? (
                <Button title={`${item.price} euros`} small variant="secondary" disabled={state.coins < item.price} onPress={() => buy(item)} />
              ) : has ? (
                <Button title={wearing ? 'Tirar' : 'Vestir'} small variant={wearing ? 'ghost' : 'secondary'} onPress={() => actions.equip(item.id)} />
              ) : item.unlock ? (
                <View style={{ paddingVertical: 8, alignItems: 'center' }}>
                  <T v="caption" center>{item.unlock.label}</T>
                </View>
              ) : (
                <View style={{ gap: 4 }}>
                  <Button title={`${item.price} euros`} small variant="secondary" disabled={!!missing} onPress={() => buy(item)} />
                  {missing ? <T v="caption" center>Faltam {missing} euros · ganhe em missões e conquistas</T> : null}
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </Screen>
  );
}
