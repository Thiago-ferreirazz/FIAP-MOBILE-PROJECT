import { useState, useRef } from 'react';
import { View, Text, Button, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';

export default function BarcodeScannerScreen({ navigation, route }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  // Fix: useRef como guard síncrono contra múltiplas leituras
  // A câmera dispara onBarcodeScanned dezenas de vezes por segundo.
  // useState é assíncrono — o valor no closure só atualiza após o re-render,
  // permitindo que várias chamadas passem pelo guard antes disso.
  // useRef.current é atualizado imediatamente, bloqueando as chamadas seguintes.
  const scannedRef = useRef(false);

  function handleBarcodeScanned({ data }) {
    if (scannedRef.current) return;
    scannedRef.current = true; // bloqueia sincronamente novas leituras
    setScanned(true);          // atualiza a UI para mostrar o botão "Ler novamente"

    Alert.alert('Código lido', data, [
      {
        text: 'OK',
        // Melhoria 3: devolve o barcode lido junto com os dados do formulário
        // que foram preservados antes de abrir o scanner
        onPress: () => {
          navigation.navigate('Home', {
            scannedBarcode: data,
            preservedName: route.params?.currentName,
            preservedPrice: route.params?.currentPrice,
            preservedEditingId: route.params?.currentEditingId,
          });
        },
      },
    ]);
  }

  if (!permission) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20,
        }}
      >
        <Text>Carregando permissões da câmera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20,
        }}
      >
        <Text style={{ fontSize: 20, marginBottom: 20, textAlign: 'center' }}>
          Precisamos da permissão da câmera para ler o código de barras.
        </Text>

        <Button title="Permitir acesso à câmera" onPress={requestPermission} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <CameraView
          style={{ flex: 1 }}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        />
      </View>

      <View style={{ padding: 20 }}>
        <Text style={{ fontSize: 20, marginBottom: 10 }}>
          Leitor de Código de Barras
        </Text>

        <Text style={{ marginBottom: 20 }}>
          Aponte a câmera para um código de barras.
        </Text>

        {scanned && (
          <Button
            title="Ler novamente"
            onPress={() => {
              scannedRef.current = false;
              setScanned(false);
            }}
          />
        )}
      </View>
    </View>
  );
}