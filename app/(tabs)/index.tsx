import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, SafeAreaView, StatusBar, StyleSheet, Text, View } from 'react-native';

type Habito = {
  id: string;
  nome: string;
  feito: boolean;
};

type DiaSemana = {
  key: string;
  label: string;
  done: boolean;
};

type DadosSalvos = {
  habitos: Habito[];
  semana: DiaSemana[];
};

const ui = {
  bg: '#f2f5ff',
  blobA: '#d9e6ff',
  blobB: '#ffe2bf',
  text: '#152033',
  textSoft: '#61708a',
  hero: '#102342',
  heroStrong: '#1f4ba0',
  heroTrack: '#29406a',
  heroFill: '#7bb3ff',
  surface: '#edf2ff',
  border: '#c8d7f0',
  doneBg: '#e9f8ef',
  doneText: '#196837',
  todoBg: '#edf2ff',
  todoText: '#214fb6',
  danger: '#b00020',
};

const STORAGE_KEY = 'habittrack:dados';

const defaultHabitos: Habito[] = [
  { id: '1', nome: 'Beber agua', feito: false },
  { id: '2', nome: 'Estudar', feito: true },
  { id: '3', nome: 'Exercicio', feito: false },
  { id: '4', nome: 'Ler livro', feito: false },
  { id: '5', nome: 'Meditar', feito: true },
];

const defaultSemana: DiaSemana[] = [
  { key: 'mon', label: 'SEG', done: false },
  { key: 'tue', label: 'TER', done: false },
  { key: 'wed', label: 'QUA', done: false },
  { key: 'thu', label: 'QUI', done: false },
  { key: 'fri', label: 'SEX', done: false },
  { key: 'sat', label: 'SAB', done: false },
  { key: 'sun', label: 'DOM', done: false },
];

function mensagemDoDia(progresso: number) {
  if (progresso >= 1) return 'Dia perfeito. Mantenha o ritmo.';
  if (progresso >= 0.6) return 'Bom progresso. Faltam poucos.';
  if (progresso > 0) return 'Voce ja comecou. Continue.';
  return 'Comece por um habito simples hoje.';
}

function normalizarSemana(entrada: DiaSemana[] | undefined) {
  if (!entrada || !Array.isArray(entrada)) {
    return defaultSemana;
  }

  return defaultSemana.map((diaPadrao) => {
    const existente = entrada.find((d) => d.key === diaPadrao.key);
    return existente ? { ...diaPadrao, done: !!existente.done } : diaPadrao;
  });
}

function chaveDiaAtual() {
  const dia = new Date().getDay();
  const map = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return map[dia] ?? 'mon';
}

