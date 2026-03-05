import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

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

const STORAGE_KEY = 'habittrack:dados';

const cores = {
  fundo: '#eef3ff',
  blobA: '#d7e5ff',
  blobB: '#ffe3c7',
  texto: '#1b2533',
  textoSuave: '#687585',
  card: '#eaf0ff',
  destaque: '#0b66ff',
  borda: '#c8d7f0',
};

export default function ResumoScreen() {
  const [habitosConcluidos, setHabitosConcluidos] = useState(0);
  const [totalHabitos, setTotalHabitos] = useState(0);
  const [diasFeitos, setDiasFeitos] = useState(0);

  useFocusEffect(
    useCallback(() => {
      async function carregarResumo() {
        try {
          const salvo = await AsyncStorage.getItem(STORAGE_KEY);
          if (!salvo) return;

          const parseado = JSON.parse(salvo) as DadosSalvos | Habito[];

          if (Array.isArray(parseado)) {
            const concluidos = parseado.filter((h) => h.feito).length;
            setHabitosConcluidos(concluidos);
            setTotalHabitos(parseado.length);
            setDiasFeitos(0);
            return;
          }

          const habitos = Array.isArray(parseado.habitos) ? parseado.habitos : [];
          const semana = Array.isArray(parseado.semana) ? parseado.semana : [];

          setHabitosConcluidos(habitos.filter((h) => h.feito).length);
          setTotalHabitos(habitos.length);
          setDiasFeitos(semana.filter((d) => d.done).length);
        } catch {
          setHabitosConcluidos(0);
          setTotalHabitos(0);
          setDiasFeitos(0);
        }
      }

      carregarResumo();
    }, [])
  );

  return (
    <ScrollView style={styles.fundo} contentContainerStyle={styles.container}>
      <View style={styles.blobA} />
      <View style={styles.blobB} />

      <Text style={styles.titulo}>Resumo do Projeto</Text>
      <Text style={styles.subtitulo}>
        Aplicativo mobile para acompanhamento de habitos diarios com foco em consistencia.
      </Text>

      <View style={styles.kpiRow}>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiValue}>{habitosConcluidos}</Text>
          <Text style={styles.kpiLabel}>Habitos concluidos hoje</Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiValue}>{diasFeitos}/7</Text>
          <Text style={styles.kpiLabel}>Dias marcados na semana</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitulo}>Objetivo</Text>
        <Text style={styles.cardTexto}>
          Ajudar o usuario a visualizar progresso diario de forma simples e intuitiva, reduzindo friccao
          no registro de tarefas.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitulo}>Funcionalidades atuais</Text>
        <Text style={styles.item}>- Lista de habitos do dia</Text>
        <Text style={styles.item}>- Marcacao rapida de conclusao</Text>
        <Text style={styles.item}>- Campo semanal com 7 dias</Text>
        <Text style={styles.item}>- Persistencia local no dispositivo</Text>
        <Text style={styles.item}>- Barra de progresso e metricas</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitulo}>Status atual</Text>
        <Text style={styles.item}>- Total de habitos cadastrados: {totalHabitos}</Text>
        <Text style={styles.item}>- Total concluido hoje: {habitosConcluidos}</Text>
        <Text style={styles.item}>- Consistencia semanal: {diasFeitos}/7</Text>
      </View>

      <View style={styles.selo}>
        <Text style={styles.seloTexto}>Projeto academico - ultimo semestre</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  container: {
    padding: 20,
    paddingTop: 24,
    paddingBottom: 28,
  },
  blobA: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 999,
    top: -80,
    right: -70,
    backgroundColor: cores.blobA,
    opacity: 0.75,
  },
  blobB: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 999,
    bottom: -70,
    left: -60,
    backgroundColor: cores.blobB,
    opacity: 0.75,
  },
  titulo: {
    fontSize: 30,
    fontWeight: '800',
    color: cores.texto,
  },
  subtitulo: {
    marginTop: 6,
    marginBottom: 16,
    fontSize: 14,
    lineHeight: 20,
    color: cores.textoSuave,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: '#dfe9ff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 12,
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1d4fb8',
  },
  kpiLabel: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '600',
    color: cores.textoSuave,
  },
  card: {
    backgroundColor: cores.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  cardTitulo: {
    fontSize: 16,
    fontWeight: '700',
    color: cores.texto,
    marginBottom: 8,
  },
  cardTexto: {
    fontSize: 14,
    lineHeight: 20,
    color: cores.textoSuave,
  },
  item: {
    fontSize: 14,
    color: cores.textoSuave,
    marginBottom: 4,
  },
  selo: {
    marginTop: 8,
    backgroundColor: '#eaf2ff',
    borderRadius: 999,
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  seloTexto: {
    color: cores.destaque,
    fontWeight: '700',
    fontSize: 12,
  },
});
