import { useEffect, useRef, useState } from "react";
import { Modal, View, Text, Alert, StyleSheet, useWindowDimensions } from "react-native";
import { ActivityIndicator, Button } from "react-native-paper";
import { SignaturePad } from "@/components/SignaturePad";
import { cores } from "@/theme";

interface ModalAssinaturaProps {
  visivel: boolean;
  titulo: string;
  subtitulo?: string;
  enviando?: boolean;
  onConfirmar: (imagemBase64: string) => void;
  onFechar: () => void;
}

const LARGURA_MAXIMA = 560;
const MARGEM_TELA = 16;
const ESPACO_INTERNO = 20;

export function ModalAssinatura({
  visivel,
  titulo,
  subtitulo,
  enviando = false,
  onConfirmar,
  onFechar,
}: ModalAssinaturaProps) {
  const { width, height } = useWindowDimensions();
  const [temDesenho, setTemDesenho] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  const estavaEnviando = useRef(enviando);
  useEffect(() => {
    if (estavaEnviando.current && !enviando) {
      setTentativa((anterior) => anterior + 1);
    }
    estavaEnviando.current = enviando;
  }, [enviando]);

  const larguraCaixa = Math.min(width - MARGEM_TELA * 2, LARGURA_MAXIMA);
  const larguraArea = larguraCaixa - ESPACO_INTERNO * 2;
  const alturaArea = Math.round(Math.max(Math.min(larguraArea * 0.55, height * 0.45, 280), 150));

  function fechar() {
    if (enviando) return;
    if (!temDesenho) {
      onFechar();
      return;
    }
    Alert.alert(
      "Descartar assinatura?",
      "Se fechar agora, a assinatura feita até aqui será perdida.",
      [
        { text: "Continuar assinando", style: "cancel" },
        { text: "Descartar", style: "destructive", onPress: onFechar },
      ]
    );
  }

  return (
    <Modal
      visible={visivel}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={fechar}
    >
      <View style={styles.fundo}>
        <View style={[styles.caixa, { width: larguraCaixa }]} accessibilityViewIsModal>
          <View style={styles.cabecalho}>
            <Text style={styles.titulo}>{titulo}</Text>
            {subtitulo ? <Text style={styles.subtitulo}>{subtitulo}</Text> : null}
          </View>

          <View pointerEvents={enviando ? "none" : "auto"} style={enviando && styles.bloqueado}>
            <SignaturePad
              key={tentativa}
              altura={alturaArea}
              onConfirmar={onConfirmar}
              onInicioDesenho={() => setTemDesenho(true)}
              onFimDesenho={() => setTemDesenho(false)}
            />
          </View>

          {enviando ? (
            <View style={styles.enviando}>
              <ActivityIndicator />
              <Text style={styles.enviandoTexto}>Enviando assinatura...</Text>
            </View>
          ) : (
            <Button
              mode="text"
              onPress={fechar}
              textColor={cores.textoSecundario}
              contentStyle={styles.botaoCancelarConteudo}
              labelStyle={styles.botaoCancelarTexto}
            >
              Cancelar
            </Button>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: cores.fundoModal,
  },
  caixa: {
    gap: 16,
    padding: ESPACO_INTERNO,
    paddingBottom: 12,
    borderRadius: 4,
    borderBottomRightRadius: 24,
    backgroundColor: cores.branco,
  },
  cabecalho: {
    gap: 2,
  },
  titulo: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: cores.texto,
  },
  subtitulo: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: cores.textoSecundario,
  },
  bloqueado: {
    opacity: 0.5,
  },
  enviando: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    minHeight: 44,
  },
  enviandoTexto: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: cores.textoSecundario,
  },
  botaoCancelarConteudo: {
    minHeight: 44,
  },
  botaoCancelarTexto: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
});