export default function Home() {
  const [habitos, setHabitos] = useState<Habito[]>(defaultHabitos);
  const [semana, setSemana] = useState<DiaSemana[]>(defaultSemana);
  const [carregando, setCarregando] = useState(true);
  const [erroPersistencia, setErroPersistencia] = useState<string | null>(null);

  function alternarHabito(id: string) {
    setHabitos((prev) => prev.map((h) => (h.id === id ? { ...h, feito: !h.feito } : h)));
  }

  function alternarDia(key: string) {
    setSemana((prev) => prev.map((dia) => (dia.key === key ? { ...dia, done: !dia.done } : dia)));
  }

  function marcarHoje() {
    const hoje = chaveDiaAtual();
    setSemana((prev) => prev.map((dia) => (dia.key === hoje ? { ...dia, done: true } : dia)));
  }

  useEffect(() => {
    async function carregarDados() {
      try {
        const salvo = await AsyncStorage.getItem(STORAGE_KEY);

        if (!salvo) {
          setCarregando(false);
          return;
        }

        const parseado = JSON.parse(salvo) as DadosSalvos | Habito[];

        if (Array.isArray(parseado)) {
          setHabitos(parseado);
          setSemana(defaultSemana);
          setCarregando(false);
          return;
        }

        if (Array.isArray(parseado.habitos)) {
          setHabitos(parseado.habitos);
        }

        setSemana(normalizarSemana(parseado.semana));
      } catch {
        setErroPersistencia('Nao foi possivel carregar os dados salvos.');
      } finally {
        setCarregando(false);
      }
    }

    carregarDados();
  }, []);

  useEffect(() => {
    if (carregando) {
      return;
    }

    async function salvarDados() {
      try {
        const dados: DadosSalvos = { habitos, semana };
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
      } catch {
        setErroPersistencia('Nao foi possivel salvar os dados.');
      }
    }

    salvarDados();
  }, [habitos, semana, carregando]);

  const feitos = useMemo(() => habitos.filter((h) => h.feito).length, [habitos]);
  const pendentes = habitos.length - feitos;
  const progresso = habitos.length === 0 ? 0 : feitos / habitos.length;

  const diasFeitos = useMemo(() => semana.filter((d) => d.done).length, [semana]);
  const progressoSemana = diasFeitos / 7;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.backgroundBlobA} />
      <View style={styles.backgroundBlobB} />

      <View style={styles.container}>
        <Text style={styles.title}>HabitTrack</Text>
        <Text style={styles.subtitle}>Seu painel de constancia diaria</Text>
        {erroPersistencia ? <Text style={styles.error}>{erroPersistencia}</Text> : null}
        {carregando ? <Text style={styles.loading}>Carregando dados salvos...</Text> : null}

        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <Text style={styles.heroLabel}>Progresso de hoje</Text>
            <Text style={styles.heroPct}>{Math.round(progresso * 100)}%</Text>
          </View>

          <View style={styles.heroTrack}>
            <View style={[styles.heroFill, { width: `${progresso * 100}%` }]} />
          </View>

          <Text style={styles.heroMessage}>{mensagemDoDia(progresso)}</Text>

          <View style={styles.heroStats}>
            <View style={styles.heroStatBox}>
              <Text style={styles.heroStatValue}>{feitos}</Text>
              <Text style={styles.heroStatLabel}>Concluidos</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStatBox}>
              <Text style={styles.heroStatValue}>{pendentes}</Text>
              <Text style={styles.heroStatLabel}>Pendentes</Text>
            </View>
          </View>
        </View>

        <View style={styles.weekCard}>
          <View style={styles.weekHeader}>
            <Text style={styles.weekTitle}>Semana</Text>
            <Text style={styles.weekValue}>{Math.round(progressoSemana * 100)}%</Text>
          </View>

          <View style={styles.weekDaysRow}>
            {semana.map((dia) => (
              <Pressable
                key={dia.key}
                onPress={() => alternarDia(dia.key)}
                style={[styles.dayChip, dia.done ? styles.dayChipDone : styles.dayChipTodo]}>
                <Text style={[styles.dayChipText, dia.done ? styles.dayChipTextDone : styles.dayChipTextTodo]}>
                  {dia.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.weekFooter}>
            <Text style={styles.weekFooterText}>Consistencia semanal: {diasFeitos}/7 dias</Text>
            <Pressable onPress={marcarHoje} style={styles.todayButton}>
              <Text style={styles.todayButtonText}>Marcar hoje</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Habitos do dia</Text>
          <Text style={styles.sectionHint}>Toque para atualizar</Text>
        </View>

        <FlatList
          data={habitos}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <Pressable onPress={() => alternarHabito(item.id)} style={({ pressed }) => [styles.itemCard, pressed && styles.itemPressed]}>
              <View style={[styles.itemAccent, item.feito ? styles.itemAccentDone : styles.itemAccentTodo]} />

              <View style={styles.itemTextWrap}>
                <Text style={[styles.itemTitle, item.feito && styles.itemTitleDone]}>{item.nome}</Text>
                <Text style={styles.itemCaption}>{item.feito ? 'Concluido hoje' : 'Ainda nao concluido'}</Text>
              </View>

              <View style={[styles.statusPill, item.feito ? styles.statusDone : styles.statusTodo]}>
                <Text style={[styles.statusText, item.feito ? styles.statusDoneText : styles.statusTodoText]}>
                  {item.feito ? 'OK' : 'PEND'}
                </Text>
              </View>
            </Pressable>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: ui.bg,
  },
  backgroundBlobA: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: ui.blobA,
    top: -120,
    right: -70,
  },
  backgroundBlobB: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 999,
    backgroundColor: ui.blobB,
    bottom: -80,
    left: -90,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 0.4,
    color: ui.text,
  },
  subtitle: {
    marginTop: 2,
    marginBottom: 14,
    fontSize: 14,
    color: ui.textSoft,
  },
  error: {
    marginBottom: 8,
    fontSize: 12,
    color: ui.danger,
    fontWeight: '600',
  },
  loading: {
    marginBottom: 10,
    fontSize: 12,
    color: ui.textSoft,
  },
  heroCard: {
    borderRadius: 20,
    padding: 16,
    backgroundColor: ui.hero,
    shadowColor: '#0a1730',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroLabel: {
    fontSize: 14,
    color: '#d9e7ff',
    fontWeight: '600',
  },
  heroPct: {
    fontSize: 28,
    fontWeight: '900',
    color: '#ffffff',
  },
  heroTrack: {
    marginTop: 12,
    height: 12,
    borderRadius: 999,
    backgroundColor: ui.heroTrack,
    overflow: 'hidden',
  },
  heroFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: ui.heroFill,
  },
  heroMessage: {
    marginTop: 12,
    fontSize: 13,
    color: '#c9dbff',
  },
  heroStats: {
    marginTop: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#2d4a7e',
    backgroundColor: ui.heroStrong,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  heroStatBox: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatValue: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
  },
  heroStatLabel: {
    color: '#d6e4ff',
    fontSize: 11,
    marginTop: 2,
    fontWeight: '700',
  },
  heroDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#4063a1',
  },
  weekCard: {
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: ui.border,
    backgroundColor: '#eaf0ff',
    padding: 12,
  },
  weekHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  weekTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: ui.text,
  },
  weekValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1d4fb8',
  },
  weekDaysRow: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayChip: {
    width: 41,
    height: 41,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayChipDone: {
    backgroundColor: '#d8f4e2',
    borderWidth: 1,
    borderColor: '#7ac691',
  },
  dayChipTodo: {
    backgroundColor: '#f0f4ff',
    borderWidth: 1,
    borderColor: '#b7c7e8',
  },
  dayChipText: {
    fontSize: 11,
    fontWeight: '800',
  },
  dayChipTextDone: {
    color: '#1c6c38',
  },
  dayChipTextTodo: {
    color: '#4566a8',
  },
  weekFooter: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weekFooterText: {
    fontSize: 12,
    color: ui.textSoft,
    fontWeight: '600',
  },
  todayButton: {
    backgroundColor: '#1d4fb8',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  todayButtonText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
  },
  sectionHeader: {
    marginTop: 18,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: ui.text,
  },
  sectionHint: {
    fontSize: 12,
    color: ui.textSoft,
  },
  list: {
    paddingBottom: 24,
  },
  itemCard: {
    backgroundColor: ui.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: ui.border,
    marginBottom: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#1c2a40',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  itemPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  itemAccent: {
    width: 8,
    height: 46,
    borderRadius: 999,
    marginRight: 10,
  },
  itemAccentDone: {
    backgroundColor: '#4cb96b',
  },
  itemAccentTodo: {
    backgroundColor: '#8aa6d8',
  },
  itemTextWrap: {
    flex: 1,
    paddingRight: 10,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: ui.text,
  },
  itemTitleDone: {
    textDecorationLine: 'line-through',
    color: ui.textSoft,
  },
  itemCaption: {
    marginTop: 2,
    fontSize: 12,
    color: ui.textSoft,
  },
  statusPill: {
    minWidth: 64,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 11,
    alignItems: 'center',
  },
  statusDone: {
    backgroundColor: ui.doneBg,
  },
  statusTodo: {
    backgroundColor: ui.todoBg,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  statusDoneText: {
    color: ui.doneText,
  },
  statusTodoText: {
    color: ui.todoText,
  },
});
